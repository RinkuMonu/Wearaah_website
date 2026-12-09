import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchCategories } from "../../features/Category/categorySlice";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import { FiArrowRight } from "react-icons/fi";
import { resolveImageUrl, handleImageFallback } from "../../utils/resolveImage";
import {
  getAllReduxProducts,
  hasProductsForCategory,
} from "../../utils/normalizeProduct";

export default function HoddiesSection() {
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.category || {});
  const reduxProductsState = useSelector((state) => state.products?.products || {});

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchProducts({}));
  }, [dispatch]);

  const displayCategories = React.useMemo(() => {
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
      .slice(0, 6)
      .map((cat, idx) => ({
        _id: cat._id,
        name: cat.name,
        slug: cat.slug || cat.name?.toLowerCase().replace(/\s+/g, "-"),
        subtitle: cat.subtitle || "Premium Craftsmanship",
        image: resolveImageUrl(
          cat.smallimage || cat.bannerimage || cat.image,
          "/images/placeholder.png"
        ),
        bgColor: idx % 2 === 0 ? "bg-neutral-50" : "bg-[#f8f6f2]",
      }));
  }, [categories, reduxProductsState]);

  if (displayCategories.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-neutral-100 cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-neutral-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-normal text-neutral-900 uppercase tracking-[0.14em]">
              Most Selling Categories
            </h2>
            <p className="text-xs text-neutral-400 tracking-wider mt-1 uppercase">
              Browse Popular Categories
            </p>
          </div>
          <Link
            to="/productlist"
            className="text-xs font-normal uppercase tracking-[0.15em] text-neutral-900 hover:text-[#ED1C24] pb-0.5 border-b border-neutral-900 hover:border-[#ED1C24] transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayCategories.map((category) => (
            <div
              key={category._id}
              className="bg-neutral-50 border border-neutral-200 p-6 hover:shadow-md hover:border-black transition-all duration-300 group"
            >
              <div className="flex items-center justify-between gap-4 h-full">
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-[#ED1C24] font-normal uppercase tracking-[0.2em] block mb-1">
                    {category.subtitle}
                  </span>
                  <h3 className="text-base sm:text-lg font-normal uppercase text-black mb-4 leading-tight group-hover:text-[#ED1C24] transition-colors">
                    {category.name}
                  </h3>
                  <Link
                    to={`/productlist?category=${encodeURIComponent(category.slug)}&ctd=${category._id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-normal uppercase tracking-wider text-black border-b border-black pb-0.5 group-hover:border-[#ED1C24] group-hover:text-[#ED1C24] transition-colors"
                  >
                    <span>Shop Now</span>
                    <FiArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
                <div className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 overflow-hidden bg-white shadow-md border border-neutral-200">
                  <img
                    src={category.image}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    alt={category.name}
                    loading="lazy"
                    onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
