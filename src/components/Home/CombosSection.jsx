import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FiArrowRight, FiPlus, FiShoppingBag } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../service/axios";
import { useAuth } from "../service/AuthContext";
import { addToCart } from "../../features/Cart/cartSlice";
import { getCartItems, setCartItems } from "../../utils/cartStorage";
import { resolveImageUrl, handleImageFallback } from "../../utils/resolveImage";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(amount || 0)
  );

function getPrimaryProductImage(product) {
  const fromVariant = product?.colorVariants?.[0]?.images?.[0]?.url;
  const fromArray = Array.isArray(product?.productImage)
    ? product.productImage[0]
    : product?.productImage;
  return resolveImageUrl(fromVariant || fromArray, "/images/1.jpg");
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
        if (!cancelled && Array.isArray(res?.data?.combos)) {
          setCombos(res.data.combos);
        }
      })
      .catch(() => {
        // Keep hidden if combos fail to load
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (combos.length === 0) return null;

  const handleAddCombo = async (combo) => {
    const products = combo?.products || [];
    if (products.length < 2) return;

    setAddingId(combo._id);
    try {
      const validProducts = products.filter((p) => p._id && p.variantId);
      if (validProducts.length === 0) {
        toast.info("Open a product to choose size & add to bag.");
        return;
      }

      if (user) {
        for (const p of validProducts) {
          await dispatch(
            addToCart({
              productId: p._id,
              variantId: p.variantId,
              quantity: 1,
            })
          ).unwrap();
        }
      } else {
        const current = getCartItems();
        const next = [...current];
        for (const p of validProducts) {
          const idx = next.findIndex(
            (item) =>
              String(item.productId || item.id) === String(p._id) &&
              String(item.variantId || "") === String(p.variantId || "")
          );
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              quantity: Number(next[idx].quantity || 1) + 1,
            };
          } else {
            next.push({
              id: p._id,
              productId: p._id,
              variantId: p.variantId,
              name: p.name,
              price: Number(p.price || 0),
              image: getPrimaryProductImage(p),
              size: p.size || "M",
              color: p.color || "Default",
              quantity: 1,
            });
          }
        }
        setCartItems(next);
        window.dispatchEvent(new Event("cart-updated"));
      }
      toast.success(`"${combo.name}" added to your bag!`);
    } catch (err) {
      toast.error(err?.message || "Could not add combo to bag");
    } finally {
      setAddingId("");
    }
  };

  return (
    <section className="py-12 sm:py-16 bg-neutral-50 border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-neutral-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-normal text-neutral-900 uppercase tracking-[0.14em]">
              Shop Combos
            </h2>
            <p className="text-xs text-neutral-500 tracking-wider mt-1 uppercase">
              Curated 2-Piece Outfit Pairs — Complete Your Look
            </p>
          </div>
          <Link
            to="/productlist"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-neutral-800 hover:text-[#08266B] transition-colors"
          >
            <span>Explore Catalog</span>
            <FiArrowRight />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {combos.map((combo) => {
            const [first, second] = combo.products || [];
            if (!first || !second) return null;

            const combinedPrice =
              Number(first.price || 0) + Number(second.price || 0);
            const combinedMrp =
              Number(first.mrp || first.price || 0) +
              Number(second.mrp || second.price || 0);

            return (
              <div
                key={combo._id}
                className="bg-white border border-neutral-200 flex flex-col justify-between p-4 sm:p-5 transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-block bg-black text-white text-[10px] uppercase tracking-[0.16em] px-2.5 py-1">
                      2-Piece Combo
                    </span>
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-900 truncate">
                      {combo.name}
                    </h3>
                  </div>

                  {/* Paired products */}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                    {[first, second].map((prod, idx) => (
                      <div key={prod._id} className="contents">
                        {idx === 1 && (
                          <div className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-neutral-600">
                            <FiPlus size={14} />
                          </div>
                        )}
                        <Link
                          to={`/product/${prod._id}`}
                          className="group block text-center"
                        >
                          <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100 border border-neutral-100">
                            <img
                              src={getPrimaryProductImage(prod)}
                              alt={prod.name}
                              loading="lazy"
                              onError={(e) =>
                                handleImageFallback(e, "/images/1.jpg")
                              }
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <p className="mt-2 text-xs font-medium text-neutral-900 line-clamp-1 group-hover:text-[#08266B] transition-colors">
                            {prod.name}
                          </p>
                          {prod.price > 0 && (
                            <p className="text-xs text-neutral-500 mt-0.5">
                              ₹{formatINR(prod.price)}
                            </p>
                          )}
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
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

                  <button
                    type="button"
                    disabled={addingId === combo._id}
                    onClick={() => handleAddCombo(combo)}
                    className="inline-flex items-center gap-2 bg-[#08266B] hover:bg-[#061d52] text-white px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <FiShoppingBag size={14} />
                    <span>
                      {addingId === combo._id ? "Adding..." : "Add Combo"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
