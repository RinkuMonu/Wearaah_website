import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ProductCard from "../common/ProductCard";
import { getAllReduxProducts } from "../../utils/normalizeProduct";
import {
  RECENTLY_VIEWED_UPDATED_EVENT,
  getRecentlyViewedProducts,
} from "../../utils/recentlyViewed";

const EMPTY_OBJECT = {};

export default function RecentlyViewedSection() {
  const [storedItems, setStoredItems] = useState(() =>
    getRecentlyViewedProducts()
  );
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);

  const reduxProductsState = useSelector(
    (state) => state.products?.products ?? EMPTY_OBJECT
  );

  useEffect(() => {
    const sync = () => {
      setStoredItems(getRecentlyViewedProducts());
    };
    window.addEventListener(RECENTLY_VIEWED_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RECENTLY_VIEWED_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const displayProducts = useMemo(() => {
    if (storedItems.length === 0) return [];
    const liveList = getAllReduxProducts(reduxProductsState);
    if (liveList.length === 0) return storedItems;

    const liveMap = new Map(
      liveList.map((p) => [String(p.id || p._id), p])
    );

    return storedItems
      .map((item) => {
        const liveMatch = liveMap.get(String(item.id || item._id));
        if (liveMatch) {
          if (liveMatch.isActive === false || liveMatch.isDeleted === true) {
            return null;
          }
          return liveMatch;
        }
        return item;
      })
      .filter(Boolean);
  }, [storedItems, reduxProductsState]);

  if (displayProducts.length === 0) return null;

  return (
    <motion.section
      id="recently-viewed"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="py-10 sm:py-14 bg-[#F7F6F2] border-b border-[#EAEAEA]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-[#EAEAEA]">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-[#102A55] uppercase tracking-[0.14em]">
              RECENTLY VIEWED
            </h2>
            <p className="text-xs text-[#475569] tracking-wider mt-1 uppercase">
              Pick up where you left off.
            </p>
          </div>
          <Link
            to="/recently-viewed"
            onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
            className="text-xs font-medium uppercase tracking-[0.15em] text-[#102A55] hover:text-[#0A1D3D] pb-0.5 border-b border-[#102A55]/40 hover:border-[#102A55] transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        {/* Horizontal Carousel */}
        <div className="relative">
          {displayProducts.length > 2 && (
            <>
              <button
                ref={setPrevEl}
                type="button"
                aria-label="Previous recently viewed products"
                className="hidden sm:flex absolute left-2 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white hover:bg-[#102A55] text-[#102A55] hover:text-white border border-[#EAEAEA] shadow-sm items-center justify-center transition-colors cursor-pointer"
              >
                <FiChevronLeft size={20} />
              </button>
              <button
                ref={setNextEl}
                type="button"
                aria-label="Next recently viewed products"
                className="hidden sm:flex absolute right-2 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white hover:bg-[#102A55] text-[#102A55] hover:text-white border border-[#EAEAEA] shadow-sm items-center justify-center transition-colors cursor-pointer"
              >
                <FiChevronRight size={20} />
              </button>
            </>
          )}

          <Swiper
            slidesPerView={2}
            spaceBetween={14}
            grabCursor={true}
            navigation={{ prevEl, nextEl }}
            modules={[Navigation]}
            breakpoints={{
              0: { slidesPerView: 2, spaceBetween: 14 },
              640: { slidesPerView: 3, spaceBetween: 18 },
              1024: { slidesPerView: 4, spaceBetween: 20 },
              1280: { slidesPerView: 5, spaceBetween: 20 },
            }}
          >
            {displayProducts.map((product) => (
              <SwiperSlide key={product.id || product._id} className="!h-auto">
                <div className="transition-transform duration-300 hover:-translate-y-1">
                  <ProductCard product={product} />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </motion.section>
  );
}
