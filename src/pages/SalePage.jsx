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
  FiTag,
  FiGrid,
  FiList,
} from "react-icons/fi";
import ProductCard from "../components/common/ProductCard";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  addToWishlist,
  removeFromWishlist,
  selectWishlistItems,
} from "../features/Wishlist/wishlistSlice";
import { fetchProducts } from "../features/Productlist/ProductSlice";
import { useAuth } from "../components/service/AuthContext";
import { getCartItems, setCartItems } from "../utils/cartStorage";
import { ALL_PRODUCTS } from "../data/allProducts";
import { MENS_PRODUCTS } from "../data/mensProducts";
import CategorySubNav, { matchesSubcategory } from "../components/common/CategorySubNav";
import { normalizeCategory, isCategoryMatch } from "./MensPage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export const SALE_CATEGORIES = [
  { id: "all", label: "View All Sale" },
  { id: "t-shirts", label: "Sale on T-Shirts" },
  { id: "shirts", label: "Sale on Shirts" },
  { id: "jeans", label: "Sale on Jeans" },
  { id: "trousers", label: "Sale on Trousers" },
  { id: "joggers", label: "Sale on Track Pants & Joggers" },
  { id: "hoodies-sweatshirts", label: "Sale on Hoodies & Sweatshirts" },
  { id: "jackets", label: "Sale on Jackets" },
];

export const CATEGORIES = SALE_CATEGORIES;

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

const DISCOUNT_RANGES = [
  { id: "all", label: "All Discounts", min: 1 },
  { id: "50-above", label: "Flat 50% Off & Above", min: 50 },
  { id: "40-above", label: "40% Off & Above", min: 40 },
  { id: "30-above", label: "30% Off & Above", min: 30 },
  { id: "20-above", label: "20% Off & Above", min: 20 },
];

export default function SalePage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Fetch backend products if available
  useEffect(() => {
    dispatch(fetchProducts({ discount: 20 }));
  }, [dispatch]);

  const reduxProductsState = useSelector((state) => state.products?.products || {});
  const wishlistItems = useSelector(selectWishlistItems) || [];

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState(() => {
    const raw = categorySlug || searchParams.get("category");
    return raw ? normalizeCategory(raw) : "all";
  });
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState(() => {
    const maxP = searchParams.get("maxPrice");
    if (maxP === "999") return "under-999";
    if (maxP === "1499" || maxP === "1999") return "1000-1999";
    if (maxP === "2999") return "2000-2999";
    return "all";
  });
  const [selectedDiscountRange, setSelectedDiscountRange] = useState(() => {
    const discParam = searchParams.get("discount");
    if (discParam === "50") return "50-above";
    if (discParam === "40") return "40-above";
    if (discParam === "30") return "30-above";
    if (discParam === "20") return "20-above";
    return "all";
  });
  const [availabilityOnlyInStock, setAvailabilityOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState("discount-high");
  const [viewMode, setViewMode] = useState("grid");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");

  // Quick Cart Animation State per product
  const [addedAnimationId, setAddedAnimationId] = useState(null);

  // Active color swatch selected on card
  const [productColorSelection, setProductColorSelection] = useState({});

  // Sync query params from URL
  useEffect(() => {
    const raw = categorySlug || searchParams.get("category");
    if (raw) {
      setSelectedCategory(normalizeCategory(raw));
    } else {
      setSelectedCategory("all");
    }
    setSelectedSubcategory("all");

    const disc = searchParams.get("discount");
    if (disc === "50") setSelectedDiscountRange("50-above");
    else if (disc === "40") setSelectedDiscountRange("40-above");
    else if (disc === "30") setSelectedDiscountRange("30-above");
    else if (disc === "20") setSelectedDiscountRange("20-above");

    const maxP = searchParams.get("maxPrice");
    if (maxP === "999") setSelectedPriceRange("under-999");
    else if (maxP === "1499" || maxP === "1999") setSelectedPriceRange("1000-1999");
    else if (maxP === "2999") setSelectedPriceRange("2000-2999");
  }, [categorySlug, searchParams]);

  // Automatically filter master catalog for ONLY products with an active discount
  const verifiedSaleProducts = useMemo(() => {
    const map = new Map();

    // 1. Scan master index
    ALL_PRODUCTS.forEach((p) => {
      const orig = Number(p.originalPrice || p.mrp || 0);
      const curr = Number(p.price || p.sellingPrice || 0);
      const discountPercent =
        orig > curr && curr > 0
          ? Math.round(((orig - curr) / orig) * 100)
          : Number(p.discountPercent || 0);

      // ONLY include products that have an active discount
      if (discountPercent > 0 && orig > curr) {
        const id = p.id || p._id;
        if (!map.has(id)) {
          map.set(id, {
            ...p,
            id,
            _id: id,
            originalPrice: orig,
            price: curr,
            discountPercent,
            collection: "Sale",
            collectionLink: "/sale",
          });
        }
      }
    });

    // 1b. Scan curated menswear catalog for discounted products
    MENS_PRODUCTS.forEach((p) => {
      const orig = Number(p.originalPrice || p.mrp || 0);
      const curr = Number(p.price || p.sellingPrice || 0);
      const discountPercent =
        orig > curr && curr > 0
          ? Math.round(((orig - curr) / orig) * 100)
          : Number(p.discountPercent || 0);

      if (discountPercent > 0 && orig > curr) {
        const id = p.id || p._id;
        if (!map.has(id)) {
          map.set(id, {
            ...p,
            id,
            _id: id,
            originalPrice: orig,
            price: curr,
            discountPercent,
            collection: "Sale",
            collectionLink: "/sale",
          });
        }
      }
    });

    // 2. Scan Redux backend products
    Object.values(reduxProductsState).forEach((val) => {
      if (Array.isArray(val)) {
        val.forEach((p) => {
          if (p) {
            const id = p._id || p.id;
            const orig = Number(p.mrp || p.originalPrice || 0);
            const curr = Number(p.price || p.sellingPrice || 0);
            const discountPercent =
              orig > curr && curr > 0
                ? Math.round(((orig - curr) / orig) * 100)
                : 0;

            if (discountPercent > 0 && !map.has(id)) {
              map.set(id, {
                id,
                _id: id,
                name: p.name || "Wearaah Men's Apparel",
                brand: p.brand?.name || p.brand || "Wearaah",
                price: curr,
                originalPrice: orig,
                discountPercent,
                front: p.front || p.image || (Array.isArray(p.productImage) ? p.productImage[0] : "/images/1.jpg"),
                back: p.back || (Array.isArray(p.productImage) && p.productImage[1] ? p.productImage[1] : null),
                category: (p.category || "clothing").toLowerCase(),
                categoryLabel: p.categoryLabel || "Clothing",
                collection: "Sale",
                collectionLink: "/sale",
                colors: p.colors || ["Black", "Grey"],
                sizes: p.sizes || ["M", "L", "XL"],
                isNewArrival: p.isNewArrival ?? false,
                isSoldOut: p.stock === 0,
              });
            }
          }
        });
      }
    });

    const forbidden = ["innerwear", "footwear", "sleepwear", "shoes", "shoe", "boxer", "trunk", "brief", "sandal", "slipper"];
    return Array.from(map.values()).filter((p) => {
      const text = `${p.name || ""} ${p.category || ""} ${p.subCategory || ""}`.toLowerCase();
      return !forbidden.some((f) => text.includes(f));
    });
  }, [reduxProductsState]);

  // Categories that have active discounted products (automatically hides empty categories)
  const availableCategories = useMemo(() => {
    return SALE_CATEGORIES.filter((cat) => {
      if (cat.id === "all") return true;
      return verifiedSaleProducts.some((p) => isCategoryMatch(p, cat.id));
    });
  }, [verifiedSaleProducts]);

  const categoryBaseProducts = useMemo(() => {
    if (selectedCategory === "all") return verifiedSaleProducts;
    return verifiedSaleProducts.filter((p) => isCategoryMatch(p, selectedCategory));
  }, [verifiedSaleProducts, selectedCategory]);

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
      result = result.filter((p) =>
        p.sizes && p.sizes.some((s) => selectedSizes.includes(s))
      );
    }

    // 3. Color Filter
    if (selectedColors.length > 0) {
      result = result.filter((p) =>
        p.colors && p.colors.some((c) => selectedColors.includes(c))
      );
    }

    // 4. Price Range Filter
    if (selectedPriceRange !== "all") {
      const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
      if (range) {
        result = result.filter(
          (p) => p.price >= range.min && p.price <= range.max
        );
      }
    }

    // 5. Discount Percentage Filter
    if (selectedDiscountRange !== "all") {
      const range = DISCOUNT_RANGES.find((r) => r.id === selectedDiscountRange);
      if (range) {
        result = result.filter((p) => p.discountPercent >= range.min);
      }
    }

    // 6. Availability Filter
    if (availabilityOnlyInStock) {
      result = result.filter((p) => !p.isSoldOut);
    }

    // 7. Sorting
    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount-high") {
      result.sort((a, b) => b.discountPercent - a.discountPercent);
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
    selectedDiscountRange,
    availabilityOnlyInStock,
    sortBy,
  ]);

  // Wishlist Handling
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
  const handleQuickAdd = (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    const existingCart = getCartItems();
    const pid = product.id || product._id;
    const chosenColor = productColorSelection[pid] || product.colors?.[0] || "Standard";
    const chosenSize = product.sizes?.[0] || "M";

    const idx = existingCart.findIndex(
      (item) =>
        (item.productId === pid || item.id === pid) &&
        item.size === chosenSize &&
        item.color === chosenColor
    );

    if (idx > -1) {
      existingCart[idx].quantity += 1;
    } else {
      existingCart.push({
        lineId: `${pid}-${chosenSize}-${chosenColor}-${Date.now()}`,
        productId: pid,
        id: pid,
        quantity: 1,
        size: chosenSize,
        color: chosenColor,
        price: product.price,
        mrp: product.originalPrice,
        name: product.name,
        image: product.front,
      });
    }

    setCartItems(existingCart);
    setAddedAnimationId(pid);
    toast.success(`Added ${product.name.slice(0, 24)}... to bag`);
    setTimeout(() => setAddedAnimationId(null), 1800);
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
    setSelectedDiscountRange("all");
    setAvailabilityOnlyInStock(false);
    setSortBy("discount-high");
    setSearchParams({});
  };

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length +
    (selectedPriceRange !== "all" ? 1 : 0) +
    (selectedDiscountRange !== "all" ? 1 : 0) +
    (availabilityOnlyInStock ? 1 : 0);

  return (
    <div className="w-full min-h-screen bg-white font-sans text-neutral-900">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 sm:py-6">
        
        {/* ─── 1. BREADCRUMBS: Home / Sale or Home / Sale / [Category] ─── */}
        <nav aria-label="Breadcrumb" className="flex items-center text-xs text-neutral-500 mb-2">
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <span className="mx-2 text-neutral-300">/</span>
          {selectedCategory !== "all" ? (
            <>
              <Link to="/sale" className="hover:text-black transition-colors">
                Sale
              </Link>
              <span className="mx-2 text-neutral-300">/</span>
              <span className="text-red-600 font-semibold">
                {SALE_CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory}
              </span>
            </>
          ) : (
            <span className="text-red-600 font-semibold">Sale</span>
          )}
        </nav>

        {/* ─── 2. PAGE HEADING WITH SALE BADGE ─── */}
        <div className="flex items-center gap-3 mb-5">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900">
            {selectedCategory === "all"
              ? "Sale"
              : SALE_CATEGORIES.find((c) => c.id === selectedCategory)?.label || "Sale"}
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wider uppercase bg-red-50 text-red-600 border border-red-200">
            <FiTag size={12} /> Up To 50% Off
          </span>
        </div>

        <CategorySubNav
          selectedCategory={selectedCategory}
          products={categoryBaseProducts}
          selectedSubcategory={selectedSubcategory}
          onSelectSubcategory={setSelectedSubcategory}
        />

        {/* ─── 3. CONTROLS BAR: Filters, Sort By, & Item Count ─── */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-neutral-200 mb-6">
          {/* Left: Filters Button & Sort By */}
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Filters Button */}
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(true)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-wider text-neutral-800 hover:text-black py-1 px-1 cursor-pointer transition-colors group"
            >
              <FiSliders size={16} className="text-neutral-700 group-hover:text-black transition-transform group-hover:rotate-90 duration-200" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-red-600 text-white rounded-full text-[11px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Divider */}
            <div className="h-4 w-[1px] bg-neutral-300" />

            {/* Sort By Dropdown */}
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-neutral-700">
              <span className="text-neutral-600 font-normal">Sort by:</span>
              <div className="relative inline-block">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-transparent pr-5 text-xs sm:text-sm font-semibold text-neutral-900 cursor-pointer focus:outline-none"
                >
                  <option value="discount-high">Discount: High to Low</option>
                  <option value="newest">Newest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
                <FiChevronDown
                  size={14}
                  className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500"
                />
              </div>
            </div>
          </div>

          {/* Right: View Toggle & Total Items Count */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-1 border border-neutral-200 p-0.5 rounded-xs bg-white">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                title="Grid View"
                className={`p-1.5 rounded-xs transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-black text-white"
                    : "text-neutral-600 hover:text-black"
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
                    ? "bg-black text-white"
                    : "text-neutral-600 hover:text-black"
                }`}
              >
                <FiList size={14} />
              </button>
            </div>
            <div className="text-xs sm:text-sm font-medium text-neutral-600">
              {filteredProducts.length.toLocaleString()} Sale Items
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
                <span>Category: {SALE_CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory}</span>
                <FiX size={12} />
              </button>
            )}
            {selectedDiscountRange !== "all" && (
              <button
                onClick={() => setSelectedDiscountRange("all")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-full transition-colors font-medium border border-red-200"
              >
                <span>{DISCOUNT_RANGES.find((r) => r.id === selectedDiscountRange)?.label}</span>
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
              className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline font-semibold ml-2"
            >
              <FiRotateCcw size={12} /> Clear All
            </button>
          </div>
        )}

        {/* ─── 5. PRODUCT GRID OR COMPACT LIST VIEW ─── */}
        {filteredProducts.length > 0 ? (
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
                    detailUrl={`/product/${pid}?from=sale`}
                    badgeText={product.discountPercent ? `${product.discountPercent}% OFF` : undefined}
                    badgeClassName="bg-red-600 text-white"
                    isWishlistedOverride={isWishlisted}
                    isAddedOverride={isAdded}
                    onToggleWishlistOverride={handleToggleWishlist}
                    onQuickAddOverride={handleQuickAdd}
                  />
                );
              }

              return (
                <div
                  key={pid}
                  className="group relative flex flex-col bg-white"
                >
                  {/* Image Container with 3:4 Aspect Ratio */}
                  <div className="relative w-full aspect-[3/4] bg-neutral-100 overflow-hidden">
                    <Link
                      to={`/product/${pid}?from=sale`}
                      className="block w-full h-full"
                    >
                      <img
                        src={product.front}
                        alt={product.name}
                        className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                          product.back ? "group-hover:opacity-0" : ""
                        }`}
                        onError={(e) => {
                          e.currentTarget.src = "/images/1.jpg";
                        }}
                      />
                      {product.back && (
                        <img
                          src={product.back}
                          alt={`${product.name} back view`}
                          className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = product.front;
                          }}
                        />
                      )}
                    </Link>

                    {/* Sale Badge: Top Left on Image */}
                    <div className="absolute top-2.5 left-2.5 z-10">
                      <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold tracking-wider uppercase shadow-xs">
                        {product.discountPercent}% OFF
                      </span>
                    </div>

                    {/* Circular Wishlist Button */}
                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(e, product)}
                      className="absolute top-2.5 sm:top-3 right-2.5 sm:right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white shadow-xs hover:shadow-md flex items-center justify-center transition-all duration-200 z-10 hover:scale-110 cursor-pointer"
                      aria-label="Wishlist item"
                    >
                      <FiHeart
                        size={15}
                        strokeWidth={1.7}
                        className={
                          isWishlisted
                            ? "text-[#ED1C24] fill-[#ED1C24]"
                            : "text-neutral-700 hover:text-black"
                        }
                      />
                    </button>

                    {/* Circular Quick Add Bag Button */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product)}
                      className="absolute bottom-2.5 sm:bottom-3 right-2.5 sm:right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white shadow-xs hover:shadow-md flex items-center justify-center transition-all duration-200 z-10 hover:scale-110 cursor-pointer"
                      aria-label="Add to bag"
                    >
                      {isAdded ? (
                        <FiCheck size={14} className="text-red-600 stroke-[2.5]" />
                      ) : (
                        <FiShoppingBag size={14} strokeWidth={1.7} className="text-neutral-800" />
                      )}
                    </button>

                    {/* Stock Status Badge */}
                    {product.isSoldOut && (
                      <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 bg-black/80 text-white text-[10px] font-semibold tracking-wider uppercase">
                        SOLD OUT
                      </span>
                    )}
                  </div>

                  {/* Product Details: Name and Price Row */}
                  <div className="pt-2.5 sm:pt-3 flex flex-col flex-1">
                    <Link
                      to={`/product/${pid}?from=sale`}
                      className="text-xs sm:text-[13px] font-normal text-neutral-800 hover:text-black line-clamp-2 leading-snug mb-1.5 transition-colors"
                      title={product.name}
                    >
                      {product.name}
                    </Link>

                    {/* Sale Pricing Row: Strikethrough Original, Discounted Price, Red % OFF */}
                    <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 text-xs sm:text-sm">
                      {product.originalPrice > product.price && (
                        <span className="text-neutral-400 line-through font-normal">
                          ₹{CURRENCY_FORMATTER.format(product.originalPrice)}
                        </span>
                      )}
                      <span className="font-bold text-neutral-900">
                        ₹{CURRENCY_FORMATTER.format(product.price)}
                      </span>
                      {product.discountPercent > 0 && (
                        <span className="font-semibold text-red-600">
                          ({product.discountPercent}% OFF)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4 text-neutral-400">
              <FiSliders size={28} />
            </div>
            <h3 className="text-lg font-bold text-neutral-900 mb-1">
              No sale products match your selected filters
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-sm mb-6">
              Try adjusting your category, discount percentage, size, or price range filters.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white text-xs uppercase tracking-wider font-semibold rounded-xs hover:bg-red-700 transition-colors"
            >
              <FiRotateCcw size={14} /> Reset All Filters
            </button>
          </div>
        )}

      </div>

      {/* ─── 6. SLIDEOVER FILTER DRAWER ─── */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity animate-fadeIn"
            onClick={() => setIsFilterDrawerOpen(false)}
          />

          {/* Drawer Container */}
          <div className="fixed inset-y-0 left-0 max-w-full flex">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
              
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
                <div className="flex items-center gap-2">
                  <FiSliders size={18} className="text-red-600" />
                  <h2 className="text-base font-bold uppercase tracking-wider text-neutral-900">
                    Sale Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                  </h2>
                </div>
                <div className="flex items-center gap-3">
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
                
                {/* 1. Discount Percentage Filter */}
                <div className="pb-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-1.5">
                    <FiTag size={13} className="text-red-600" /> Discount Percentage
                  </h3>
                  <div className="flex flex-col gap-2">
                    {DISCOUNT_RANGES.map((dr) => (
                      <label
                        key={dr.id}
                        className="flex items-center gap-2.5 text-xs text-neutral-700 hover:text-black cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="discount-range"
                          checked={selectedDiscountRange === dr.id}
                          onChange={() => setSelectedDiscountRange(dr.id)}
                          className="w-4 h-4 text-red-600 accent-red-600 cursor-pointer"
                        />
                        <span className={selectedDiscountRange === dr.id ? "font-semibold text-red-600" : ""}>
                          {dr.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 2. Category Filter */}
                <div className="py-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Category
                  </h3>
                  <div className="flex flex-col gap-2">
                    {availableCategories.map((cat) => (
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
                          className="w-4 h-4 text-red-600 accent-red-600 cursor-pointer"
                        />
                        <span className={selectedCategory === cat.id ? "font-semibold text-black" : ""}>
                          {cat.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 3. Size Filter */}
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
                              ? "bg-neutral-900 text-white border-neutral-900"
                              : "bg-white text-neutral-800 border-neutral-300 hover:border-black"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Color Filter */}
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
                              ? "border-red-600 bg-red-50 text-red-700 font-bold"
                              : "border-neutral-200 hover:border-neutral-400"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                            style={{ backgroundColor: col.hex }}
                          />
                          <span className="truncate">{col.name}</span>
                          {isSelected && <FiCheck size={12} className="ml-auto text-red-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Price Range Filter */}
                <div className="py-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Price Range
                  </h3>
                  <div className="flex flex-col gap-2">
                    {PRICE_RANGES.map((pr) => (
                      <label
                        key={pr.id}
                        className="flex items-center gap-2.5 text-xs text-neutral-700 hover:text-black cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="price-range"
                          checked={selectedPriceRange === pr.id}
                          onChange={() => setSelectedPriceRange(pr.id)}
                          className="w-4 h-4 text-red-600 accent-red-600 cursor-pointer"
                        />
                        <span className={selectedPriceRange === pr.id ? "font-semibold text-black" : ""}>
                          {pr.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 6. Availability Filter */}
                <div className="py-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Availability
                  </h3>
                  <label className="flex items-center gap-2.5 text-xs text-neutral-700 hover:text-black cursor-pointer">
                    <input
                      type="checkbox"
                      checked={availabilityOnlyInStock}
                      onChange={(e) => setAvailabilityOnlyInStock(e.target.checked)}
                      className="w-4 h-4 text-red-600 accent-red-600 cursor-pointer rounded-xs"
                    />
                    <span className={availabilityOnlyInStock ? "font-semibold text-black" : ""}>
                      In Stock Only
                    </span>
                  </label>
                </div>

              </div>

              {/* Drawer Footer Actions */}
              <div className="p-4 border-t border-neutral-200 bg-neutral-50 flex items-center gap-3">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="flex-1 py-3 text-xs uppercase tracking-wider font-semibold border border-neutral-300 text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer text-center"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="flex-1 py-3 text-xs uppercase tracking-wider font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer text-center"
                >
                  Apply ({filteredProducts.length})
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
