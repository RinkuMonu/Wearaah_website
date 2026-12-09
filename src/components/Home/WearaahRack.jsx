import React, { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiEye, FiX } from "react-icons/fi";
import { ALL_PRODUCTS, getProductByIdOrSlug } from "../../data/allProducts";
import { DEFAULT_PRODUCT_IMAGES } from "../../utils/resolveImage";

const RackScene3D = lazy(() => import("./RackScene3D"));

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

// Scalable boutique category registry: SHIRTS -> JEANS -> BLAZERS -> JACKETS -> HOODIES
// Only categories with active: true and verified transparent Wearaah assets are displayed.
const RACK_CATEGORY_CATALOG = [
  {
    id: "shirts",
    label: "SHIRTS",
    hangerType: "shoulder",
    active: true,
    items: [
      {
        id: "m-114",
        label: "Charcoal Grey Denim Shirt",
        rackImage: "/images/rack/Charcoal_grey_denim_shirt_mockup_9508b652_2K.png",
        overrideColors: ["Charcoal Grey"],
      },
      {
        id: "m-120",
        label: "Espresso Brown Denim Shirt",
        rackImage: "/images/rack/Espresso_brown_denim_shirt_mockup_1f2c447f_2K.png",
        overrideColors: ["Espresso Brown"],
      },
      {
        id: "m-113",
        label: "Classic Denim Shirt",
        rackImage: "/images/rack/Denim_shirt_product_mockup_6394b0ae_2K.png",
        overrideColors: ["Indigo Blue"],
      },
    ],
  },
  {
    id: "jeans",
    label: "JEANS",
    hangerType: "trouser",
    active: true,
    items: [
      {
        id: "m-109",
        label: "Indigo Denim Jeans",
        rackImage: "/images/rack/Indigo WEARAAH Denim Flat Lay (1).png",
        overrideColors: ["Indigo Blue"],
      },
      {
        id: "m-139",
        label: "Light Blue Distressed Jeans",
        rackImage: "/images/rack/Light Blue Distressed Jeans with WEARAAH Details (1).png",
        overrideColors: ["Light Blue"],
      },
      {
        id: "m-110",
        label: "WEARAAH Washed Denim Jeans",
        rackImage: "/images/rack/WEARAAH_Washed_Denim_Jeans.png",
        overrideColors: ["Washed Indigo"],
      },
    ],
  },
  { id: "blazers", label: "BLAZERS", hangerType: "shoulder", active: false, items: [] },
  { id: "jackets", label: "JACKETS", hangerType: "shoulder", active: false, items: [] },
  { id: "hoodies", label: "HOODIES", hangerType: "shoulder", active: false, items: [] },
];

const ACTIVE_RACK_CATEGORIES = RACK_CATEGORY_CATALOG.filter(
  (cat) => cat.active && Array.isArray(cat.items) && cat.items.length > 0
);

function checkWebGLSupport() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

class RackErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function WearaahRack() {
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const touchStartXRef = useRef(null);

  useEffect(() => {
    setWebglSupported(checkWebGLSupport());
  }, []);

  useEffect(() => {
    const currentCat =
      ACTIVE_RACK_CATEGORIES[activeCategoryIndex] || ACTIVE_RACK_CATEGORIES[0];
    if (!currentCat) return;
    const urls = currentCat.items.map((item) => item.rackImage);
    import("./RackScene3D")
      .then((mod) => mod.preloadRackAssets?.(urls))
      .catch(() => {});
  }, [activeCategoryIndex]);

  const activeCategory =
    ACTIVE_RACK_CATEGORIES[activeCategoryIndex] || ACTIVE_RACK_CATEGORIES[0];

  const rackItems = useMemo(() => {
    if (!activeCategory) return [];
    return activeCategory.items
      .map((cfg) => {
        const baseProduct =
          getProductByIdOrSlug(cfg.id, "", {}) ||
          ALL_PRODUCTS.find((p) => p.id === cfg.id);
        if (!baseProduct) return null;
        return {
          ...cfg,
          categoryLabel: activeCategory.label,
          hangerType: activeCategory.hangerType,
          product: {
            ...baseProduct,
            front: cfg.rackImage,
            colors: cfg.overrideColors || baseProduct.colors,
          },
        };
      })
      .filter(Boolean);
  }, [activeCategory]);

  if (!rackItems.length) return null;

  const activeItem = rackItems[selectedIndex] || rackItems[0];
  const activeProduct = activeItem.product;
  const activeImage = activeItem.rackImage || DEFAULT_PRODUCT_IMAGES[0];
  const hasDiscount = Number(activeProduct.originalPrice) > Number(activeProduct.price);

  const switchCategory = (nextIdx) => {
    setActiveCategoryIndex(nextIdx);
    setSelectedIndex(0);
    setHoveredIndex(null);
  };

  const handlePrevCategory = () => {
    const nextIdx =
      (activeCategoryIndex - 1 + ACTIVE_RACK_CATEGORIES.length) %
      ACTIVE_RACK_CATEGORIES.length;
    switchCategory(nextIdx);
  };

  const handleNextCategory = () => {
    const nextIdx = (activeCategoryIndex + 1) % ACTIVE_RACK_CATEGORIES.length;
    switchCategory(nextIdx);
  };

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length > 0) {
      touchStartXRef.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || !e.changedTouches?.length) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) {
        handleNextCategory();
      } else {
        handlePrevCategory();
      }
    }
  };

  const fallbackView = (
    <div className="flex h-full w-full items-center justify-center gap-3 overflow-x-auto px-4 py-6 no-scrollbar">
      {rackItems.map((item, idx) => {
        const isCurrent = selectedIndex === idx;
        return (
          <button
            key={item.product.id}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            className={`group shrink-0 w-36 sm:w-44 overflow-hidden rounded-xl border bg-white p-2 text-left transition-all cursor-pointer ${
              isCurrent
                ? "border-[#08266B] shadow-md -translate-y-1"
                : "border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#f5f0e6] p-2">
              <img
                src={item.rackImage}
                alt={item.label}
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[#08266B]">
              {item.label}
            </p>
            <p className="truncate text-xs font-medium text-neutral-900">
              {item.product.name}
            </p>
          </button>
        );
      })}
    </div>
  );

  return (
    <section
      id="wearaah-rack"
      className="py-12 sm:py-16 bg-white border-b border-neutral-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-8 pb-3 border-b border-neutral-200">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#08266B]">
              Interactive Boutique Showcase
            </span>
            <h2 className="mt-1 text-xl sm:text-2xl font-normal text-neutral-900 uppercase tracking-[0.14em]">
              THE WEARAAH RACK
            </h2>
            <p className="text-xs text-neutral-500 tracking-wider mt-1 uppercase">
              Pick Your Style. Make It Yours.
            </p>
          </div>
          <Link
            to="/mens"
            className="text-xs font-normal uppercase tracking-[0.15em] text-neutral-900 hover:text-[#ED1C24] pb-0.5 border-b border-neutral-900 hover:border-[#ED1C24] transition-all inline-flex items-center gap-1.5"
          >
            <span>Explore Full Rack</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        {/* 3-Garment Boutique Rack + Product Info Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Warm Ivory Boutique Showroom */}
          <div className="lg:col-span-8 flex flex-col">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative h-[340px] sm:h-[430px] lg:h-[480px] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-[#f5f0e6]"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(120, 108, 92, 0.14) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            >
              {/* Active Collection Label & Category Switcher */}
              <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5">
                {ACTIVE_RACK_CATEGORIES.map((cat, idx) => {
                  const isActiveCat = idx === activeCategoryIndex;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => switchCategory(idx)}
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-all cursor-pointer ${
                        isActiveCat
                          ? "bg-neutral-900 text-white shadow-sm"
                          : "bg-white/85 text-neutral-600 hover:bg-white hover:text-neutral-900 border border-neutral-200/80"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="pointer-events-none select-none absolute inset-x-0 bottom-2 text-center text-[54px] sm:text-[84px] font-black tracking-[0.18em] text-black/[0.04] leading-none">
                WEARAAH
              </div>

              {webglSupported ? (
                <RackErrorBoundary fallback={fallbackView}>
                  <Suspense
                    fallback={
                      <div className="flex h-full w-full items-center justify-center">
                        <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#08266B] border-t-transparent" />
                      </div>
                    }
                  >
                    <RackScene3D
                      items={rackItems}
                      hoveredIndex={hoveredIndex}
                      onHoverIndex={(idx) => {
                        setHoveredIndex(idx);
                        if (idx !== null) setSelectedIndex(idx);
                      }}
                      onSelectIndex={(idx) => {
                        setSelectedIndex(idx);
                        setHoveredIndex(idx);
                      }}
                    />
                  </Suspense>
                </RackErrorBoundary>
              ) : (
                fallbackView
              )}

              {/* Prev / Next Category Arrows (SHIRTS <-> JEANS) */}
              <button
                type="button"
                onClick={handlePrevCategory}
                aria-label="Previous category"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 hover:bg-black text-neutral-900 hover:text-white border border-neutral-200 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <FiChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={handleNextCategory}
                aria-label="Next category"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 hover:bg-black text-neutral-900 hover:text-white border border-neutral-200 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <FiChevronRight size={20} />
              </button>
            </div>

            {/* Swipeable Garment Selector Strip */}
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
              {rackItems.map((item, idx) => {
                const isCurrent = selectedIndex === idx;
                return (
                  <button
                    key={item.product.id}
                    type="button"
                    onClick={() => {
                      setSelectedIndex(idx);
                      setHoveredIndex(idx);
                    }}
                    className={`shrink-0 flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                      isCurrent
                        ? "border-[#08266B] bg-blue-50/70 text-[#08266B]"
                        : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                    }`}
                  >
                    <img
                      src={item.rackImage}
                      alt={item.label}
                      className="h-10 w-8 rounded object-contain bg-[#f5f0e6] p-0.5"
                    />
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider">
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-neutral-500">
                        ₹{CURRENCY_FORMATTER.format(Number(item.product.price))}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Synchronized Product Info Panel */}
          <aside className="lg:col-span-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 text-[10px] font-semibold uppercase tracking-wider text-white">
                    {activeCategory.label}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200/70 text-[10px] font-semibold uppercase tracking-wider text-[#08266B]">
                    {activeItem.label}
                  </span>
                </div>
                <span className="text-[11px] text-neutral-400">
                  {selectedIndex + 1} / {rackItems.length}
                </span>
              </div>

              <div className="aspect-[4/3] sm:aspect-[3/4] max-h-[240px] w-full overflow-hidden rounded-xl bg-[#f5f0e6] border border-neutral-200 p-3">
                <img
                  src={activeImage}
                  alt={activeProduct.name}
                  className="h-full w-full object-contain"
                />
              </div>

              <h3 className="mt-4 text-base sm:text-lg font-semibold text-neutral-900 leading-snug">
                {activeProduct.name}
              </h3>

              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="text-lg font-bold text-neutral-900">
                  ₹{CURRENCY_FORMATTER.format(Number(activeProduct.price))}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-neutral-400 line-through">
                    ₹{CURRENCY_FORMATTER.format(Number(activeProduct.originalPrice))}
                  </span>
                )}
              </div>

              {Array.isArray(activeProduct.colors) && activeProduct.colors.length > 0 && (
                <div className="mt-4">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                    Available Colours
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProduct.colors.map((color) => (
                      <span
                        key={color}
                        className="px-2.5 py-1 rounded-lg border border-neutral-200 bg-neutral-50 text-xs text-neutral-800"
                      >
                        {color}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(activeProduct.sizes) && activeProduct.sizes.length > 0 && (
                <div className="mt-3.5">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                    Available Sizes
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProduct.sizes.map((size) => (
                      <span
                        key={size}
                        className="px-2.5 py-1 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-800"
                      >
                        {size}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 pt-4 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setQuickViewOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:border-black hover:text-black transition-colors cursor-pointer"
              >
                <FiEye size={14} />
                <span>Quick View</span>
              </button>
              <Link
                to={`/product/${activeProduct.id}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#08266B] hover:bg-black px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
              >
                <span>View Product</span>
                <FiArrowRight size={13} />
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Quick View Modal */}
      {quickViewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view of ${activeProduct.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto"
          onClick={() => setQuickViewOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white border border-neutral-200 shadow-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[3/4] bg-[#f5f0e6] p-4">
              <img
                src={activeImage}
                alt={activeProduct.name}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[10px] font-semibold uppercase tracking-wider text-[#08266B]">
                    {activeItem.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuickViewOpen(false)}
                    aria-label="Close quick view"
                    className="p-1 text-neutral-500 hover:text-black cursor-pointer"
                  >
                    <FiX size={18} />
                  </button>
                </div>

                <h3 className="mt-3 text-lg font-semibold text-neutral-900">
                  {activeProduct.name}
                </h3>

                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-lg font-bold text-neutral-900">
                    ₹{CURRENCY_FORMATTER.format(Number(activeProduct.price))}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs text-neutral-400 line-through">
                      ₹{CURRENCY_FORMATTER.format(Number(activeProduct.originalPrice))}
                    </span>
                  )}
                </div>

                {activeProduct.description && (
                  <p className="mt-3 text-xs text-neutral-600 leading-relaxed">
                    {activeProduct.description}
                  </p>
                )}

                {activeProduct.material && (
                  <p className="mt-2 text-xs text-neutral-500">
                    <strong>Material:</strong> {activeProduct.material}
                  </p>
                )}

                {activeProduct.fit && (
                  <p className="mt-1 text-xs text-neutral-500">
                    <strong>Fit:</strong> {activeProduct.fit}
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center gap-3 pt-4 border-t border-neutral-100">
                <Link
                  to={`/product/${activeProduct.id}`}
                  onClick={() => setQuickViewOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#08266B] hover:bg-black px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                >
                  <span>View Product</span>
                  <FiArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
