import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import { fatchSubCategory } from "../../features/subCategory/subCategorySlice";
import ProductCard from "../common/ProductCard";
import { FiArrowRight } from "react-icons/fi";
import { getAllReduxProducts, normalizeBackendProduct, resolveCanonicalCategory } from "../../utils/normalizeProduct";

export default function JoggersSection() {
  const dispatch = useDispatch();
  const [selectedFit, setSelectedFit] = useState("All Jeans");
  const EMPTY_OBJ_REF = useMemo(() => ({}), []);
  const reduxProductsState = useSelector((state) => state.products?.products) ?? EMPTY_OBJ_REF;
  const { subcategories } = useSelector((state) => state.subCategory) ?? EMPTY_OBJ_REF;

  const jeansSubCat = useMemo(() => {
    if (!Array.isArray(subcategories)) return null;
    return (
      subcategories.find((s) =>
        /jeans/i.test(`${s?.name || ""} ${s?.slug || ""}`)
      ) || null
    );
  }, [subcategories]);

  useEffect(() => {
    dispatch(fetchProducts({ category: "jeans", limit: 20 }));
    dispatch(fatchSubCategory());
  }, [dispatch]);

  useEffect(() => {
    if (jeansSubCat?._id) {
      dispatch(fetchProducts({ subCategory: jeansSubCat._id }));
    }
  }, [dispatch, jeansSubCat?._id]);

  const allJeansProducts = useMemo(() => {
    const subCatKey = jeansSubCat?._id
      ? JSON.stringify({ subCategory: jeansSubCat._id })
      : null;
    const subCatList =
      subCatKey && Array.isArray(reduxProductsState[subCatKey])
        ? reduxProductsState[subCatKey].map(normalizeBackendProduct).filter(Boolean)
        : [];

    const sourceList =
      subCatList.length > 0 ? subCatList : getAllReduxProducts(reduxProductsState);

    return sourceList.filter((p) => {
      const canonical =
        p.canonicalCategory ||
        resolveCanonicalCategory(p.category, p.subCategory, p.name);
      return canonical === "jeans";
    });
  }, [reduxProductsState, jeansSubCat?._id]);

  const displayProducts = useMemo(() => {
    if (selectedFit === "All Jeans") {
      return allJeansProducts.slice(0, 4);
    }
    const fitKeyword = selectedFit.toLowerCase().replace(/\s+fit$/, "").replace(/\s+length$/, "").trim();
    return allJeansProducts
      .filter((p) => {
        const text = `${p.name || ""} ${p.description || ""} ${p.fit || ""} ${p.subCategory || ""}`.toLowerCase();
        return text.includes(selectedFit.toLowerCase()) || text.includes(fitKeyword);
      })
      .slice(0, 4);
  }, [allJeansProducts, selectedFit]);

  if (allJeansProducts.length === 0) return null;

  const jeansLink = jeansSubCat?._id
    ? `/productlist?subCategoryId=${jeansSubCat._id}&subCategory=${encodeURIComponent(jeansSubCat.slug || "jeans")}`
    : "/mens?category=jeans";

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#EAEAEA] cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-6 pb-3 border-b border-[#EAEAEA]">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-[#102A55] uppercase tracking-[0.14em]">
              Jeans
            </h2>
            <p className="text-xs text-[#475569] tracking-wider mt-1 uppercase">
              Shop now for ultimate comfort
            </p>
          </div>
          <Link
            to={jeansLink}
            className="text-xs font-medium uppercase tracking-[0.15em] text-[#102A55] hover:text-[#0A1D3D] pb-0.5 border-b border-[#102A55]/40 hover:border-[#102A55] transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        {/* Denim Fit Filter Tags */}
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar mb-8 pb-1">
          {["All Jeans", "Slim Fit", "Straight Fit", "Relaxed Fit", "Ankle Length", "Tapered"].map((fit) => (
            <button
              key={fit}
              type="button"
              onClick={() => setSelectedFit(fit)}
              className={`px-4 py-1.5 text-xs font-normal uppercase tracking-wider whitespace-nowrap transition-all border cursor-pointer ${
                selectedFit === fit
                  ? "bg-[#102A55] text-white border-[#102A55] font-medium"
                  : "bg-[#F7F6F2] text-[#102A55] border-[#EAEAEA] hover:border-[#102A55]/40"
              }`}
            >
              {fit}
            </button>
          ))}
        </div>

        {displayProducts.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-[#EAEAEA] rounded-lg">
            <p className="text-xs uppercase tracking-wider text-[#475569]">
              No {selectedFit} jeans found.
            </p>
            <button
              type="button"
              onClick={() => setSelectedFit("All Jeans")}
              className="mt-3 px-4 py-1.5 bg-white text-[#102A55] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Show All Jeans
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
