import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { fetchShopTheLookVideos } from "../utils/shopTheLookService";
import { OUTFIT_LOOKS } from "../data/outfitLooks";
import { TrendingVideoCard } from "../components/Home/TrendingCategorie";

export default function ShopTheLookPage() {
  const [videos, setVideos] = useState(OUTFIT_LOOKS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    let cancelled = false;
    fetchShopTheLookVideos().then((res) => {
      if (cancelled) return;
      if (Array.isArray(res.videos) && res.videos.length > 0) {
        setVideos(res.videos);
      } else {
        setVideos(OUTFIT_LOOKS);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="min-h-screen bg-white py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center text-xs text-neutral-500 mb-3"
        >
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <span className="mx-2 text-neutral-300">/</span>
          <span className="text-neutral-900 font-medium">Shop the Look</span>
        </nav>

        {/* Page Heading & Subtitle */}
        <div className="mb-8 pb-4 border-b border-neutral-200 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-normal uppercase tracking-[0.14em] text-neutral-900">
              SHOP THE LOOK
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-neutral-500 tracking-wide">
              Explore outfits. Discover your style.
            </p>
          </div>
          <span className="text-xs uppercase tracking-widest text-neutral-500">
            {videos.length} {videos.length === 1 ? "Look" : "Looks"}
          </span>
        </div>

        {/* All Shop the Look Videos (Priority 1: Admin API, Priority 2: Default Showcase) */}
        {loading && videos.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="aspect-[9/16] rounded-2xl bg-neutral-100 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {videos.map((look) => (
              <article key={look.id} className="flex flex-col">
                <TrendingVideoCard item={look} />
                <div className="pt-3 px-1 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <Link
                      to={`/outfit/${look.id}`}
                      state={{ look }}
                      className="block text-sm font-medium uppercase tracking-wider text-neutral-900 hover:text-[#0B2868] transition-colors"
                    >
                      {look.title}
                    </Link>
                    {look.description && (
                      <p className="mt-1 text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                        {look.description}
                      </p>
                    )}
                  </div>
                  <div className="pt-1 flex items-center justify-between text-[11px] uppercase tracking-wider">
                    <span className="text-neutral-400">
                      {Array.isArray(look.productIds) ? look.productIds.length : 0} Pieces
                    </span>
                    <Link
                      to={`/outfit/${look.id}`}
                      state={{ look }}
                      className="inline-flex items-center gap-1 font-semibold text-neutral-900 hover:text-[#0B2868] transition-colors"
                    >
                      <span>SHOP THE LOOK</span>
                      <FiArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
