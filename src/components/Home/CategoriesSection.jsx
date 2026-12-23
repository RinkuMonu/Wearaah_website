import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import api, { getApiOrigin } from "../service/axios";
import { fetchCategories } from "../../features/Category/categorySlice";
import { fetchBanner } from "../../features/Banner/bannerSlice";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import { FiArrowRight } from "react-icons/fi";
import { resolveImageUrl, handleImageFallback } from "../../utils/resolveImage";
import {
  getAllReduxProducts,
  hasProductsForCategory,
} from "../../utils/normalizeProduct";

const EMPTY_ARRAY = [];
const EMPTY_OBJECT = {};

const normalizeClothingKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "")
    .replace(/(shirt|pant|blazer|jacket)s$/, "$1");

const resolveVideoUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const cleaned = rawUrl.trim().replace(/\\/g, "/");
  if (!cleaned) return "";
  if (/^https?:\/\//i.test(cleaned) || cleaned.startsWith("data:")) return cleaned;
  const origin = getApiOrigin();
  return `${origin}${cleaned.startsWith("/") ? "" : "/"}${cleaned}`;
};

export default function CategoriesSection() {
  const dispatch = useDispatch();
  const prefersReducedMotion = useReducedMotion();
  const { categories } = useSelector((state) => state.category ?? EMPTY_OBJECT);
  const reduxProductsState = useSelector((state) => state.products?.products ?? EMPTY_OBJECT);
  const banners = useSelector(
    (state) => state.banner?.banners?.["delivery"] ?? EMPTY_ARRAY
  );
  const [categoryVideoMap, setCategoryVideoMap] = useState({});
  const [failedVideos, setFailedVideos] = useState({});

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchProducts({}));
    dispatch(
      fetchBanner({
        position: "delivery",
        deviceType: "desktop",
      })
    );
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/banner-videos/category/active")
      .then(({ data }) => {
        if (cancelled) return;
        const list = Array.isArray(data?.banners) ? data.banners : [];
        const nextMap = {};
        for (const item of list) {
          const key = normalizeClothingKey(item?.clothingItem);
          const url = resolveVideoUrl(item?.videoUrl || item?.url);
          if (key && url && !nextMap[key]) {
            nextMap[key] = url;
          }
        }
        setCategoryVideoMap(nextMap);
        setFailedVideos({});
      })
      .catch(() => {
        // Keep category image fallback if category video fetch fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categoriesToRender = React.useMemo(() => {
    const rawList = Array.isArray(categories)
      ? categories
      : Array.isArray(categories?.categories)
      ? categories.categories
      : [];
    if (rawList.length === 0) return [];
    const liveProducts = getAllReduxProducts(reduxProductsState);
    if (liveProducts.length === 0) return [];

    return rawList
      .filter(
        (cat) =>
          cat &&
          cat._id &&
          cat.name &&
          cat.isActive !== false &&
          hasProductsForCategory(liveProducts, cat)
      )
      .slice()
      .sort(
        (a, b) =>
          Number(a.displayOrder ?? 999) - Number(b.displayOrder ?? 999)
      )
      .slice(0, 8)
      .map((cat) => {
        const videoUrl = categoryVideoMap[normalizeClothingKey(cat.name)] || "";
        return {
          _id: cat._id,
          name: cat.name,
          slug: cat.slug || cat.name?.toLowerCase().replace(/\s+/g, "-"),
          videoUrl,
          image: resolveImageUrl(
            cat.smallimage || cat.bannerimage || cat.image,
            "/images/placeholder.png"
          ),
          itemCount: "Shop Now",
        };
      });
  }, [categories, reduxProductsState, categoryVideoMap]);

  if (categoriesToRender.length === 0 && (!banners || banners.length === 0)) {
    return null;
  }

  const centerBanner = banners?.[1]?.images
    ? resolveImageUrl(banners[1].images, "")
    : banners?.[0]?.images
    ? resolveImageUrl(banners[0].images, "")
    : null;

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#EAEAEA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-[#EAEAEA]">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-[#102A55] uppercase tracking-[0.14em]">
              Top Categories
            </h2>
            <p className="text-xs text-[#475569] tracking-wider mt-1 uppercase">
              Browse Popular Categories
            </p>
          </div>
          <Link
            to="/productlist"
            className="text-xs font-medium uppercase tracking-[0.15em] text-[#102A55] hover:text-[#0A1D3D] pb-0.5 border-b border-[#102A55]/40 hover:border-[#102A55] transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        {/* Responsive Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categoriesToRender.map((category, idx) => (
            <motion.div
              key={category._id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.5,
                delay: Math.min(idx * 0.05, 0.3),
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Link
                to={`/productlist?category=${encodeURIComponent(category.slug)}&ctd=${category._id}`}
                className="group relative block aspect-[3/4] overflow-hidden bg-neutral-900 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400 border border-neutral-200"
              >
                {category.videoUrl && !failedVideos[category._id] ? (
                  <video
                    src={category.videoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover transition-[transform,opacity] duration-600 ease-out group-hover:scale-105 opacity-95 group-hover:opacity-100"
                    onError={() =>
                      setFailedVideos((prev) => ({ ...prev, [category._id]: true }))
                    }
                  />
                ) : (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover transition-[transform,opacity] duration-600 ease-out group-hover:scale-105 opacity-90 group-hover:opacity-100"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
                  />
                )}

                {/* Gradient Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                {/* Text Information */}
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col items-center text-center text-white transition-transform duration-300 group-hover:-translate-y-1">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-blue-200 font-normal mb-1 transition-opacity duration-300 group-hover:opacity-100">
                    MENSWEAR
                  </span>
                  <h3 className="text-sm sm:text-base font-normal uppercase tracking-wider text-white group-hover:text-blue-200 transition-colors duration-300">
                    {category.name}
                  </h3>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Editorial Delivery Banner if present */}
      {centerBanner && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
          <div className="relative overflow-hidden shadow-sm">
            <img
              src={centerBanner}
              alt="Express Delivery Banner"
              className="w-full h-48 sm:h-64 object-cover"
              loading="lazy"
              onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
            />
          </div>
        </div>
      )}
    </section>
  );
}
