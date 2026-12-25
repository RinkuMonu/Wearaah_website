import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  FiHeart,
  FiShoppingBag,
  FiSliders,
  FiX,
  FiChevronDown,
  FiCheck,
  FiRotateCcw,
  FiTrendingUp,
  FiGrid,
  FiList,
} from "react-icons/fi";
import ProductCard from "../components/common/ProductCard";
import {
  resolveImageUrl,
  handleImageFallback,
  DEFAULT_PLACEHOLDER_LOGO,
  isPlaceholderLogo,
} from "../utils/resolveImage";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  addToWishlist,
  removeFromWishlist,
  selectWishlistItems,
} from "../features/Wishlist/wishlistSlice";
import { fetchProducts } from "../features/Productlist/ProductSlice";
import { useAuth } from "../components/service/AuthContext";
import { addProductToCart } from "../utils/cartActions";
import { getAllReduxProducts, normalizeBackendProduct } from "../utils/normalizeProduct";
import CategorySubNav, { matchesSubcategory } from "../components/common/CategorySubNav";
import CategoryBannerVideo from "../components/common/CategoryBannerVideo";
import { normalizeCategory, isCategoryMatch } from "./MensPage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export const NEW_ARRIVALS_CATEGORIES = [
  { id: "all", label: "All New Arrivals" },
  { id: "t-shirts", label: "New In T-Shirts" },
  { id: "shirts", label: "New In Shirts" },
  { id: "jeans", label: "New In Jeans" },
  { id: "trousers", label: "New In Trousers" },
  { id: "joggers", label: "New In Track Pants & Joggers" },
  { id: "hoodies-sweatshirts", label: "New In Hoodies & Sweatshirts" },
  { id: "jackets", label: "New In Jackets" },
  { id: "sweaters", label: "New In Sweaters" },
  { id: "shorts", label: "New In Shorts" },
  { id: "cargo", label: "New In Cargo" },
];

export const CATEGORIES = NEW_ARRIVALS_CATEGORIES;

const SIZES = ["S", "M", "L", "XL", "XXL", "30", "32", "34", "36"];

const COLORS = [
  { name: "Black", hex: "#1A1A1A" },
  { name: "Grey", hex: "#7E8287" },
  { name: "Blue", hex: "#2A4B7C" },
  { name: "Brown", hex: "#5C3A21" },
  { name: "White", hex: "#F5F5F5" },
  { name: "Beige", hex: "#D8C7B5" },
  { name: "Olive", hex: "#556B2F" },
  { name: "Navy", hex: "#1B2838" },
];

const PRICE_RANGES = [
  { id: "all", label: "All Prices" },
  { id: "under-999", label: "Under ₹999", min: 0, max: 999 },
  { id: "1000-1999", label: "₹1,000 - ₹1,999", min: 1000, max: 1999 },
  { id: "2000-2999", label: "₹2,000 - ₹2,999", min: 2000, max: 2999 },
  { id: "3000-above", label: "₹3,000 & Above", min: 3000, max: Infinity },
];

export default function NewArrivalsPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Fetch Redux backend products if available
  useEffect(() => {
    dispatch(fetchProducts({ isNewArrival: true }));
  }, [dispatch]);

  const newArrivalKey = JSON.stringify({ isNewArrival: true });
  const reduxProductsState = useSelector((state) => state.products?.products || {});
  const liveNewArrivals = useSelector((state) => state.products?.products?.[newArrivalKey]);
  const isLoading = useSelector((state) => state.products?.status?.[newArrivalKey] === "loading");
  const reduxCartItems = useSelector((state) => state.cart?.cartItems || []);
  const wishlistItems = useSelector(selectWishlistItems) || [];

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState(() => {
    const fromParam = categorySlug || searchParams.get("category");
    return fromParam ? normalizeCategory(fromParam) : "all";
  });
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState("all");
  const [availabilityOnlyInStock, setAvailabilityOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");

  // Quick Cart Animation State per product
  const [addedAnimationId, setAddedAnimationId] = useState(null);

  // Active color swatch selected on card
  const [productColorSelection, setProductColorSelection] = useState({});

  // Sync category param from URL or route param
  useEffect(() => {
    const rawCat = categorySlug || searchParams.get("category");
    if (rawCat) {
      setSelectedCategory(normalizeCategory(rawCat));
    } else {
      setSelectedCategory("all");
    }
    setSelectedSubcategory("all");
  }, [categorySlug, searchParams]);

  // Extract ONLY verified New Arrivals from live backend products
  const verifiedNewArrivals = useMemo(() => {
    const forbidden = ["innerwear", "footwear", "sleepwear", "shoes", "shoe", "boxer", "trunk", "brief", "sandal", "slipper"];
    const map = new Map();

    if (Array.isArray(liveNewArrivals)) {
      liveNewArrivals.forEach((raw) => {
        const normalized = normalizeBackendProduct(raw);
        if (normalized && !map.has(normalized.id)) {
          map.set(normalized.id, normalized);
        }
      });
    }

    getAllReduxProducts(reduxProductsState).forEach((p) => {
      if (p.isNewArrival && !map.has(p.id)) {
        map.set(p.id, p);
      }
    });

    return [...map.values()].filter((p) => {
      const text = `${p.name || ""} ${p.category || ""} ${p.subCategory || ""}`.toLowerCase();
      return !forbidden.some((f) => text.includes(f));
    });
  }, [liveNewArrivals, reduxProductsState]);

  const categoryBaseProducts = useMemo(() => {
    if (selectedCategory === "all") return verifiedNewArrivals;
    return verifiedNewArrivals.filter((p) => isCategoryMatch(p, selectedCategory));
  }, [verifiedNewArrivals, selectedCategory]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...categoryBaseProducts];

    // 1b. Horizontal Style/Subcategory Bar Filter
    if (selectedSubcategory !== "all") {
      result = result.filter((p) =>
        matchesSubcategory(p, selectedCategory, selectedSubcategory)
      );
    }

    // 2. Size Filter
    if (selectedSizes.length > 0) {
      result = result.filter(
        (p) => p.sizes && p.sizes.some((s) => selectedSizes.includes(s))
      );
    }

    // 3. Color Filter
    if (selectedColors.length > 0) {
      result = result.filter(
        (p) => p.colors && p.colors.some((c) => selectedColors.includes(c))
      );
    }

    // 4. Price Range Filter
    if (selectedPriceRange !== "all") {
      const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
      if (range) {
        result = result.filter((p) => p.price >= range.min && p.price <= range.max);
      }
    }

    // 5. Availability Filter
    if (availabilityOnlyInStock) {
      result = result.filter((p) => !p.isSoldOut);
    }

    // 6. Sorting
    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "newest") {
      result.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    }

    return result;
  }, [
    categoryBaseProducts,
    selectedCategory,
    selectedSubcategory,
    selectedSizes,
    selectedColors,
    selectedPriceRange,
    availabilityOnlyInStock,
    sortBy,
  ]);

  const isItemWishlisted = (productId) => {
    return wishlistItems.some(
      (item) => (item.product?._id || item.productId || item._id || item.id) === productId
    );
  };

  const handleToggleWishlist = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.info("Please sign in to save items to your wishlist");
      return;
    }

    const pid = product.id || product._id;
    const wishlisted = isItemWishlisted(pid);

    try {
      if (wishlisted) {
        await dispatch(removeFromWishlist({ variantId: pid, productId: pid })).unwrap();
        toast.success("Removed from wishlist");
      } else {
        await dispatch(addToWishlist({ variantId: pid, productId: pid })).unwrap();
        toast.success("Added to your wishlist");
      }
    } catch {
      toast.info(wishlisted ? "Item removed from wishlist" : "Saved to wishlist");
    }
  };

  // Quick Add to Bag
  const handleQuickAdd = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    const pid = product.id || product._id;
    const chosenColor = productColorSelection[pid] || product.colors?.[0] || "Standard";
    const chosenSize = product.sizes?.[0] || "M";

    try {
      await addProductToCart({
        product,
        quantity: 1,
        size: chosenSize,
        color: chosenColor,
        price: product.price,
        mrp: product.originalPrice,
        name: product.name,
        image: product.front,
        stock: product.stock ?? null,
        user,
        dispatch,
        reduxCartItems,
      });

      setAddedAnimationId(pid);
      toast.success(`Added ${product.name.slice(0, 24)}... to bag`);
      setTimeout(() => setAddedAnimationId(null), 1800);
    } catch (err) {
      toast.error(err?.message || "Failed to add item to bag");
    }
  };

  // Toggle Filters
  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleColor = (color) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory("all");
    setSelectedSubcategory("all");
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedPriceRange("all");
    setAvailabilityOnlyInStock(false);
    setSortBy("newest");
    setSearchParams({});
  };

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length +
    (selectedPriceRange !== "all" ? 1 : 0) +
    (availabilityOnlyInStock ? 1 : 0);

  const currentCategoryObj = NEW_ARRIVALS_CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="w-full min-h-screen bg-[#F7F6F2] font-sans text-[#102A55]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 sm:py-6">
        
        {/* ─── 1. BREADCRUMBS (Home / New Arrivals or Home / New Arrivals / [Category]) ─── */}
        <nav aria-label="Breadcrumb" className="flex items-center text-xs text-[#475569] mb-2">
          <Link to="/" className="hover:text-[#102A55] transition-colors">
            Home
          </Link>
          <span className="mx-2 text-neutral-300">/</span>
          {selectedCategory !== "all" ? (
            <>
              <Link to="/new-arrivals" className="hover:text-[#102A55] transition-colors">
                New Arrivals
              </Link>
              <span className="mx-2 text-neutral-300">/</span>
              <span className="text-[#102A55] font-semibold">
                {currentCategoryObj?.label || selectedCategory}
              </span>
            </>
          ) : (
            <span className="text-[#102A55] font-medium">New Arrivals</span>
          )}
        </nav>

        {/* ─── 2. PAGE HEADING ─── */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#102A55]">
            {selectedCategory === "all"
              ? "New Arrivals"
              : currentCategoryObj?.label || "New Arrivals"}
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#102A55] text-white">
            <FiTrendingUp size={11} /> New In
          </span>
        </div>

        <CategoryBannerVideo category={selectedCategory} />

        <CategorySubNav
          selectedCategory={selectedCategory}
          products={categoryBaseProducts}
          selectedSubcategory={selectedSubcategory}
          onSelectSubcategory={setSelectedSubcategory}
        />

        {/* ─── 3. CONTROLS BAR: Filters, Sort By, & Item Count ─── */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-[#EAEAEA] mb-6">
          {/* Left: Filters Button & Sort By */}
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(true)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#102A55] hover:text-[#102A55] py-1 px-1 cursor-pointer transition-colors group"
            >
              <FiSliders
                size={16}
                className="text-[#102A55] group-hover:text-[#102A55] transition-transform group-hover:rotate-90 duration-200"
              />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-[#102A55] text-white rounded-full text-[11px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Divider */}
            <div className="h-4 w-[1px] bg-[#EAEAEA]" />

            {/* Sort By Dropdown */}
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[#475569]">
              <span className="text-[#475569] font-normal">Sort by:</span>
              <div className="relative inline-block">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-transparent pr-5 text-xs sm:text-sm font-semibold text-white cursor-pointer focus:outline-none"
                >
                  <option value="newest" className="text-neutral-900 bg-white">Newest First</option>
                  <option value="price-low" className="text-neutral-900 bg-white">Price: Low to High</option>
                  <option value="price-high" className="text-neutral-900 bg-white">Price: High to Low</option>
                </select>
                <FiChevronDown
                  size={14}
                  className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-white/80"
                />
              </div>
            </div>
          </div>

          {/* Right: View Toggle & Total Items Count */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-1 border border-[#EAEAEA] p-0.5 rounded-xs bg-white">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                title="Grid View"
                className={`p-1.5 rounded-xs transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-[#102A55]"
                    : "text-white/80 hover:text-white"
                }`}
              >
                <FiGrid size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                title="List View"
                className={`p-1.5 rounded-xs transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white text-[#102A55]"
                    : "text-white/80 hover:text-white"
                }`}
              >
                <FiList size={14} />
              </button>
            </div>
            <div className="text-xs sm:text-sm font-medium text-[#475569]">
              {filteredProducts.length.toLocaleString()} Items
            </div>
          </div>
        </div>

        {/* ─── 4. ACTIVE FILTERS PILLS ─── */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6 text-xs">
            <span className="text-neutral-500 font-medium">Applied:</span>
            {selectedCategory !== "all" && (
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  searchParams.delete("category");
                  setSearchParams(searchParams);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
              >
                <span>Category: {currentCategoryObj?.label || selectedCategory}</span>
                <FiX size={12} />
              </button>
            )}
            {selectedSizes.map((sz) => (
              <button
                key={sz}
                onClick={() => toggleSize(sz)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
              >
                <span>Size: {sz}</span>
                <FiX size={12} />
              </button>
            ))}
            {selectedColors.map((col) => (
              <button
                key={col}
                onClick={() => toggleColor(col)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
              >
                <span>Color: {col}</span>
                <FiX size={12} />
              </button>
            ))}
            {selectedPriceRange !== "all" && (
              <button
                onClick={() => setSelectedPriceRange("all")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
              >
                <span>{PRICE_RANGES.find((r) => r.id === selectedPriceRange)?.label}</span>
                <FiX size={12} />
              </button>
            )}
            {availabilityOnlyInStock && (
              <button
                onClick={() => setAvailabilityOnlyInStock(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
              >
                <span>In Stock Only</span>
                <FiX size={12} />
              </button>
            )}
            <button
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 text-xs text-[#102A55] hover:underline font-semibold ml-2"
            >
              <FiRotateCcw size={12} /> Clear All
            </button>
          </div>
        )}

        {/* ─── 5. PRODUCT GRID OR COMPACT LIST VIEW ─── */}
        {isLoading && filteredProducts.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-10">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="animate-pulse flex flex-col">
                <div className="w-full aspect-[3/4] bg-neutral-200 mb-3" />
                <div className="h-3.5 bg-neutral-200 w-3/4 mb-2" />
                <div className="h-3.5 bg-neutral-200 w-1/3" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-10"
                : "grid grid-cols-1 gap-4"
            }
          >
            {filteredProducts.map((product) => {
              const pid = product.id || product._id;
              const isWishlisted = isItemWishlisted(pid);
              const isAdded = addedAnimationId === pid;

              if (viewMode === "list") {
                return (
                  <ProductCard
                    key={pid}
                    product={product}
                    viewMode="list"
                    detailUrl={`/product/${pid}?from=new-arrivals`}
                    badgeText="NEW"
                    badgeClassName="bg-[#102A55] text-white"
                    isWishlistedOverride={isWishlisted}
                    isAddedOverride={isAdded}
                    onToggleWishlistOverride={handleToggleWishlist}
                    onQuickAddOverride={handleQuickAdd}
                  />
                );
              }

              return (
                <div key={pid} className="group relative flex flex-col bg-white rounded-xl overflow-hidden shadow-sm p-2.5 sm:p-3">
                  {/* Image Container with 3:4 Aspect Ratio */}
                  <div className="relative w-full aspect-[3/4] bg-neutral-100 overflow-hidden">
                    <Link to={`/product/${pid}?from=new-arrivals`} className="block w-full h-full">
                      <img
                        src={resolveImageUrl(product.front, DEFAULT_PLACEHOLDER_LOGO)}
                        alt={product.name}
                        className={
                          isPlaceholderLogo(resolveImageUrl(product.front, DEFAULT_PLACEHOLDER_LOGO))
                            ? "w-full h-full object-contain p-[22%] opacity-30 bg-neutral-100"
                            : `w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                                product.back ? "group-hover:opacity-0" : ""
                              }`
                        }
                        loading="lazy"
                        onError={(e) => handleImageFallback(e, DEFAULT_PLACEHOLDER_LOGO)}
                      />
                      {product.back && !isPlaceholderLogo(resolveImageUrl(product.back, DEFAULT_PLACEHOLDER_LOGO)) && (
                        <img
                          src={resolveImageUrl(product.back, DEFAULT_PLACEHOLDER_LOGO)}
                          alt={`${product.name} alternate view`}
                          className="w-full h-full object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 group-hover:scale-105"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </Link>

                    {/* New In Badge */}
                    <div className="absolute top-2.5 left-2.5 z-10">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[#102A55] text-white shadow-xs">
                        NEW
                      </span>
                    </div>

                    {/* Wishlist Heart Icon (Top Right) */}
                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(e, product)}
                      className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs transition-transform hover:scale-110 cursor-pointer"
                      aria-label="Save to wishlist"
                    >
                      <FiHeart
                        size={15}
                        className={
                          isWishlisted
                            ? "fill-red-600 text-red-600"
                            : "text-neutral-700 hover:text-black"
                        }
                      />
                    </button>

                    {/* Quick Add Shopping Bag Icon (Bottom Right) */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product)}
                      className={`absolute bottom-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-300 cursor-pointer ${
                        isAdded
                          ? "bg-green-600 text-white scale-110"
                          : "bg-white/95 text-neutral-800 hover:bg-black hover:text-white hover:scale-110"
                      }`}
                      aria-label="Quick add to bag"
                      title="Quick Add to Bag"
                    >
                      {isAdded ? <FiCheck size={14} /> : <FiShoppingBag size={14} />}
                    </button>
                  </div>

                  {/* Product Details Section */}
                  <div className="pt-2.5 sm:pt-3 pb-1 flex flex-col flex-1">
                    {/* Product Name */}
                    <Link
                      to={`/product/${pid}?from=new-arrivals`}
                      className="text-xs sm:text-[13px] font-normal text-neutral-800 hover:text-black line-clamp-1 mb-1 transition-colors"
                      title={product.name}
                    >
                      {product.name}
                    </Link>

                    {/* Pricing Row: Selling Price, MRP, Discount */}
                    <div className="flex items-baseline gap-2 mt-auto">
                      <span className="text-xs sm:text-sm font-bold text-neutral-900">
                        ₹{CURRENCY_FORMATTER.format(product.price)}
                      </span>
                      {product.originalPrice > product.price && (
                        <>
                          <span className="text-[11px] sm:text-xs text-neutral-400 line-through">
                            ₹{CURRENCY_FORMATTER.format(product.originalPrice)}
                          </span>
                          <span className="text-[11px] sm:text-xs font-semibold text-red-600">
                            ({product.discountPercent}% OFF)
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-20 text-center border border-dashed border-neutral-200 rounded-lg">
            <p className="text-base font-semibold text-neutral-800 mb-2">
              No new arrival products match your selected filters.
            </p>
            <p className="text-xs text-neutral-500 mb-6">
              Try adjusting or resetting your filters to explore recent additions.
            </p>
            <button
              onClick={resetAllFilters}
              className="px-6 py-2.5 bg-[#102A55] text-white text-xs uppercase tracking-wider font-semibold rounded-none hover:bg-neutral-800 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* ─── 6. SLIDE-OVER FILTERS DRAWER ─── */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 transition-opacity"
            onClick={() => setIsFilterDrawerOpen(false)}
          />

          <div className="fixed inset-y-0 left-0 max-w-full flex">
            <div className="w-[90vw] max-w-xs sm:max-w-sm bg-white shadow-2xl flex flex-col">
              {/* Drawer Header */}
              <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FiSliders size={18} className="text-neutral-900" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
                    Filters
                  </h2>
                </div>
                <div className="flex items-center gap-4">
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="text-xs text-neutral-500 hover:text-black underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsFilterDrawerOpen(false)}
                    className="p-1.5 text-neutral-500 hover:text-black transition-colors rounded-full hover:bg-neutral-100"
                    aria-label="Close filters"
                  >
                    <FiX size={20} />
                  </button>
                </div>
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-neutral-100">
                {/* 1. Category Filter */}
                <div className="pb-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Category
                  </h3>
                  <div className="flex flex-col gap-2">
                    {NEW_ARRIVALS_CATEGORIES.map((cat) => (
                      <label
                        key={cat.id}
                        className="flex items-center gap-2.5 text-xs text-neutral-700 hover:text-black cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="category"
                          checked={selectedCategory === cat.id}
                          onChange={() => {
                            setSelectedCategory(cat.id);
                            if (cat.id === "all") {
                              searchParams.delete("category");
                            } else {
                              searchParams.set("category", cat.id);
                            }
                            setSearchParams(searchParams);
                          }}
                          className="w-4 h-4 text-[#102A55] accent-[#102A55] cursor-pointer"
                        />
                        <span className={selectedCategory === cat.id ? "font-semibold text-black" : ""}>
                          {cat.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 2. Size Filter */}
                <div className="py-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Size
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {SIZES.map((sz) => {
                      const isSelected = selectedSizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          className={`py-2 text-xs font-semibold rounded-xs border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#102A55] text-white border-[#102A55]"
                              : "bg-white text-neutral-800 border-neutral-300 hover:border-black"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Color Filter */}
                <div className="py-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Color
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {COLORS.map((col) => {
                      const isSelected = selectedColors.includes(col.name);
                      return (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => toggleColor(col.name)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xs border text-xs font-medium transition-all text-left cursor-pointer ${
                            isSelected
                              ? "border-[#102A55] bg-neutral-50 font-bold"
                              : "border-neutral-200 hover:border-neutral-400"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                            style={{ backgroundColor: col.hex }}
                          />
                          <span className="truncate">{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Price Range */}
                <div className="py-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Price Range
                  </h3>
                  <div className="flex flex-col gap-2">
                    {PRICE_RANGES.map((range) => (
                      <label
                        key={range.id}
                        className="flex items-center gap-2.5 text-xs text-neutral-700 hover:text-black cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="priceRange"
                          checked={selectedPriceRange === range.id}
                          onChange={() => setSelectedPriceRange(range.id)}
                          className="w-4 h-4 text-[#102A55] accent-[#102A55] cursor-pointer"
                        />
                        <span>{range.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 5. Availability */}
                <div className="py-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Availability
                  </h3>
                  <label className="flex items-center gap-2.5 text-xs text-neutral-700 hover:text-black cursor-pointer">
                    <input
                      type="checkbox"
                      checked={availabilityOnlyInStock}
                      onChange={(e) => setAvailabilityOnlyInStock(e.target.checked)}
                      className="w-4 h-4 rounded-xs text-[#102A55] accent-[#102A55] cursor-pointer"
                    />
                    <span>In Stock Only</span>
                  </label>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50 flex gap-3">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider border border-neutral-300 text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#102A55] text-white hover:bg-neutral-900 transition-colors"
                >
                  View ({filteredProducts.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
