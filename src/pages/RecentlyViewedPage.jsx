import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiArrowLeft, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import ProductCard from "../components/common/ProductCard";
import { getAllReduxProducts } from "../utils/normalizeProduct";
import {
  RECENTLY_VIEWED_UPDATED_EVENT,
  clearRecentlyViewedProducts,
  getRecentlyViewedProducts,
} from "../utils/recentlyViewed";

const EMPTY_OBJECT = {};

export default function RecentlyViewedPage() {
  const [storedItems, setStoredItems] = useState(() =>
    getRecentlyViewedProducts()
  );

  const reduxProductsState = useSelector(
    (state) => state.products?.products ?? EMPTY_OBJECT
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const sync = () => setStoredItems(getRecentlyViewedProducts());
    window.addEventListener(RECENTLY_VIEWED_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RECENTLY_VIEWED_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const displayProducts = useMemo(() => {
    if (storedItems.length === 0) return [];
    const liveList = getAllReduxProducts(reduxProductsState);
    if (liveList.length === 0) return storedItems;

    const liveMap = new Map(
      liveList.map((p) => [String(p.id || p._id), p])
    );

    return storedItems
      .map((item) => {
        const liveMatch = liveMap.get(String(item.id || item._id));
        if (liveMatch) {
          if (liveMatch.isActive === false || liveMatch.isDeleted === true) {
            return null;
          }
          return liveMatch;
        }
        return item;
      })
      .filter(Boolean);
  }, [storedItems, reduxProductsState]);

  const handleClearHistory = () => {
    clearRecentlyViewedProducts();
    setStoredItems([]);
  };

  return (
    <div className="min-h-screen bg-[#F0F5FC] text-neutral-900">
      {/* Header Banner */}
      <section className="bg-[#102A55] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-blue-100 hover:text-white transition-colors mb-5"
          >
            <FiArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-4xl font-semibold uppercase tracking-[0.08em] text-white">
                YOUR RECENTLY VIEWED
              </h1>
              <p className="mt-2 text-sm sm:text-base text-blue-100/90">
                Pick up where you left off.
              </p>
            </div>

            {displayProducts.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-red-600 border border-white/25 hover:border-red-600 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <FiTrash2 size={14} />
                <span>Clear History</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Product Grid or Empty State */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {displayProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-12 text-center max-w-xl mx-auto space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F0F5FC] text-[#102A55] flex items-center justify-center">
              <FiShoppingBag size={24} />
            </div>
            <h2 className="text-xl font-semibold text-[#102A55]">
              No Recently Viewed Products
            </h2>
            <p className="text-sm text-neutral-600">
              Products you explore will appear here automatically so you can easily
              revisit them anytime.
            </p>
            <Link
              to="/mens"
              className="inline-flex items-center px-6 py-3 rounded-xl bg-[#102A55] hover:bg-[#082054] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Explore Men&apos;s Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
            {displayProducts.map((product) => (
              <div
                key={product.id || product._id}
                className="transition-transform duration-300 hover:-translate-y-1"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
