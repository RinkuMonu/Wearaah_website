import React, { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import { fatchSubCategory } from "../../features/subCategory/subCategorySlice";
import ProductCard from "../common/ProductCard";
import { FiArrowRight } from "react-icons/fi";
import { getAllReduxProducts, normalizeBackendProduct } from "../../utils/normalizeProduct";

export default function JoggersSection() {
  const dispatch = useDispatch();
  const reduxProductsState = useSelector((state) => state.products?.products || {});
  const { subcategories } = useSelector((state) => state.subCategory || {});

  const jeansSubCat = useMemo(() => {
    if (!Array.isArray(subcategories)) return null;
    return (
      subcategories.find((s) =>
        /jeans/i.test(`${s?.name || ""} ${s?.slug || ""}`)
      ) || null
    );
  }, [subcategories]);

  useEffect(() => {
    dispatch(fetchProducts({}));
    dispatch(fatchSubCategory());
  }, [dispatch]);

  useEffect(() => {
    if (jeansSubCat?._id) {
      dispatch(fetchProducts({ subCategory: jeansSubCat._id }));
    }
  }, [dispatch, jeansSubCat?._id]);

  const displayProducts = useMemo(() => {
    const subCatKey = jeansSubCat?._id
      ? JSON.stringify({ subCategory: jeansSubCat._id })
      : null;
    const subCatList =
      subCatKey && Array.isArray(reduxProductsState[subCatKey])
        ? reduxProductsState[subCatKey].map(normalizeBackendProduct).filter(Boolean)
        : [];

    const sourceList =
      subCatList.length > 0 ? subCatList : getAllReduxProducts(reduxProductsState);

    return sourceList
      .filter((p) => {
        const catText = `${p.category || ""} ${p.categoryId?.name || ""} ${p.categoryId?.slug || ""} ${p.subCategory || ""} ${p.subCategoryId?.name || ""} ${p.subCategoryId?.slug || ""}`.toLowerCase();
        const nameText = String(p.name || "").toLowerCase();
        const isNonJeansApparel = /\b(shirt|t-shirt|tshirt|tee|jacket|hoodie|blazer|coat|kurta)\b/.test(nameText);
        if (isNonJeansApparel) return false;
        return catText.includes("jean") || /\bjeans?\b/.test(nameText);
      })
      .slice(0, 4);
  }, [reduxProductsState, jeansSubCat?._id]);

  if (displayProducts.length === 0) return null;

  const jeansLink = jeansSubCat?._id
    ? `/productlist?subCategoryId=${jeansSubCat._id}&subCategory=${encodeURIComponent(jeansSubCat.slug || "jeans")}`
    : "/mens?category=jeans";

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-neutral-100 cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-6 pb-3 border-b border-neutral-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-normal text-neutral-900 uppercase tracking-[0.14em]">
              Jeans
            </h2>
            <p className="text-xs text-neutral-400 tracking-wider mt-1 uppercase">
              Shop now for ultimate comfort
            </p>
          </div>
          <Link
            to={jeansLink}
            className="text-xs font-normal uppercase tracking-[0.15em] text-neutral-900 hover:text-[#ED1C24] pb-0.5 border-b border-neutral-900 hover:border-[#ED1C24] transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        {/* Denim Fit Filter Tags */}
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar mb-8 pb-1">
          {["All Jeans", "Slim Fit", "Straight Fit", "Relaxed Fit", "Ankle Length", "Tapered"].map((fit, idx) => (
            <Link
              key={fit}
              to={jeansLink}
              className={`px-4 py-1.5 text-xs font-normal uppercase tracking-wider whitespace-nowrap transition-all border ${
                idx === 0
                  ? "bg-black text-white border-black"
                  : "bg-white text-neutral-700 border-neutral-200 hover:border-black hover:text-black"
              }`}
            >
              {fit}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {displayProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
