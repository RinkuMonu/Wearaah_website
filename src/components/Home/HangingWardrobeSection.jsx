import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import api from "../service/axios";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import {
  getAllReduxProducts,
  normalizeBackendProduct,
} from "../../utils/normalizeProduct";
import { resolveImageUrl } from "../../utils/resolveImage";

const EMPTY_OBJECT = {};

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

// All unique transparent 2K denim shirt assets from public/images/rack/
const RACK_DENIM_SHIRTS = [
  {
    id: "rack-indigo",
    label: "Indigo Contrast-Stitch Denim Shirt",
    src: "/images/rack/3D_mockup_of_denim_shirt_dafee05b_2K.png",
    keywords: ["indigo", "navy", "dark blue", "blue"],
  },
  {
    id: "rack-burgundy",
    label: "Burgundy Denim Shirt",
    src: "/images/rack/Burgundy_denim_shirt_product_mockup_095adc1f_2K (1).png",
    keywords: ["burgundy", "wine", "maroon"],
  },
  {
    id: "rack-blue",
    label: "Classic Blue Denim Shirt",
    src: "/images/rack/Blue_denim_shirt_product_mockup_662192ac_2K.png",
    keywords: ["blue", "classic", "denim"],
  },
  {
    id: "rack-espresso",
    label: "Espresso Brown Denim Shirt",
    src: "/images/rack/Espresso_brown_denim_shirt_mockup_1f2c447f_2K (1).png",
    keywords: ["espresso", "brown", "chocolate"],
  },
  {
    id: "rack-sandstone",
    label: "Sandstone Beige Denim Shirt",
    src: "/images/rack/Sandstone_beige_denim_shirt_front_28f174bf_2K (1).png",
    keywords: ["sandstone", "beige", "cream", "khaki"],
  },
  {
    id: "rack-overshirt",
    label: "Wearaah Denim Overshirt",
    src: "/images/rack/Denim_overshirt_front_view_mockup_acb8872d_2K.png",
    keywords: ["overshirt", "denim", "shirt"],
  },
  {
    id: "rack-washed",
    label: "Washed Denim Shirt",
    src: "/images/rack/Denim_shirt_product_mockup_24bd7b90_2K.png",
    keywords: ["washed", "denim", "shirt"],
  },
  {
    id: "rack-light",
    label: "Light Wash Denim Shirt",
    src: "/images/rack/Denim_shirt_product_mockup_6394b0ae_2K (1).png",
    keywords: ["light", "sky", "grey", "denim"],
  },
  {
    id: "rack-signature",
    label: "Signature Denim Shirt",
    src: "/images/rack/Denim_shirt_product_mockup_82c68eb5_2K.png",
    keywords: ["signature", "charcoal", "denim"],
  },
];

// All unique transparent 2K T-shirt assets from public/images/rack/tshirt/
const RACK_TSHIRTS = [
  {
    id: "rack-tshirt-burgundy",
    label: "Burgundy Oversized T-Shirt",
    src: "/images/rack/tshirt/Burgundy_oversized_T-shirt_displ\u2026_ceccbabe_2K.png",
    keywords: ["burgundy", "maroon", "wine", "oversized"],
  },
  {
    id: "rack-tshirt-green",
    label: "Forest Green Oversized T-Shirt",
    src: "/images/rack/tshirt/Green_oversized_t-shirt_a8208e2a_2K.png",
    keywords: ["green", "forest", "oversized"],
  },
  {
    id: "rack-tshirt-navy",
    label: "Navy Blue Oversized T-Shirt",
    src: "/images/rack/tshirt/Navy_blue_oversized_t-shirt_back_7763098d_2K.png",
    keywords: ["navy", "blue", "oversized"],
  },
  {
    id: "rack-tshirt-olive",
    label: "Olive Green Oversized T-Shirt",
    src: "/images/rack/tshirt/Olive_green_oversized_t-shirt_20daff8f_2K.png",
    keywords: ["olive", "green", "oversized"],
  },
  {
    id: "rack-tshirt-front-1",
    label: "Signature Oversized T-Shirt",
    src: "/images/rack/tshirt/Oversized_T-shirt_front_view_48cd0bc8_2K.png",
    keywords: ["oversized", "t-shirt", "tee"],
  },
  {
    id: "rack-tshirt-front-2",
    label: "Essential Oversized T-Shirt",
    src: "/images/rack/tshirt/Oversized_t-shirt_front_view_99870fbb_2K.png",
    keywords: ["essential", "oversized", "tee"],
  },
  {
    id: "rack-tshirt-sage",
    label: "Sage Green Oversized T-Shirt",
    src: "/images/rack/tshirt/Sage_green_oversized_t-shirt_f42b0079_2K.png",
    keywords: ["sage", "green", "oversized"],
  },
];

const RACK_TABS = [
  {
    id: "shirts",
    label: "Shirts",
    exploreTo: "/mens?category=shirts",
    exploreLabel: "Explore All Shirts",
    itemCaption: "Wearaah Shirt",
  },
  {
    id: "tshirts",
    label: "T-Shirts",
    exploreTo: "/mens?category=tshirts",
    exploreLabel: "Explore All T-Shirts",
    itemCaption: "Wearaah T-Shirt",
  },
  {
    id: "jeans",
    label: "Jeans",
    exploreTo: "/mens?category=jeans",
    exploreLabel: "Explore All Jeans",
    itemCaption: "Wearaah Jeans",
  },
];

/**
 * Trims empty transparent outer padding on 2K RGBA garment PNGs in-memory
 * so shoulders align flush on the hanger without altering garment pixels.
 */
function useTrimmedTransparentPng(src) {
  const [trimmedSrc, setTrimmedSrc] = useState(src);

  useEffect(() => {
    let cancelled = false;
    setTrimmedSrc(src);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      try {
        const maxDim = 760;
        const scale = Math.min(
          1,
          maxDim / Math.max(img.naturalWidth || maxDim, img.naturalHeight || maxDim)
        );
        const w = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || 600) * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);

        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 16) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX > minX && maxY > minY) {
          const tw = maxX - minX + 1;
          const th = maxY - minY + 1;
          const out = document.createElement("canvas");
          out.width = tw;
          out.height = th;
          out.getContext("2d").drawImage(canvas, minX, minY, tw, th, 0, 0, tw, th);
          if (!cancelled) setTrimmedSrc(out.toDataURL("image/png"));
        }
      } catch {
        // Keep original transparent PNG if canvas fails
      }
    };
    img.src = encodeURI(src);

    return () => {
      cancelled = true;
    };
  }, [src]);

  return trimmedSrc;
}

function DenimShirtHanger({ isHighlighted }) {
  return (
    <svg
      viewBox="0 0 140 62"
      className="w-28 sm:w-32 h-auto mx-auto block pointer-events-none select-none"
      fill="none"
      aria-hidden="true"
    >
      {/* Brushed Chrome Hook gripping the horizontal rod */}
      <path
        d="M70 2 C70 2, 77 2, 77 9 C77 14, 70 17, 70 23 L70 28"
        stroke={isHighlighted ? "#FFFFFF" : "#D1D5DB"}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="66.5" y="25.5" width="7" height="4.5" rx="1.5" fill="#9CA3AF" />
      {/* Contoured Matte Walnut / Charcoal Shoulder Hanger */}
      <path
        d="M70 29 L16 50 C10 52.5, 10 58, 16 59 L30 59 C38 59, 52 48, 70 48 C88 48, 102 59, 110 59 L124 59 C130 58, 130 52.5, 124 50 L70 29 Z"
        fill="#1E1E22"
        stroke="#4B5563"
        strokeWidth="1.2"
      />
      <path
        d="M70 30.5 L22 49.5"
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HangingShirtItem({
  item,
  isHovered,
  isSelected,
  onHover,
  onLeave,
  onSelect,
  prefersReducedMotion,
}) {
  const trimmedSrc = useTrimmedTransparentPng(item.src);

  return (
    <motion.div
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onSelect}
      style={{
        transformOrigin: "50% 0%",
        transformPerspective: 1000,
      }}
      animate={
        prefersReducedMotion
          ? isHovered
            ? { rotateY: 0 }
            : { rotateY: 75 }
          : isHovered
          ? {
              rotateY: 0,
              rotateZ: [0, 1.4, -0.9, 0],
              y: 4,
              scale: 1.08,
              zIndex: 45,
            }
          : {
              rotateY: 75,
              rotateZ: 0,
              y: 0,
              scale: 1,
              zIndex: isSelected ? 20 : 10,
            }
      }
      transition={{
        duration: isHovered ? 0.42 : 0.35,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative shrink-0 w-40 sm:w-48 flex flex-col items-center cursor-pointer"
    >
      {/* Hanger connected directly to top metal rail */}
      <DenimShirtHanger isHighlighted={isHovered || isSelected} />

      {/* Transparent Denim Shirt suspended naturally on hanger */}
      <div className="relative w-40 sm:w-48 -mt-5">
        <img
          src={trimmedSrc}
          alt={item.title}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="w-full h-56 sm:h-68 object-contain object-top drop-shadow-[0_22px_24px_rgba(0,0,0,0.52)] select-none"
        />
      </div>
    </motion.div>
  );
}

export default function HangingWardrobeSection() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const railScrollRef = useRef(null);

  const [activeTab, setActiveTab] = useState("shirts");
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(RACK_DENIM_SHIRTS[0].id);
  const [backendRackItems, setBackendRackItems] = useState([]);

  const dragState = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const reduxProductsState = useSelector(
    (state) => state.products?.products ?? EMPTY_OBJECT
  );

  useEffect(() => {
    dispatch(fetchProducts({}));
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/rack-products")
      .then((res) => {
        if (!cancelled && Array.isArray(res?.data?.items)) {
          setBackendRackItems(res.data.items);
        }
      })
      .catch(() => {
        // Keep built-in rack assets if API fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const currentTabConfig =
    RACK_TABS.find((t) => t.id === activeTab) || RACK_TABS[0];

  const handleTabChange = (tabId) => {
    if (tabId === activeTab) return;
    setActiveTab(tabId);
    setHoveredId(null);
    if (tabId === "shirts") {
      setSelectedId(RACK_DENIM_SHIRTS[0].id);
    } else if (tabId === "tshirts") {
      setSelectedId(RACK_TSHIRTS[0].id);
    } else {
      setSelectedId(null);
    }
    if (railScrollRef.current) {
      railScrollRef.current.scrollLeft = 0;
    }
  };

  // Prefer dynamic rack products from backend; fall back to built-in assets if none added yet
  const rackItems = useMemo(() => {
    const remoteForTab = backendRackItems.filter(
      (item) => String(item.rackCategory || "").toLowerCase() === activeTab
    );

    if (remoteForTab.length > 0) {
      return remoteForTab.map((item) => {
        const linked =
          item.productId && typeof item.productId === "object"
            ? item.productId
            : null;
        return {
          id: String(item._id),
          label: item.title,
          title: item.title || linked?.name || "Wearaah Essential",
          src: resolveImageUrl(item.rackImage, "/images/1.jpg"),
          price: Number(item.price || linked?.startingPrice || 0),
          originalPrice: Number(
            item.originalPrice || linked?.mrp || item.price || 0
          ),
          productId: linked?._id
            ? String(linked._id)
            : typeof item.productId === "string"
            ? item.productId
            : null,
        };
      });
    }

    if (activeTab === "jeans") return [];

    const assets = activeTab === "tshirts" ? RACK_TSHIRTS : RACK_DENIM_SHIRTS;
    const raw = getAllReduxProducts(reduxProductsState);
    const liveMatches = raw
      .map(normalizeBackendProduct)
      .filter((p) => {
        if (!p) return false;
        const text = `${p.category || ""} ${p.categoryLabel || ""} ${p.name || ""}`.toLowerCase();
        if (activeTab === "tshirts") {
          return /\bt-?shirt\b/.test(text) || String(p.category || "").toLowerCase() === "tshirts";
        }
        return /\bshirt\b/.test(text) && !/\bt-?shirt\b/.test(text);
      });

    return assets.map((asset, index) => {
      const matched =
        liveMatches.find((p) =>
          asset.keywords.some((kw) => String(p.name || "").toLowerCase().includes(kw))
        ) ||
        liveMatches[index % Math.max(1, liveMatches.length)] ||
        null;

      return {
        ...asset,
        title: matched?.name || asset.label,
        price: Number(matched?.price || matched?.startingPrice || 0),
        originalPrice: Number(matched?.originalPrice || matched?.mrp || 0),
        productId: matched ? String(matched.id || matched._id) : null,
      };
    });
  }, [activeTab, backendRackItems, reduxProductsState]);

  const activeItem =
    rackItems.find((i) => i.id === (hoveredId || selectedId)) ||
    rackItems[0] ||
    null;

  const handleMouseDown = (e) => {
    const el = railScrollRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    const el = railScrollRef.current;
    if (!el || !dragState.current.isDown) return;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.25;
    if (Math.abs(walk) > 6) dragState.current.moved = true;
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    dragState.current.isDown = false;
  };

  const handleWheel = (e) => {
    const el = railScrollRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
    }
  };

  const scrollRailBy = (direction) => {
    const el = railScrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * 300,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="hanging-wardrobe"
      className="py-8 sm:py-10 bg-[#F7F6F2] border-b border-[#EAEAEA] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ─── HEADER ROW ─── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5 pb-3 border-b border-[#E2DFD7]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
              Boutique Wardrobe
            </span>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-medium uppercase tracking-[0.1em] text-[#102A55]">
              The Wardrobe Rack
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#475569]">
              Scroll, drag, or swipe across our signature hanging collection.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 sm:gap-5">
            <div
              role="tablist"
              aria-label="Wardrobe rack categories"
              className="inline-flex items-center gap-2"
            >
              {RACK_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.id)}
                    className={`px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.14em] border transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-[#102A55] text-white border-[#102A55] shadow-sm"
                        : "bg-white text-[#102A55] border-[#D6D3CB] hover:border-[#102A55]/60"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <Link
              to={currentTabConfig.exploreTo}
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.15em] text-[#102A55] hover:text-[#0A1D3D] pb-0.5 border-b border-[#102A55]/40 hover:border-[#102A55] transition-colors"
            >
              <span>{currentTabConfig.exploreLabel}</span>
              <FiArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* ─── BOUTIQUE CHARCOAL A-FRAME RACK STAGE ─── */}
        <div className="relative rounded-3xl bg-gradient-to-b from-[#3E3E42] via-[#343438] to-[#232326] pt-10 pb-10 px-4 sm:px-10 shadow-xl overflow-hidden">
          {/* Studio Floor Horizon Gradient */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
          {/* Overhead Warm Gallery Spotlight */}
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[560px] h-40 bg-white/10 blur-3xl rounded-full" />

          {/* Left / Right Rack Scroll Arrows */}
          {rackItems.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => scrollRailBy(-1)}
                aria-label="Scroll rack left"
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#102A55] shadow-md items-center justify-center transition-colors cursor-pointer"
              >
                <FiChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollRailBy(1)}
                aria-label="Scroll rack right"
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#102A55] shadow-md items-center justify-center transition-colors cursor-pointer"
              >
                <FiChevronRight size={18} />
              </button>
            </>
          )}

          {/* Physical A-Frame Metal Rack */}
          <div className="relative mx-auto max-w-6xl">
            {/* Top Horizontal Brushed-Metal Rod */}
            <div className="relative z-20 mx-3 sm:mx-6 h-2.5 rounded-full bg-gradient-to-b from-[#9CA3AF] via-[#27272A] to-[#09090B] shadow-[0_3px_10px_rgba(0,0,0,0.5)]" />

            {/* Left & Right Vertical Frame Poles + A-Frame Legs + Bottom Bar */}
            <div className="pointer-events-none absolute top-1 left-3 sm:left-6 bottom-0 w-2 bg-gradient-to-r from-[#3F3F46] via-[#18181B] to-[#09090B] z-10" />
            <div className="pointer-events-none absolute top-1 right-3 sm:right-6 bottom-0 w-2 bg-gradient-to-r from-[#3F3F46] via-[#18181B] to-[#09090B] z-10" />
            <div className="pointer-events-none absolute -bottom-1 left-0 sm:left-3 w-8 sm:w-10 h-14 border-l-[6px] border-r-[6px] border-b-[6px] border-[#18181B] rounded-b-lg opacity-90" />
            <div className="pointer-events-none absolute -bottom-1 right-0 sm:right-3 w-8 sm:w-10 h-14 border-l-[6px] border-r-[6px] border-b-[6px] border-[#18181B] rounded-b-lg opacity-90" />
            <div className="pointer-events-none absolute bottom-3 left-5 sm:left-8 right-5 sm:right-8 h-1.5 rounded-full bg-gradient-to-b from-[#3F3F46] to-[#09090B] shadow-md" />

            {/* Horizontally Scrollable Side-Profile Hanging Garments */}
            {rackItems.length > 0 ? (
              <div
                ref={railScrollRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
                onWheel={handleWheel}
                className="relative z-20 -mt-[6px] flex items-start justify-start sm:justify-center -space-x-20 sm:-space-x-24 overflow-x-auto no-scrollbar px-12 sm:px-20 pb-12 cursor-grab active:cursor-grabbing select-none"
              >
                {rackItems.map((item) => {
                  const isHovered = hoveredId === item.id;
                  const isSelected = selectedId === item.id;

                  return (
                    <HangingShirtItem
                      key={item.id}
                      item={item}
                      isHovered={isHovered}
                      isSelected={isSelected}
                      prefersReducedMotion={prefersReducedMotion}
                      onHover={() => {
                        setHoveredId(item.id);
                        setSelectedId(item.id);
                      }}
                      onLeave={() => setHoveredId(null)}
                      onSelect={() => {
                        if (dragState.current.moved) return;
                        setSelectedId(item.id);
                        navigate(
                          item.productId
                            ? `/product/${item.productId}`
                            : currentTabConfig.exploreTo
                        );
                      }}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="relative z-20 flex flex-col items-center justify-center text-center py-24 sm:py-28 px-6">
                <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-white/75 font-medium">
                  {currentTabConfig.label} Rack Coming Soon
                </p>
                <p className="mt-2 text-xs text-white/50 max-w-md">
                  Curated {currentTabConfig.label.toLowerCase()} pieces are being prepared for the boutique rack.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ─── SELECTED GARMENT INFO BAR ─── */}
        {activeItem && (
          <div className="mt-5 rounded-2xl bg-white border border-[#EAEAEA] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-16 rounded-lg bg-[#F7F6F2] p-1 shrink-0 flex items-center justify-center overflow-hidden">
                <img
                  src={encodeURI(activeItem.src)}
                  alt={activeItem.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#475569]">
                  {currentTabConfig.itemCaption}
                </span>
                <h3 className="text-sm sm:text-base font-semibold text-[#102A55] truncate">
                  {activeItem.title}
                </h3>
                {activeItem.price > 0 && (
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-sm font-bold text-[#D62828]">
                      ₹{CURRENCY_FORMATTER.format(activeItem.price)}
                    </span>
                    {activeItem.originalPrice > activeItem.price && (
                      <span className="text-xs text-neutral-400 line-through">
                        ₹{CURRENCY_FORMATTER.format(activeItem.originalPrice)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <Link
              to={
                activeItem.productId
                  ? `/product/${activeItem.productId}`
                  : currentTabConfig.exploreTo
              }
              className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-bold uppercase tracking-[0.14em] transition-all duration-250 hover:-translate-y-0.5"
            >
              <span>Explore Product</span>
              <FiArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
