import React, { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "../../features/Category/categorySlice";
import { resolveImageUrl, handleImageFallback } from "../../utils/resolveImage";

const EMPTY_OBJECT = {};

export default function CategoryStories() {
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.category ?? EMPTY_OBJECT);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const storyCategories = useMemo(() => {
    const rawList = Array.isArray(categories)
      ? categories
      : Array.isArray(categories?.categories)
      ? categories.categories
      : [];

    if (rawList.length === 0) return [];

    return rawList
      .filter(
        (cat) =>
          cat &&
          cat._id &&
          cat.name &&
          cat.isActive !== false &&
          cat.showOnHome !== false
      )
      .slice()
      .sort(
        (a, b) =>
          Number(a.displayOrder ?? 999) - Number(b.displayOrder ?? 999)
      )
      .map((cat) => {
        const slug =
          cat.slug ||
          String(cat.name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");
        return {
          id: cat._id,
          name: String(cat.name).toUpperCase(),
          image: resolveImageUrl(
            cat.smallimage || cat.bannerimage || cat.image,
            ""
          ),
          link: `/productlist?category=${encodeURIComponent(slug)}&ctd=${cat._id}`,
          isHot: Boolean(cat.isHot),
          isSale: Boolean(cat.isSale),
        };
      });
  }, [categories]);

  if (storyCategories.length === 0) return null;

  return (
    <section className="bg-[#F7F6F2] border-b border-[#EAEAEA] pt-5 pb-4 sm:pt-7 sm:pb-5 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-start lg:justify-center gap-4 sm:gap-6 lg:gap-8 overflow-x-auto no-scrollbar scroll-smooth py-1">
          {storyCategories.map((item) => (
            <Link
              key={item.id}
              to={item.link}
              className="flex flex-col items-center group shrink-0 min-w-[56px] min-h-[44px]"
            >
              <div className="relative p-[1px] rounded-full bg-gradient-to-tr from-[#E2E0D8] via-[#D8D6CE] to-[#CFCBC2] group-hover:from-[#102A55] group-hover:via-[#102A55] group-hover:to-[#102A55] group-hover:ring-1 group-hover:ring-[#102A55] transition-all duration-300 group-hover:shadow-sm">
                <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full overflow-hidden bg-white">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
                      className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-500"
                    />
                  )}
                </div>
                {item.isHot && (
                  <span className="absolute -top-1 -right-1 bg-[#D62828] text-white text-[9px] font-normal uppercase px-1.5 py-0.5 rounded-full tracking-wider shadow-xs">
                    HOT
                  </span>
                )}
                {item.isSale && (
                  <span className="absolute -top-1 -right-1 bg-[#102A55] text-white text-[9px] font-normal uppercase px-1.5 py-0.5 rounded-full tracking-wider shadow-xs">
                    SALE
                  </span>
                )}
              </div>
              <span className="mt-2 text-[10px] sm:text-xs font-medium uppercase tracking-wider text-[#102A55] group-hover:text-[#102A55] transition-colors text-center">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
