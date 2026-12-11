import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import ProductCard from "../common/ProductCard";
import { FiArrowRight } from "react-icons/fi";
import { normalizeBackendProduct } from "../../utils/normalizeProduct";

const FALLBACK_TRENDING = [
  {
    _id: "trend-1",
    id: "trend-1",
    name: "Oversized Merino Blend Cardigan",
    brand: "Wearaah Studio",
    price: 3899,
    originalPrice: 5999,
    front: "/images/24.webp",
    back: "/images/25.webp",
    isNewArrival: true,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Mocha", "Onyx Black"],
  },
  {
    _id: "trend-2",
    id: "trend-2",
    name: "Textured Linen Cuban Collar Shirt",
    brand: "Wearaah Signature",
    price: 2699,
    originalPrice: 3999,
    front: "/images/shirt4.jpg",
    back: "/images/shirt5.jpg",
    isNewArrival: true,
    sizes: ["38", "40", "42"],
    colors: ["Natural Ecru", "Olive"],
  },
  {
    _id: "trend-3",
    id: "trend-3",
    name: "Wide-Leg Sartorial Wool Trouser",
    brand: "Wearaah Atelier",
    price: 4299,
    originalPrice: 6999,
    front: "/images/cargopants.webp",
    back: "/images/3.jpg",
    isNewArrival: true,
    sizes: ["30", "32", "34", "36"],
    colors: ["Espresso", "Midnight Navy"],
  },
  {
    _id: "trend-4",
    id: "trend-4",
    name: "Classic Silk Blend Notch Lapel Suit",
    brand: "Wearaah Couture",
    price: 11999,
    originalPrice: 17999,
    front: "/images/4.jpg",
    back: "/images/5.jpg",
    isNewArrival: true,
    sizes: ["38R", "40R", "42R"],
    colors: ["Classic Navy", "Tuxedo Black"],
  },
];

export default function Discount() {
  const dispatch = useDispatch();
  const key = JSON.stringify({ isTrending: true });
  const rawProducts = useSelector((state) => state.products?.products?.[key]);

  useEffect(() => {
    dispatch(fetchProducts({ isTrending: true }));
  }, [dispatch]);

  const displayProducts = React.useMemo(() => {
    if (!Array.isArray(rawProducts) || rawProducts.length === 0) return [];
    return rawProducts
      .slice(0, 4)
      .map(normalizeBackendProduct)
      .filter(Boolean);
  }, [rawProducts]);

  if (displayProducts.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#08266B]/10 cv-auto">
      <style>{`
        @keyframes trendingFadeUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .tr-fade-up {
          animation: trendingFadeUp 0.55s ease-out both;
        }
      `}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-[#08266B]/20 tr-fade-up">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#08266B] uppercase tracking-[0.14em]">
              Trending Products
            </h2>
            <p className="text-xs text-[#08266B]/70 tracking-wider mt-1 uppercase">
              Trending Pieces You'll Want
            </p>
          </div>
          <Link
            to="/productlist"
            className="px-4 py-2 rounded-full bg-[#08266B] hover:bg-[#08266B]/90 text-white text-xs font-medium uppercase tracking-[0.15em] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {displayProducts.map((product, idx) => (
            <div
              key={product.id}
              className="tr-fade-up transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg rounded-sm"
              style={{ animationDelay: `${Math.min(idx * 60, 420)}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
