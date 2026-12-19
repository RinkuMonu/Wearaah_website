import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FiArrowLeft } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../components/service/axios";
import { useAuth } from "../components/service/AuthContext";
import { addToCart } from "../features/Cart/cartSlice";
import { getCartItems, setCartItems } from "../utils/cartStorage";
import { resolveImageUrl, DEFAULT_PLACEHOLDER_LOGO } from "../utils/resolveImage";
import ComboCard, {
  getFirstVariant,
  getVariantImage,
} from "../components/common/ComboCard";

export default function CombosPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    let cancelled = false;

    api
      .get("/combos")
      .then((res) => {
        if (cancelled) return;
        const raw = Array.isArray(res?.data?.combos) ? res.data.combos : [];
        const active = raw.filter((c) => c && c.isActive !== false);
        setCombos(active);
      })
      .catch((error) => {
        console.error("Fetch Combos Catalog Error:", error);
        if (!cancelled) setCombos([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddCombo = async (combo) => {
    const products = combo?.products || [];
    if (products.length < 2) {
      toast.error("Combo products are unavailable.");
      return;
    }

    const validProducts = products.slice(0, 2).map((product) => ({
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
            addToCart({ variantId: item.variant.variantId, quantity: 1 })
          ).unwrap();
        }
      } else {
        const current = getCartItems();
        const next = [...current];
        for (const item of validProducts) {
          const { product, variant } = item;
          const variantId = variant.variantId;
          const index = next.findIndex(
            (cartItem) => String(cartItem.variantId || "") === String(variantId)
          );
          if (index >= 0) {
            next[index] = {
              ...next[index],
              quantity: Number(next[index].quantity || 1) + 1,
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
              price: Number(variant.price || variant.sellingPrice || 0),
              mrp: Number(variant.mrp || 0),
              image: resolveImageUrl(productImage, DEFAULT_PLACEHOLDER_LOGO),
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
      toast.error(error?.message || "Could not add combo to bag.");
    } finally {
      setAddingId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F5FC] text-neutral-900">
      {/* Header Banner */}
      <section className="bg-[#0B2868] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-blue-100 hover:text-white transition-colors mb-5"
          >
            <FiArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-4xl font-semibold uppercase tracking-[0.08em] text-white">
                EXPLORE ALL COMBOS
              </h1>
              <p className="mt-2 text-sm sm:text-base text-blue-100/90">
                Complete your look with perfectly paired styles.
              </p>
            </div>
            {!loading && (
              <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold uppercase tracking-widest text-white">
                {combos.length} {combos.length === 1 ? "Combo" : "Combos"}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Combos Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-neutral-200 p-5 h-[460px] animate-pulse"
              />
            ))}
          </div>
        ) : combos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center space-y-3">
            <h2 className="text-lg font-semibold text-[#0B2868]">
              No Active Combos Available
            </h2>
            <p className="text-sm text-neutral-600">
              New curated outfit combos will appear here as soon as they are published.
            </p>
            <Link
              to="/mens"
              className="inline-flex items-center px-6 py-3 rounded-xl bg-[#0B2868] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Browse Men&apos;s Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {combos.map((combo) => (
              <ComboCard
                key={combo._id}
                combo={combo}
                addingId={addingId}
                onAddCombo={handleAddCombo}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
