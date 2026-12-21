import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import ProductCard from "../common/ProductCard";
import { FiArrowRight } from "react-icons/fi";
import { normalizeBackendProduct, resolveCanonicalCategory } from "../../utils/normalizeProduct";

export default function CasualTrousers() {
  const categorySlug = "formal-pant";
  const dispatch = useDispatch();
  const key = JSON.stringify({ category: categorySlug, limit: 20 });

  const rawProducts = useSelector((state) => state.products?.products?.[key]);

  useEffect(() => {
    dispatch(
      fetchProducts({
        category: categorySlug,
        limit: 20,
      })
    );
  }, [dispatch, categorySlug]);

  const displayProducts = React.useMemo(() => {
    if (!Array.isArray(rawProducts) || rawProducts.length === 0) return [];
    return rawProducts
      .map(normalizeBackendProduct)
      .filter(
        (p) =>
          p &&
          (p.canonicalCategory || resolveCanonicalCategory(p.category, p.subCategory, p.name)) ===
            "formal-wear"
      )
      .slice(0, 4);
  }, [rawProducts]);

  if (displayProducts.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-[#F7F6F2] border-b border-[#EAEAEA] cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-[#EAEAEA]">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-[#102A55] uppercase tracking-[0.14em]">
              Formal Wear
            </h2>
            <p className="text-xs text-[#475569] tracking-wider mt-1 uppercase">
              Shop now for ultimate comfort
            </p>
          </div>
          <Link
            to="/mens?category=formal-wear"
            className="text-xs font-medium uppercase tracking-[0.15em] text-[#102A55] hover:text-[#0A1D3D] pb-0.5 border-b border-[#102A55]/40 hover:border-[#102A55] transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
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
