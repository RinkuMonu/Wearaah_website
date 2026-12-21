import React, { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fatchBrands } from "../../features/Brands/brandSlice";
import { fetchBanner } from "../../features/Banner/bannerSlice";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import ProductCard from "../common/ProductCard";
import { FiArrowRight } from "react-icons/fi";
import { resolveImageUrl, handleImageFallback } from "../../utils/resolveImage";
import { normalizeBackendProduct } from "../../utils/normalizeProduct";

const EMPTY_ARRAY = [];

const TopProducts = React.memo(function TopProducts() {
  const dispatch = useDispatch();
  const prefersReducedMotion = useReducedMotion();
  const newArrivalKey = JSON.stringify({ isNewArrival: true });
  const liveNewArrivals = useSelector(
    (state) => state.products?.products?.[newArrivalKey]
  );

  const banners = useSelector(
    (state) => state.banner?.banners?.["summer-sale"] ?? EMPTY_ARRAY
  );

  useEffect(() => {
    dispatch(fatchBrands());
    dispatch(fetchProducts({ isNewArrival: true }));
    dispatch(
      fetchBanner({
        position: "summer-sale",
        deviceType: "desktop",
      })
    );
  }, [dispatch]);

  const displayProducts = React.useMemo(() => {
    if (!Array.isArray(liveNewArrivals) || liveNewArrivals.length === 0) return [];
    const seen = new Set();
    return liveNewArrivals
      .map(normalizeBackendProduct)
      .filter((item) => {
        if (!item || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      })
      .slice(0, 8);
  }, [liveNewArrivals]);

  if (displayProducts.length === 0) return null;

  const promoBanner = banners?.[0]?.images
    ? resolveImageUrl(banners[0].images, "")
    : "";

  return (
    <section className="w-full py-10 sm:py-16 bg-white border-b border-[#EAEAEA] overflow-x-hidden">
      <style>{`
        @keyframes topProductsFadeUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .tp-fade-up {
          animation: topProductsFadeUp 0.55s ease-out both;
        }
      `}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between gap-3 mb-6 sm:mb-8 pb-3 border-b border-[#EAEAEA] tp-fade-up">
          <div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-[#102A55] uppercase tracking-[0.1em] sm:tracking-[0.14em]">
              New Arrival Products
            </h2>
            <p className="text-[11px] sm:text-xs text-[#475569] tracking-wider mt-1 uppercase">
              Shop now for ultimate comfort
            </p>
          </div>
          <Link
            to="/new-arrivals"
            className="min-h-[44px] lg:min-h-0 shrink-0 px-4 py-2 rounded-full bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.15em] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        {/* 4-column balanced Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {displayProducts.slice(0, 8).map((product, idx) => (
            <motion.div
              key={product.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.5,
                delay: Math.min(idx * 0.05, 0.35),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg rounded-sm"
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Promotional Editorial Banner (from MongoDB API) */}
      {promoBanner && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 sm:mt-16">
          <Link
            to="/productlist?category=sale"
            className="relative block w-full overflow-hidden group shadow-sm"
          >
            <img
              src={promoBanner}
              alt={banners?.[0]?.bannerName || "Wearaah Promotional Showcase"}
              className="w-full min-h-[224px] h-56 sm:h-64 md:h-80 object-cover object-center transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
              onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20 sm:via-black/40 sm:to-transparent flex items-center px-4 sm:px-8 md:px-12">
              <div className="text-white w-full sm:max-w-lg">
                <span className="text-[10px] sm:text-xs font-normal tracking-[0.25em] text-blue-200 uppercase block mb-1">
                  LIMITED TIME EDIT
                </span>
                <h3 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-normal uppercase mb-3 sm:mb-4 text-white leading-tight tracking-wider">
                  {banners?.[0]?.bannerName || "UP TO 50% OFF SELECTED MENSWEAR"}
                </h3>
                <span className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#102A55] text-white text-xs font-medium uppercase tracking-wider group-hover:bg-white group-hover:text-[#102A55] transition-all">
                  Shop The Sale &rarr;
                </span>
              </div>
            </div>
          </Link>
        </div>
      )}
    </section>
  );
});

export default TopProducts;
