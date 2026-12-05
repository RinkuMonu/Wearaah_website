import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { fetchBanner } from "../../features/Banner/bannerSlice";
import { resolveImageUrl } from "../../utils/resolveImage";
import { FiArrowRight } from "react-icons/fi";

const HERO_COPY = [
  {
    heading: "OWN YOUR STYLE.",
    subheading: "Everyday fits. Extraordinary confidence.",
  },
  {
    heading: "DENIM THAT DEFINES YOU.",
    subheading: "Find your fit. Make your statement.",
  },
  {
    heading: "MADE TO STAND OUT.",
    subheading: "Elevate your everyday wardrobe.",
  },
];

const FALLBACK_BANNERS = [
  {
    _id: "fallback-1",
    image: "/images/1.jpg",
    cta: "Shop The Collection",
    link: "/productlist?category=men",
  },
  {
    _id: "fallback-2",
    image: "/images/2.jpg",
    cta: "Explore New In",
    link: "/productlist?isNewArrival=true",
  },
  {
    _id: "fallback-3",
    image: "/images/3.jpg",
    cta: "Discover More",
    link: "/productlist?subCategory=jeans",
  },
];

const HeroBanner = React.memo(function HeroBanner() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [swiper, setSwiper] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const rawBanners = useSelector(
    (state) => state.banner?.banners?.["homepage-top"] || []
  );

  const bannerList = Array.isArray(rawBanners) && rawBanners.length > 0 ? rawBanners : [];

  useEffect(() => {
    dispatch(
      fetchBanner({
        position: "homepage-top",
        deviceType: "desktop",
      })
    );
  }, [dispatch]);

  const getImageUrl = (item, index) => {
    const fallbackImage = FALLBACK_BANNERS[index].image;
    const rawImage = Array.isArray(item?.images)
      ? item.images.find((image) => typeof image === "string" && image.trim())
      : item?.images || item?.image;

    if (typeof rawImage !== "string" || !rawImage.trim()) return fallbackImage;

    const image = rawImage.trim();
    const localImage = image.match(
      /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/.*)$/i
    );
    if (localImage) {
      const localPath = localImage[1].replace(/^\/api(?=\/)/i, "");
      return /^\/(?:images?|image)\//i.test(localPath)
        ? resolveImageUrl(localPath, fallbackImage)
        : fallbackImage;
    }

    if (/^https?:\/\/your-domain\.com(?:\/|$)/i.test(image)) return fallbackImage;
    if (/^\/?uploads\//i.test(image)) return fallbackImage;
    return resolveImageUrl(image, fallbackImage);
  };

  const handleBannerClick = (banner) => {
    if (banner.link) {
      navigate(banner.link);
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

  const activeSlides = FALLBACK_BANNERS.map((fallback, idx) => ({
    ...fallback,
    ...(bannerList[idx] || {}),
    image: getImageUrl(bannerList[idx], idx),
  }));

  return (
    <section className="relative w-full overflow-hidden bg-neutral-950">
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
          const copy = HERO_COPY[idx];
          const bgUrl = slide.image;
          return (
            <SwiperSlide key={slide._id || idx} className="relative w-full h-full">
              <div
                onClick={() => handleBannerClick(slide)}
                className="relative w-full h-full cursor-pointer flex items-center justify-center overflow-hidden"
              >
                {/* Background Image with subtle scale */}
                <img
                  src={bgUrl}
                  alt={copy.heading}
                  loading="eager"
                  fetchPriority={idx === 0 ? "high" : "low"}
                  decoding="async"
                  onError={(event) => {
                    if (event.currentTarget.dataset.fallbackApplied) return;
                    event.currentTarget.dataset.fallbackApplied = "true";
                    event.currentTarget.src = FALLBACK_BANNERS[idx].image;
                  }}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out hover:scale-105"
                />

                {/* Dark Cinematic Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/35" />

                {/* Content Overlay */}
                <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 text-center text-white sm:px-6 lg:px-8">
                  <h1 className="mb-3 max-w-full break-words text-3xl font-semibold uppercase leading-[1.05] tracking-[0.06em] drop-shadow-lg sm:mb-4 sm:text-4xl sm:tracking-[0.1em] md:text-5xl lg:text-6xl">
                    {copy.heading}
                  </h1>
                  <p className="mb-6 max-w-xl break-words text-sm font-light tracking-wide text-neutral-100 drop-shadow sm:mb-7 sm:text-base md:text-lg">
                    {copy.subheading}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBannerClick(slide);
                      }}
                      className="min-h-[44px] max-w-full px-6 sm:px-7 py-3 bg-[#ED1C24] text-white hover:bg-black transition-all duration-300 text-xs font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em] shadow-md flex items-center justify-center gap-2 group cursor-pointer"
                    >
                      <span>{slide.cta || "Shop Now"}</span>
                      <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                    </button>
                    <Link
                      to="/productlist"
                      onClick={(e) => e.stopPropagation()}
                      className="min-h-[44px] px-6 py-3 border border-white hover:bg-white hover:text-black text-white transition-colors duration-300 text-xs font-medium uppercase tracking-[0.16em] hidden md:inline-flex items-center justify-center cursor-pointer"
                    >
                      View All Catalog
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
      <div
        className="flex justify-center gap-2 bg-white py-3"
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
            className="flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline"
          >
            <span
              className={`h-2 rounded-full transition-all duration-300 ${
                activeIndex === idx ? "w-7 bg-[#ED1C24]" : "w-2 bg-neutral-300"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
});

export default HeroBanner;
