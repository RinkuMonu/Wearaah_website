import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiShoppingBag } from "react-icons/fi";
import { toast } from "react-toastify";
import { ALL_PRODUCTS } from "../data/allProducts";
import { getOutfitLookById } from "../data/outfitLooks";
import { fetchShopTheLookVideos } from "../utils/shopTheLookService";
import { normalizeBackendProduct } from "../utils/normalizeProduct";
import { getCartItems, setCartItems } from "../utils/cartStorage";
import { resolveImageUrl } from "../utils/resolveImage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export default function OutfitDetailsPage() {
  const { outfitId } = useParams();
  const location = useLocation();
  const stateLook = location.state?.look || null;
  const [fetchedLook, setFetchedLook] = useState(stateLook);
  const look = fetchedLook || getOutfitLookById(outfitId);
  const [selections, setSelections] = useState({});
  const [addedProductId, setAddedProductId] = useState("");
  const [isAddingOutfit, setIsAddingOutfit] = useState(false);

  useEffect(() => {
    if (stateLook) {
      setFetchedLook(stateLook);
      return undefined;
    }
    let cancelled = false;
    fetchShopTheLookVideos().then((res) => {
      if (cancelled) return;
      const found = (res.videos || []).find(
        (v) => String(v.id || v._id) === String(outfitId)
      );
      if (found) setFetchedLook(found);
    });
    return () => {
      cancelled = true;
    };
  }, [outfitId, stateLook]);

  const products = useMemo(() => {
    if (!look) return [];
    if (Array.isArray(look.products) && look.products.length > 0) {
      return look.products.map(normalizeBackendProduct).filter(Boolean);
    }
    return (look.productIds || [])
      .map((productId) =>
        ALL_PRODUCTS.find(
          (product) => String(product.id || product._id) === productId
        )
      )
      .filter(Boolean);
  }, [look]);

  const getSelection = (product) => {
    const productId = String(product.id || product._id);
    const current = selections[productId] || {};
    return {
      size: current.size || product.sizes?.[0] || "",
      color: current.color || product.colors?.[0] || "Standard",
    };
  };

  const updateSelection = (product, field, value) => {
    const productId = String(product.id || product._id);
    setSelections((current) => ({
      ...current,
      [productId]: {
        ...getSelection(product),
        [field]: value,
      },
    }));
  };

  const addProductsToCart = (productsToAdd) => {
    const cartItems = getCartItems();

    productsToAdd.forEach((product) => {
      const productId = String(product.id || product._id);
      const { size, color } = getSelection(product);
      const existingIndex = cartItems.findIndex(
        (item) =>
          String(item.productId || item.id || "") === productId &&
          item.size === size &&
          item.color === color
      );

      if (existingIndex > -1) {
        cartItems[existingIndex].quantity =
          Number(cartItems[existingIndex].quantity || 1) + 1;
      } else {
        cartItems.push({
          lineId: `${productId}-${size}-${color}-${Date.now()}-${cartItems.length}`,
          productId,
          id: productId,
          quantity: 1,
          size,
          color,
          price: Number(product.price || 0),
          mrp: Number(product.originalPrice || product.mrp || product.price || 0),
          name: product.name,
          image: resolveImageUrl(
            product.front || product.image || product.productImage?.[0]
          ),
        });
      }
    });

    setCartItems(cartItems);
  };

  const handleAddProduct = (product) => {
    addProductsToCart([product]);
    setAddedProductId(String(product.id || product._id));
    toast.success(`${product.name} added to your bag.`);
    window.setTimeout(() => setAddedProductId(""), 1800);
  };

  const handleAddCompleteOutfit = () => {
    if (products.length !== look?.productIds.length) {
      toast.error("Some outfit products are currently unavailable.");
      return;
    }

    setIsAddingOutfit(true);
    addProductsToCart(products);
    toast.success(`${look.title} added to your bag.`);
    window.setTimeout(() => setIsAddingOutfit(false), 1800);
  };

  if (!look || products.length !== look.productIds.length) {
    return (
      <section className="min-h-[60vh] bg-white px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl border border-neutral-200 p-8 text-center sm:p-12">
          <h1 className="text-xl font-normal uppercase tracking-[0.14em] text-neutral-900 sm:text-2xl">
            Outfit Not Found
          </h1>
          <p className="mt-3 text-sm text-neutral-600">
            This outfit is unavailable right now.
          </p>
          <Link
            to="/#shop-the-look"
            className="mt-6 inline-flex items-center gap-2 bg-[#0B2868] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#081F54]"
          >
            <FiArrowLeft size={14} />
            Back to Shop the Look
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-white py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/#shop-the-look"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-neutral-700 transition-colors hover:text-[#0B2868]"
        >
          <FiArrowLeft size={14} />
          Back to Shop the Look
        </Link>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden bg-black">
              <video
                src={look.videoUrl}
                poster={look.poster}
                controls
                autoPlay
                muted
                loop
                playsInline
                className="aspect-[9/16] max-h-[80vh] w-full object-contain"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#0B2868]">
              Wearaah Outfit Inspiration
            </p>
            <h1 className="mt-2 text-2xl font-normal uppercase tracking-[0.12em] text-neutral-900 sm:text-3xl">
              {look.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600">
              {look.description}
            </p>

            <div className="mt-8 border-t border-neutral-200 pt-5">
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-medium uppercase tracking-[0.14em] text-neutral-900 sm:text-lg">
                  Shop This Outfit
                </h2>
                <span className="text-[10px] uppercase tracking-wider text-neutral-500">
                  {products.length} pieces
                </span>
              </div>

              <div className="space-y-5">
                {products.map((product) => {
                  const productId = String(product.id || product._id);
                  const sizes = product.sizes || [];
                  const colors = product.colors || [];
                  const selection = getSelection(product);
                  const image = resolveImageUrl(
                    product.front || product.image || product.productImage?.[0]
                  );
                  const added = addedProductId === productId;

                  return (
                    <article
                      key={productId}
                      className="flex gap-4 border-b border-neutral-100 pb-5"
                    >
                      <Link
                        to={`/product/${productId}`}
                        className="block w-24 shrink-0 overflow-hidden bg-neutral-100 sm:w-28"
                      >
                        <img
                          src={image}
                          alt={product.name}
                          loading="lazy"
                          className="aspect-[3/4] w-full object-cover"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col items-start">
                        <Link
                          to={`/product/${productId}`}
                          className="text-xs font-medium uppercase tracking-wide text-neutral-900 hover:text-[#0B2868] sm:text-sm"
                        >
                          {product.name}
                        </Link>
                        <span className="mt-1 text-sm font-medium text-[#0B2868]">
                          ₹{CURRENCY_FORMATTER.format(Number(product.price || 0))}
                        </span>

                        <div className="mt-3 flex w-full flex-wrap gap-3">
                          {sizes.length > 0 && (
                            <label className="text-[10px] uppercase tracking-wider text-neutral-500">
                              Size
                              <select
                                value={selection.size}
                                onChange={(event) =>
                                  updateSelection(product, "size", event.target.value)
                                }
                                className="mt-1 block min-w-20 border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-800"
                              >
                                {sizes.map((size) => (
                                  <option key={size} value={size}>
                                    {size}
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                          {colors.length > 1 && (
                            <label className="text-[10px] uppercase tracking-wider text-neutral-500">
                              Colour
                              <select
                                value={selection.color}
                                onChange={(event) =>
                                  updateSelection(product, "color", event.target.value)
                                }
                                className="mt-1 block min-w-24 border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-800"
                              >
                                {colors.map((color) => (
                                  <option key={color} value={color}>
                                    {color}
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddProduct(product)}
                          className="mt-3 inline-flex min-h-10 items-center gap-2 bg-black px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#0B2868]"
                        >
                          {added ? <FiCheck size={14} /> : <FiShoppingBag size={14} />}
                          {added ? "Added" : "Add to Cart"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAddCompleteOutfit}
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#0B2868] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#081F54]"
              >
                {isAddingOutfit ? <FiCheck size={16} /> : <FiShoppingBag size={16} />}
                {isAddingOutfit ? "Outfit Added" : "Add Complete Outfit to Cart"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
