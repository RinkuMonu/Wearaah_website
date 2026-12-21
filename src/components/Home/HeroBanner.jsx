import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowRight } from "react-icons/fi";
import { fetchBanner } from "../../features/Banner/bannerSlice";
import { resolveImageUrl, handleImageFallback } from "../../utils/resolveImage";

const EMPTY_ARRAY = [];

const HeroBanner = React.memo(function HeroBanner() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const prefersReducedMotion = useReducedMotion();
  const [swiper, setSwiper] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const rawBanners = useSelector(
    (state) => state.banner?.banners?.["homepage-top"] ?? EMPTY_ARRAY
  );

  useEffect(() => {
    const deviceType =
      typeof window !== "undefined" && window.innerWidth < 768
        ? "mobile"
        : "desktop";
    dispatch(fetchBanner({ position: "homepage-top", deviceType }));
  }, [dispatch]);

  const handleBannerClick = (banner) => {
    const directLink = banner.ctaLink || banner.link;
    if (directLink) {
      if (/^https?:\/\//i.test(directLink)) {
        window.open(directLink, "_blank");
      } else {
        navigate(directLink);
      }
      return;
    }

    const { redirectType } = banner;
    if (!redirectType || redirectType === "none") return;

    switch (redirectType) {
      case "category":
        navigate(
          `/productlist?category=${banner?.category?.slug}&ctd=${banner?.category?._id}`
        );
        break;
      case "subcategory":
        navigate(
          `/productlist?subCategoryId=${banner?.subcategory?._id}&subCategory=${banner?.subcategory?.slug}`
        );
        break;
      case "brand":
        navigate(
          `/productlist?brand=${banner?.brand?.slug}&brandId=${banner?.brand?._id}`
        );
        break;
      case "external":
        if (banner.redirectValue) window.open(banner.redirectValue, "_blank");
        break;
      default:
        break;
    }
  };

  const activeSlides = (Array.isArray(rawBanners) ? rawBanners : []).filter(
    (slide) => {
      const img = String(slide?.images || slide?.image || "").trim();
      return img && !/your-domain\.com/i.test(img);
    }
  );

  if (activeSlides.length === 0) return null;

  return (
    <section className="relative -mt-16 sm:-mt-20 w-full overflow-hidden bg-[#102A55]">
      <Swiper
        modules={[Autoplay]}
        onSwiper={setSwiper}
        onSlideChange={(instance) => setActiveIndex(instance.realIndex)}
        slidesPerView={1}
        loop={activeSlides.length > 1}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        speed={1000}
        className="w-full min-h-[380px] h-[58vh] sm:h-[72vh] lg:h-[82vh]"
      >
        {activeSlides.map((slide, idx) => {
          const bgUrl = resolveImageUrl(slide.images || slide.image, "");
          const heading = slide.heading || slide.title || slide.bannerName || "";
          const subheading = slide.subheading || slide.subtitle || slide.description || "";
          const ctaLabel = slide.ctaText || slide.cta || "Shop Now";
          return (
            <SwiperSlide key={slide._id || idx} className="relative w-full h-full">
              <div
                onClick={() => handleBannerClick(slide)}
                className="relative w-full h-full cursor-pointer flex items-center justify-center overflow-hidden"
              >
                {/* Background Image with subtle slow zoom */}
                {bgUrl && (
                  <img
                    src={bgUrl}
                    alt={heading || "Wearaah Banner"}
                    loading={idx === 0 ? "eager" : "lazy"}
                    fetchPriority={idx === 0 ? "high" : "low"}
                    decoding="async"
                    onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
                    className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-[6000ms] ease-out ${
                      !prefersReducedMotion && activeIndex === idx
                        ? "scale-105"
                        : "scale-100"
                    }`}
                  />
                )}

                {/* Dark Cinematic Vignette */}
                {!slide.hideOverlayContent && (
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/35" />
                )}

                {/* Content Overlay */}
                {!slide.hideOverlayContent && (
                  <motion.div
                    key={`hero-overlay-${slide._id || idx}-${activeIndex === idx ? "active" : "idle"}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 text-center text-white sm:px-6 lg:px-8"
                  >
                    {heading && (
                      <h1 className="mb-3 max-w-full break-words text-3xl font-semibold uppercase leading-[1.05] tracking-[0.06em] drop-shadow-lg sm:mb-4 sm:text-4xl sm:tracking-[0.1em] md:text-5xl lg:text-6xl">
                        {heading}
                      </h1>
                    )}
                    {subheading && (
                      <p className="mb-6 max-w-xl break-words text-sm font-light tracking-wide text-neutral-100 drop-shadow sm:mb-7 sm:text-base md:text-lg">
                        {subheading}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBannerClick(slide);
                        }}
                        className="min-h-[44px] max-w-full px-6 sm:px-7 py-3 bg-[#102A55] text-white hover:bg-[#0A1D3D] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg text-xs font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em] shadow-md flex items-center justify-center gap-2 group cursor-pointer"
                      >
                        <span>{ctaLabel}</span>
                        <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                      </button>
                      <Link
                        to="/productlist"
                        onClick={(e) => e.stopPropagation()}
                        className="min-h-[44px] px-6 py-3 border border-white hover:bg-white hover:text-black text-white transition-all duration-300 hover:-translate-y-0.5 text-xs font-medium uppercase tracking-[0.16em] hidden md:inline-flex items-center justify-center cursor-pointer"
                      >
                        View All Catalog
                      </Link>
                    </div>
                  </motion.div>
                )}
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
      <div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex justify-center gap-1.5"
        role="group"
        aria-label="Banner navigation"
      >
        {activeSlides.map((slide, idx) => (
          <button
            key={slide._id || idx}
            type="button"
            aria-label={`Go to banner ${idx + 1}`}
            aria-current={activeIndex === idx ? "true" : undefined}
            onClick={() => swiper?.slideToLoop(idx)}
            className="flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline cursor-pointer"
          >
            <span
              className={`h-2 rounded-full transition-all duration-300 ${
                activeIndex === idx ? "w-7 bg-white shadow-sm" : "w-2 bg-white/50 hover:bg-white/75"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
});

export default HeroBanner;
