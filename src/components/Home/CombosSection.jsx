
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FiArrowRight, FiPlus, FiShoppingBag } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../service/axios";
import { useAuth } from "../service/AuthContext";
import { addToCart } from "../../features/Cart/cartSlice";
import { getCartItems, setCartItems } from "../../utils/cartStorage";
import {
  resolveImageUrl,
  handleImageFallback,
  DEFAULT_PLACEHOLDER_LOGO,
  isPlaceholderLogo,
} from "../../utils/resolveImage";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const getFirstVariant = (product) => {
  if (!product) return null;

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return (
      product.variants.find((v) => v?.variantId || v?._id) || null
    );
  }

  if (product.variantId) {
    return {
      variantId: product.variantId,
      price: Number(product.price ?? product.sellingPrice ?? 0),
      mrp: Number(product.mrp ?? product.price ?? 0),
      size: product.size || "M",
      color: product.color || "Default",
      stock: Number(product.stock ?? 999),
      variantImages: product.colorVariants?.[0]?.images || product.productImage || [],
    };
  }

  return null;
};

const getVariantImage = (variant) => {
  const image = variant?.variantImages?.[0];

  if (typeof image === "string") return image;

  return image?.url || image?.image || image?.path || "";
};

function getPrimaryProductImage(product) {
  const variant = getFirstVariant(product);
  const cvImage = product?.colorVariants?.[0]?.images?.[0];
  const cvUrl = typeof cvImage === "string" ? cvImage : cvImage?.url || "";

  const image =
    getVariantImage(variant) ||
    cvUrl ||
    (Array.isArray(product?.productImage)
      ? product.productImage[0]
      : product?.productImage);

  return resolveImageUrl(image, DEFAULT_PLACEHOLDER_LOGO);
}

export default function CombosSection() {
  const dispatch = useDispatch();
  const { user } = useAuth();

  const [combos, setCombos] = useState([]);
  const [addingId, setAddingId] = useState("");

  useEffect(() => {
    let cancelled = false;

    api
      .get("/combos")
      .then((res) => {
        if (!cancelled && res?.data?.success) {
          setCombos(
            Array.isArray(res.data.combos)
              ? res.data.combos
              : []
          );
        }
      })
      .catch((error) => {
        console.error("Fetch Public Combos Error:", error);

        if (!cancelled) {
          setCombos([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddCombo = async (combo) => {
    const products = combo?.products || [];

    if (products.length !== 2) {
      toast.error("Combo products are unavailable.");
      return;
    }

    const validProducts = products.map((product) => ({
      product,
      variant: getFirstVariant(product),
    }));

    if (validProducts.some((item) => !item.variant)) {
      toast.info("Product variants are currently unavailable.");
      return;
    }

    setAddingId(combo._id);

    try {
      if (user) {
        for (const item of validProducts) {
          await dispatch(
            addToCart({
              variantId: item.variant.variantId,
              quantity: 1,
            })
          ).unwrap();
        }
      } else {
        const current = getCartItems();
        const next = [...current];

        for (const item of validProducts) {
          const product = item.product;
          const variant = item.variant;
          const variantId = variant.variantId;

          const index = next.findIndex(
            (cartItem) =>
              String(cartItem.variantId || "") ===
              String(variantId)
          );

          if (index >= 0) {
            next[index] = {
              ...next[index],
              quantity:
                Number(next[index].quantity || 1) + 1,
            };
          } else {
            const productImage =
              getVariantImage(variant) ||
              (Array.isArray(product.productImage)
                ? product.productImage[0]
                : product.productImage);

            next.push({
              id: product._id,
              productId: product._id,
              variantId,
              name: product.name,
              price: Number(
                variant.price || variant.sellingPrice || 0
              ),
              mrp: Number(variant.mrp || 0),
              image: resolveImageUrl(
                productImage,
                DEFAULT_PLACEHOLDER_LOGO
              ),
              size: variant.size || "M",
              color: variant.color || "Default",
              quantity: 1,
              stock: Number(variant.stock || 0),
            });
          }
        }

        setCartItems(next);
        window.dispatchEvent(new Event("cart-updated"));
      }

      toast.success(`"${combo.name}" added to your bag!`);
    } catch (error) {
      console.error("Add Combo To Cart Error:", error);

      toast.error(
        error?.message || "Could not add combo to bag."
      );
    } finally {
      setAddingId("");
    }
  };

  if (combos.length === 0) return null;

  return (
    <section
      id="shop-combos"
      className="py-12 sm:py-16 bg-[#0B2868] border-b border-white/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-white/20">
          <div>
            <h2 className="text-xl sm:text-2xl font-normal text-white uppercase tracking-[0.14em]">
              Shop Combos
            </h2>
            <p className="text-xs text-white/75 tracking-wider mt-1 uppercase">
              Curated 2-Piece Outfit Pairs — Complete Your Look
            </p>
          </div>

          <Link
            to="/productlist"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:text-blue-200 transition-colors"
          >
            <span>Explore Catalog</span>
            <FiArrowRight />
          </Link>
        </div>

        {/* Combo Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {combos.map((combo) => {
            const products = combo.products || [];

            if (products.length !== 2) return null;

            const [first, second] = products;

            const firstVariant = getFirstVariant(first);
            const secondVariant = getFirstVariant(second);

            if (!firstVariant || !secondVariant) return null;

            const firstPrice = Number(
              firstVariant.price ||
              firstVariant.sellingPrice ||
              0
            );

            const secondPrice = Number(
              secondVariant.price ||
              secondVariant.sellingPrice ||
              0
            );

            const combinedPrice = firstPrice + secondPrice;

            const combinedMrp =
              Number(firstVariant.mrp || firstPrice) +
              Number(secondVariant.mrp || secondPrice);

            return (
              <div
                key={combo._id}
                className="bg-white border border-neutral-200 flex flex-col justify-between p-4 sm:p-5 transition-shadow hover:shadow-md"
              >
                <div>

                  {/* Combo Heading */}
                  <div className="flex items-center justify-between gap-2 mb-4">

                    <span className="inline-block bg-black text-white text-[10px] uppercase tracking-[0.16em] px-2.5 py-1">
                      2-Piece Combo
                    </span>

                    <Link
                      to={`/combo/${combo._id}`}
                      className="text-sm font-semibold uppercase tracking-wider text-[#08266B] hover:text-[#ED1C24] transition-colors truncate"
                    >
                      {combo.name}
                    </Link>

                  </div>

                  {/* Paired Products */}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">

                    {[first, second].map((product, index) => {
                      const variant =
                        index === 0
                          ? firstVariant
                          : secondVariant;

                      const price = Number(
                        variant.price ||
                        variant.sellingPrice ||
                        0
                      );

                      return (
                        <div
                          key={product._id}
                          className="contents"
                        >
                          {index === 1 && (
                            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-neutral-600">
                              <FiPlus size={14} />
                            </div>
                          )}

                          <Link
                            to={`/combo/${combo._id}`}
                            className="group block text-center"
                          >
                            <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100 border border-neutral-100">
                              <img
                                src={getPrimaryProductImage(product)}
                                alt={product.name}
                                loading="lazy"
                                onError={(e) =>
                                  handleImageFallback(
                                    e,
                                    DEFAULT_PLACEHOLDER_LOGO
                                  )
                                }
                                className={
                                  isPlaceholderLogo(getPrimaryProductImage(product))
                                    ? "h-full w-full object-contain p-[22%] opacity-30 bg-neutral-100"
                                    : "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                }
                              />
                            </div>

                            <p className="mt-2 text-xs font-medium text-neutral-900 line-clamp-1 group-hover:text-[#ED1C24] transition-colors">
                              {product.name}
                            </p>

                            {price > 0 && (
                              <p className="text-xs text-neutral-500 mt-0.5">
                                ₹{formatINR(price)}
                              </p>
                            )}
                          </Link>
                        </div>
                      );
                    })}

                  </div>
                </div>

                {/* Combo Footer */}
                <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">

                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-neutral-400">
                      Combo Total
                    </p>

                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-semibold text-neutral-900">
                        {combinedPrice > 0
                          ? `₹${formatINR(combinedPrice)}`
                          : "View Prices"}
                      </span>

                      {combinedMrp > combinedPrice && (
                        <span className="text-xs text-neutral-400 line-through">
                          ₹{formatINR(combinedMrp)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {/* View Combo */}
                    <Link
                      to={`/combo/${combo._id}`}
                      className="inline-flex items-center justify-center border border-[#0B2868] px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#0B2868] hover:bg-[#0B2868]/5 transition-colors"
                    >
                      View Combo
                    </Link>

                    {/* Add Combo */}
                    <button
                      type="button"
                      disabled={addingId === combo._id}
                      onClick={() => handleAddCombo(combo)}
                      className="inline-flex items-center gap-2 bg-[#0B2868] hover:bg-[#081F54] text-white px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <FiShoppingBag size={14} />
                      <span>
                        {addingId === combo._id ? "Adding..." : "Add Combo"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

        </div>
      </div>
    </section>
  );
}
