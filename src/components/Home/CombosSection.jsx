import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { toast } from "react-toastify";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import api from "../service/axios";
import { useAuth } from "../service/AuthContext";
import { addToCart } from "../../features/Cart/cartSlice";
import { getCartItems, setCartItems } from "../../utils/cartStorage";
import {
  resolveImageUrl,
  DEFAULT_PLACEHOLDER_LOGO,
} from "../../utils/resolveImage";
import ComboCard, {
  getFirstVariant,
  getVariantImage,
} from "../common/ComboCard";

export default function CombosSection() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [combos, setCombos] = useState([]);
  const [addingId, setAddingId] = useState("");
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/combos")
      .then((res) => {
        if (!cancelled && res?.data?.success) {
          const raw = Array.isArray(res.data.combos) ? res.data.combos : [];
          setCombos(raw.filter((c) => c && c.isActive !== false));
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
      console.error("Add Combo To Cart Error:", error);
      toast.error(error?.message || "Could not add combo to bag.");
    } finally {
      setAddingId("");
    }
  };

  if (combos.length === 0) return null;

  return (
    <section
      id="shop-combos"
      className="py-12 sm:py-16 bg-[#F7F6F2] border-b border-[#EAEAEA]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-[#EAEAEA]">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-[#102A55] uppercase tracking-[0.14em]">
              Shop Combos
            </h2>
            <p className="text-xs text-[#475569] tracking-wider mt-1 uppercase">
              Curated 2-Piece Outfit Pairs — Complete Your Look
            </p>
          </div>

          <Link
            to="/combos"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#102A55] hover:text-[#0A1D3D] pb-0.5 border-b border-[#102A55]/40 hover:border-[#102A55] transition-colors"
          >
            <span>Explore Catalog</span>
            <FiArrowRight />
          </Link>
        </div>

        {/* Responsive Combo Carousel (Desktop: 3, Tablet: 2, Mobile: 1 with swipe) */}
        <div className="relative">
          {combos.length > 1 && (
            <>
              <button
                ref={setPrevEl}
                type="button"
                aria-label="Previous combos"
                className="hidden sm:flex absolute left-2 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-black text-black hover:text-white border border-neutral-200 shadow-md items-center justify-center transition-colors cursor-pointer"
              >
                <FiChevronLeft size={20} />
              </button>
              <button
                ref={setNextEl}
                type="button"
                aria-label="Next combos"
                className="hidden sm:flex absolute right-2 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-black text-black hover:text-white border border-neutral-200 shadow-md items-center justify-center transition-colors cursor-pointer"
              >
                <FiChevronRight size={20} />
              </button>
            </>
          )}

          <Swiper
            slidesPerView={1}
            spaceBetween={24}
            grabCursor={true}
            navigation={{ prevEl, nextEl }}
            pagination={{ clickable: true }}
            modules={[Navigation, Pagination]}
            className="!pb-10"
            breakpoints={{
              0: { slidesPerView: 1, spaceBetween: 16 },
              640: { slidesPerView: 2, spaceBetween: 20 },
              1024: { slidesPerView: 3, spaceBetween: 24 },
            }}
          >
            {combos.map((combo, idx) => (
              <SwiperSlide key={combo._id} className="!h-auto flex">
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: Math.min(idx * 0.08, 0.3),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-full"
                >
                  <ComboCard
                    combo={combo}
                    addingId={addingId}
                    onAddCombo={handleAddCombo}
                  />
                </motion.div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
