import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import ProductCard from "../common/ProductCard";
import { FiArrowRight } from "react-icons/fi";
import {
  getAllReduxProducts,
  normalizeBackendProduct,
} from "../../utils/normalizeProduct";

const EMPTY_OBJECT = {};

export default function PopularProducts() {
  const dispatch = useDispatch();
  const key = JSON.stringify({ isTrending: true });
  const reduxProductsState = useSelector((state) => state.products?.products ?? EMPTY_OBJECT);
  const trendingProducts = reduxProductsState[key];

  useEffect(() => {
    dispatch(fetchProducts({ isTrending: true }));
    dispatch(fetchProducts({}));
  }, [dispatch]);

  const displayProducts = React.useMemo(() => {
    const trendingList = Array.isArray(trendingProducts)
      ? trendingProducts.map(normalizeBackendProduct).filter(Boolean)
      : [];
    if (trendingList.length > 0) {
      return trendingList.slice(0, 8);
    }

    const allLive = getAllReduxProducts(reduxProductsState);
    const discounted = allLive.filter(
      (p) => p.discountPercent > 0 && p.originalPrice > p.price
    );
    return (discounted.length > 0 ? discounted : allLive).slice(0, 8);
  }, [trendingProducts, reduxProductsState]);

  if (displayProducts.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-[#0B2868] border-b border-white/15 cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-white/20">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl sm:text-2xl font-normal text-white uppercase tracking-[0.14em]">
                50% Discount
              </h2>
              <span className="bg-white text-[#0B2868] text-[10px] font-semibold uppercase px-2 py-0.5 tracking-wider">
                FLAT 50% OFF
              </span>
            </div>
            <p className="text-xs text-white/75 tracking-wider mt-1 uppercase">
              Browse Popular Categories
            </p>
          </div>
          <Link
            to="/sale"
            className="text-xs font-normal uppercase tracking-[0.15em] text-white hover:text-blue-200 pb-0.5 border-b border-white/70 hover:border-white transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        {/* 4-column balanced Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {displayProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
