import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { ShoppingBag, Check } from "lucide-react";
import { getAllReduxProducts } from "../../utils/normalizeProduct";
import { isCategoryMatch } from "../../pages/MensPage";
import { addProductToCart } from "../../utils/cartActions";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import { useAuth } from "../service/AuthContext";
import { resolveImageUrl, handleImageFallback } from "../../utils/resolveImage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const CATEGORY_CHIPS = [
  { id: "all", label: "All" },
  { id: "shirts", label: "Shirts" },
  { id: "t-shirts", label: "T-Shirts" },
  { id: "jeans", label: "Jeans" },
  { id: "trousers", label: "Trousers" },
  { id: "formal-wear", label: "Formal Wear" },
  { id: "blazers", label: "Blazers & Coats" },
  { id: "designer-shirts", label: "Designer Shirts" },
];

function matchesChipCategory(product, chipId) {
  if (chipId === "all") return true;
  if (chipId === "designer-shirts") {
    const name = (product.name || "").toLowerCase();
    const collection = (product.collection || "").toLowerCase();
    return (
      collection.includes("designer shirt") ||
      (isCategoryMatch(product, "shirts") &&
        (name.includes("silk") ||
          name.includes("egyptian") ||
          name.includes("bespoke") ||
          name.includes("kurta") ||
          name.includes("linen")))
    );
  }
  return isCategoryMatch(product, chipId);
}

function getCartItemIdentifiers(item) {
  const ids = [];
  const rawId = item?.product?._id || item?.productId || item?.id || item?._id;
  if (rawId) ids.push(String(rawId).toLowerCase());
  const rawName = item?.product?.name || item?.name || item?.title;
  if (rawName) ids.push(String(rawName).trim().toLowerCase());
  return ids;
}

export default function YouMayAlsoLike({ cartItems = [], onNavigateToProduct }) {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [addedId, setAddedId] = useState("");
  const [addingId, setAddingId] = useState("");
  const [selectedSizes, setSelectedSizes] = useState({});

  const cartIdentifiers = useMemo(() => {
    const set = new Set();
    (Array.isArray(cartItems) ? cartItems : []).forEach((item) => {
      getCartItemIdentifiers(item).forEach((val) => set.add(val));
    });
    return set;
  }, [cartItems]);

  const reduxProductsState = useSelector((state) => state.products?.products || {});
  const reduxCartItems = useSelector((state) => state.cart?.cartItems || []);

  useEffect(() => {
    if (Object.keys(reduxProductsState).length === 0) {
      dispatch(fetchProducts({}));
    }
  }, [dispatch, reduxProductsState]);

  const availableProducts = useMemo(() => {
    const forbidden = [
      "innerwear",
      "footwear",
      "sleepwear",
      "shoes",
      "shoe",
      "boxer",
      "trunk",
      "brief",
      "sandal",
      "slipper",
    ];

    const merged = [];
    const seen = new Set();

    getAllReduxProducts(reduxProductsState).forEach((p) => {
      if (!p || p.isSoldOut) return;
      const pid = String(p.id || p._id || "").toLowerCase();
      const pName = String(p.name || "").trim().toLowerCase();
      if (!pid || seen.has(pid)) return;

      const text = `${p.name || ""} ${p.category || ""} ${p.subCategory || ""}`.toLowerCase();
      if (forbidden.some((f) => text.includes(f))) return;

      // Exclude products already in the Shopping Bag
      if (cartIdentifiers.has(pid) || (pName && cartIdentifiers.has(pName))) return;

      seen.add(pid);
      merged.push(p);
    });

    return merged;
  }, [cartIdentifiers, reduxProductsState]);

  const visibleChips = useMemo(() => {
    return CATEGORY_CHIPS.filter((chip) => {
      if (chip.id === "all") return availableProducts.length > 0;
      return availableProducts.some((p) => matchesChipCategory(p, chip.id));
    });
  }, [availableProducts]);

  const activeChipId = visibleChips.some((c) => c.id === selectedCategory)
    ? selectedCategory
    : "all";

  const filteredProducts = useMemo(() => {
    const list =
      activeChipId === "all"
        ? availableProducts
        : availableProducts.filter((p) => matchesChipCategory(p, activeChipId));
    return list.slice(0, 8);
  }, [availableProducts, activeChipId]);

  if (!Array.isArray(cartItems) || cartItems.length === 0 || availableProducts.length === 0) {
    return null;
  }

  const handleAddToBag = async (product) => {
    const id = String(product.id || product._id || "");
    if (!id || addingId === id) return;

    const sizesList = Array.isArray(product.sizes) ? product.sizes.filter(Boolean) : [];
    const chosenSize = selectedSizes[id] || (sizesList.length === 1 ? sizesList[0] : "");

    if (sizesList.length > 1 && !chosenSize) {
      toast.info(`Please select a size for ${product.name}`);
      return;
    }

    const price = Number(product.price || product.startingPrice || 0);
    const mrp = Number(product.originalPrice || product.mrp || 0);
    const selectedSize = chosenSize || sizesList[0] || "M";
    const selectedColor = product.colors?.[0] || "Standard";
    const rawFront =
      product.front ||
      product.image ||
      (Array.isArray(product.productImage) ? product.productImage[0] : product.productImage);
    const frontImage = resolveImageUrl(rawFront, "/images/placeholder.png");

    try {
      setAddingId(id);
      await addProductToCart({
        product,
        quantity: 1,
        size: selectedSize,
        color: selectedColor,
        price,
        mrp,
        name: product.name,
        image: frontImage,
        stock: product.stock ?? null,
        user,
        dispatch,
        reduxCartItems,
      });

      setAddedId(id);
      toast.success(`Added ${product.name} to bag`);
      setTimeout(() => setAddedId((prev) => (prev === id ? "" : prev)), 1500);
    } catch (err) {
      toast.error(err?.message || "Unable to add item to bag");
    } finally {
      setAddingId((prev) => (prev === id ? "" : prev));
    }
  };

  return (
    <section
      aria-label="You May Also Like"
      className="mt-8 pt-6 border-t border-neutral-200"
    >
      {/* Section Heading */}
      <div className="mb-4">
        <h3 className="text-sm sm:text-base font-semibold uppercase tracking-[0.14em] text-neutral-900">
          You May Also Like
        </h3>
      </div>

      {/* Horizontally Scrollable Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 no-scrollbar">
        {visibleChips.map((chip) => {
          const isActive = activeChipId === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setSelectedCategory(chip.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide border transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#102A55] text-white border-[#102A55]"
                  : "bg-white text-neutral-700 border-neutral-300 hover:border-[#102A55] hover:text-[#102A55]"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {filteredProducts.map((product) => {
          const pid = product.id || product._id;
          const price = Number(product.price || product.startingPrice || 0);
          const mrp = Number(product.originalPrice || product.mrp || 0);
          const hasDiscount = mrp > price && price > 0;
          const discountPercent = hasDiscount
            ? Math.round(((mrp - price) / mrp) * 100)
            : Number(product.discountPercent || 0);

          const rawFront =
            product.front ||
            product.image ||
            (Array.isArray(product.productImage)
              ? product.productImage[0]
              : product.productImage);
          const imageUrl = resolveImageUrl(rawFront, "/images/placeholder.png");
          const isAdded = addedId === pid;

          return (
            <div
              key={pid}
              className="group flex flex-col bg-white border border-neutral-200 hover:border-neutral-400 transition-colors overflow-hidden"
            >
              <Link
                to={`/product/${pid}`}
                onClick={onNavigateToProduct}
                className="block relative aspect-[3/4] w-full bg-neutral-100 overflow-hidden"
              >
                <img
                  src={imageUrl}
                  alt={product.name}
                  loading="lazy"
                  onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>

              <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <Link
                    to={`/product/${pid}`}
                    onClick={onNavigateToProduct}
                    className="block text-xs font-medium text-neutral-900 hover:text-[#102A55] transition-colors line-clamp-1"
                  >
                    {product.name}
                  </Link>

                  {product.description && (
                    <p className="mt-0.5 text-[11px] text-neutral-500 line-clamp-1">
                      {product.description}
                    </p>
                  )}

                  <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                    <span className="text-xs font-semibold text-neutral-900">
                      ₹{CURRENCY_FORMATTER.format(price)}
                    </span>
                    {hasDiscount && (
                      <span className="text-[11px] text-neutral-400 line-through">
                        ₹{CURRENCY_FORMATTER.format(mrp)}
                      </span>
                    )}
                    {discountPercent > 0 && (
                      <span className="text-[10px] font-semibold text-[#ED1C24]">
                        ({discountPercent}% OFF)
                      </span>
                    )}
                  </div>
                  {Array.isArray(product.sizes) && product.sizes.length > 1 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {product.sizes.slice(0, 5).map((sz) => {
                        const isPicked = selectedSizes[String(pid)] === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [String(pid)]: sz,
                              }))
                            }
                            className={`px-1.5 py-0.5 text-[10px] font-medium border rounded transition-colors cursor-pointer ${
                              isPicked
                                ? "bg-[#102A55] text-white border-[#102A55]"
                                : "bg-white text-neutral-700 border-neutral-300 hover:border-[#102A55]"
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={addingId === String(pid)}
                  onClick={() => handleAddToBag(product)}
                  className={`w-full py-2 px-2 border text-[11px] font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                    isAdded
                      ? "bg-[#102A55] text-white border-[#102A55]"
                      : "bg-white text-[#102A55] border-[#102A55]/30 hover:bg-[#102A55] hover:text-white hover:border-[#102A55]"
                  }`}
                >
                  {addingId === String(pid) ? (
                    <span>Adding...</span>
                  ) : isAdded ? (
                    <>
                      <Check size={13} />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={13} />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
