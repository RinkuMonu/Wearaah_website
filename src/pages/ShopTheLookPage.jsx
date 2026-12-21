import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { fetchShopTheLookVideos } from "../utils/shopTheLookService";
import { OUTFIT_LOOKS } from "../data/outfitLooks";
import {
  TrendingVideoCard,
  normalizeVideoLook,
} from "../components/Home/TrendingCategorie";
import api from "../components/service/axios";

export default function ShopTheLookPage() {
  const [looks, setLooks] = useState(OUTFIT_LOOKS.map(normalizeVideoLook));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    let cancelled = false;
    fetchShopTheLookVideos()
      .then((res) => {
        if (cancelled) return;
        if (Array.isArray(res.videos) && res.videos.length > 0) {
          setLooks(res.videos.map(normalizeVideoLook).filter(Boolean));
          setLoading(false);
          return;
        }
        return api
          .get("/videos")
          .then((fallbackRes) => {
            if (cancelled) return;
            const list = Array.isArray(fallbackRes?.data?.videos)
              ? fallbackRes.data.videos.map(normalizeVideoLook).filter(Boolean)
              : [];
            setLooks(list.length > 0 ? list : OUTFIT_LOOKS.map(normalizeVideoLook));
          })
          .catch(() => {
            if (!cancelled) setLooks(OUTFIT_LOOKS.map(normalizeVideoLook));
          });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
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
          {!loading && (
            <span className="text-xs uppercase tracking-widest text-neutral-500">
              {looks.length} {looks.length === 1 ? "Look" : "Looks"}
            </span>
          )}
        </div>

        {/* All Shop the Look Videos */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="animate-pulse">
                <div className="aspect-[9/16] w-full rounded-2xl bg-neutral-200" />
                <div className="mt-3 h-4 w-3/4 bg-neutral-200 rounded" />
                <div className="mt-2 h-3 w-1/2 bg-neutral-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {looks.map((look) => (
              <article key={look.id} className="flex flex-col">
                <TrendingVideoCard item={look} />
                <div className="pt-3 px-1 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <Link
                      to={look.targetUrl || `/outfit/${look.id}`}
                      state={{ look }}
                      className="block text-sm font-medium uppercase tracking-wider text-neutral-900 hover:text-[#102A55] transition-colors line-clamp-1"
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
                      {look.comboId
                        ? "2-Piece Combo"
                        : Array.isArray(look.productIds)
                        ? `${look.productIds.length} Pieces`
                        : "Featured Look"}
                    </span>
                    <Link
                      to={look.targetUrl || `/outfit/${look.id}`}
                      state={{ look }}
                      className="inline-flex items-center gap-1 font-semibold text-neutral-900 hover:text-[#102A55] transition-colors"
                    >
                      <span>{look.comboId ? "VIEW COMBO" : "SHOP THE LOOK"}</span>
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
