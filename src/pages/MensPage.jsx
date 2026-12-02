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
import { MENS_PRODUCTS } from "../data/mensProducts";
import { ALL_PRODUCTS } from "../data/allProducts";
import CategorySubNav, { matchesSubcategory } from "../components/common/CategorySubNav";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export const CATEGORIES = [
  { id: "all", label: "All Men's Wear" },
  { id: "t-shirts", label: "T-Shirts" },
  { id: "shirts", label: "Shirts" },
  { id: "jeans", label: "Jeans" },
  { id: "trousers", label: "Trousers" },
  { id: "formal-wear", label: "Formal Wear" },
  { id: "blazers", label: "Blazers & Suits" },
  { id: "joggers", label: "Track Pants & Joggers" },
  { id: "shorts", label: "Shorts" },
  { id: "hoodies-sweatshirts", label: "Hoodies & Sweatshirts" },
  { id: "jackets", label: "Jackets" },
  { id: "sweaters", label: "Sweaters" },
  { id: "cargo", label: "Cargo" },
];

export const normalizeCategory = (cat) => {
  if (!cat) return "all";
  const lower = cat.toLowerCase().trim();
  if (lower === "t-shirt" || lower === "tshirt" || lower === "tshirts") return "t-shirts";
  if (
    lower === "shirt" ||
    lower === "shirts" ||
    lower === "designer-shirt" ||
    lower === "designer-shirts" ||
    lower === "artisan-shirts" ||
    lower === "egyptian-cotton-shirts" ||
    lower === "heritage-kurta-sets" ||
    lower === "heritage-ceremonial"
  ) return "shirts";
  if (lower === "jean" || lower === "denim" || lower === "contemporary-denim") return "jeans";
  if (lower === "trouser" || lower === "chinos") return "trousers";
  if (
    lower === "formal-wear" ||
    lower === "formal" ||
    lower === "formals" ||
    lower === "luxury-trousers" ||
    lower === "sartorial-trousers" ||
    lower === "luxury-formal-trousers"
  ) return "formal-wear";
  if (
    lower === "blazer" ||
    lower === "blazers" ||
    lower === "blazer-coat" ||
    lower === "blazer-and-coat" ||
    lower === "blazers-coats" ||
    lower === "coat" ||
    lower === "coats" ||
    lower === "suits" ||
    lower === "suit" ||
    lower === "tuxedo" ||
    lower === "tuxedos" ||
    lower === "evening-tuxedos" ||
    lower === "tailored-blazers" ||
    lower === "milano-tailoring"
  ) return "blazers";
  if (lower === "jogger" || lower === "track-pants" || lower === "trackpants" || lower === "pants") return "joggers";
  if (lower === "short") return "shorts";
  if (lower === "hoodie" || lower === "hoodies" || lower === "sweatshirt" || lower === "sweatshirts") return "hoodies-sweatshirts";
  if (lower === "jacket" || lower === "luxury-outerwear" || lower === "designer-outerwear") return "jackets";
  if (lower === "sweater" || lower === "sweaters" || lower === "flat-knits" || lower === "flatknits" || lower === "fine-knitwear") return "sweaters";
  if (lower === "cargos") return "cargo";
  return lower;
};

export const isCategoryMatch = (p, selectedCategory) => {
  if (!selectedCategory || selectedCategory === "all") return true;
  const cat = (p.category || "").toLowerCase();
  const sub = (p.subCategory || "").toLowerCase();
  const name = (p.name || "").toLowerCase();

  switch (selectedCategory) {
    case "t-shirts":
      return cat === "t-shirts" || cat === "tshirt" || name.includes("t-shirt") || name.includes("tee");

    case "shirts":
      return (
        (cat === "shirts" || cat === "shirt" || name.includes("shirt")) &&
        !name.includes("t-shirt") &&
        !name.includes("sweatshirt") &&
        !name.includes("shacket")
      );

    case "jeans":
      return cat === "jeans" || cat === "denim" || name.includes("jeans") || name.includes("denim");

    case "trousers":
      return (
        cat === "trousers" ||
        cat === "trouser" ||
        name.includes("trouser") ||
        name.includes("chinos") ||
        (name.includes("pants") && !name.includes("track pants") && !name.includes("cargo"))
      );

    case "joggers":
      return (
        cat === "joggers" ||
        cat === "track-pants" ||
        name.includes("jogger") ||
        name.includes("track pants") ||
        name.includes("textured joggers")
      );

    case "shorts":
      return cat === "shorts" || name.includes("shorts") || name.includes("bermuda");

    case "hoodies-sweatshirts":
      return (
        cat === "hoodies-sweatshirts" ||
        cat === "sweatshirts" ||
        name.includes("hoodie") ||
        name.includes("sweatshirt")
      );

    case "jackets":
      return (
        (cat === "jackets" || cat === "jacket" || name.includes("jacket") || name.includes("shacket")) &&
        !name.includes("hoodie") &&
        !name.includes("sweatshirt")
      );

    case "sweaters":
      return cat === "sweaters" || cat === "flat-knits" || name.includes("sweater") || name.includes("knit") || name.includes("pullover");

    case "cargo":
      return cat === "cargo" || name.includes("cargo");

    case "formal-wear":
      return (
        cat === "formal-wear" ||
        cat === "trousers" ||
        cat === "blazers" ||
        name.includes("formal") ||
        name.includes("suit") ||
        name.includes("blazer") ||
        name.includes("trouser") ||
        name.includes("oxford") ||
        name.includes("chino")
      );

    case "blazers":
      return (
        cat === "blazers" ||
        cat === "suits" ||
        cat === "coats" ||
        name.includes("blazer") ||
        name.includes("suit") ||
        name.includes("coat") ||
        name.includes("tuxedo") ||
        (cat === "jackets" && (name.includes("tailored") || name.includes("blazer") || name.includes("suit")))
      );

    default:
      return cat === selectedCategory || sub === selectedCategory;
  }
};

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

// ─── CATEGORY-SPECIFIC FILTER CONSTANTS & ATTRIBUTE EXTRACTORS ───
export const TSHIRT_FITS = ["Oversized", "Regular Fit", "Slim Fit"];
export const TSHIRT_STYLES = ["Printed", "Plain", "Graphic"];

export const SHIRT_TYPES = ["Casual", "Formal", "Linen"];
export const SHIRT_PATTERNS = ["Solid", "Printed", "Checks"];

export const JEANS_FITS = ["Baggy", "Straight", "Slim", "Skinny", "Relaxed", "Loose"];

export const getProductFit = (p) => {
  if (p.fit) {
    const f = p.fit.toLowerCase();
    if (f.includes("oversized") || f.includes("boxy")) return "Oversized";
    if (f.includes("slim")) return "Slim Fit";
    if (f.includes("regular") || f.includes("classic") || f.includes("relaxed crew") || f.includes("tailored")) return "Regular Fit";
  }
  const raw = `${p.name || ""} ${p.description || ""}`.toLowerCase();
  if (raw.includes("oversized") || raw.includes("boxy")) return "Oversized";
  if (raw.includes("slim")) return "Slim Fit";
  return "Regular Fit";
};

export const getTshirtStyle = (p) => {
  if (p.style) {
    const s = p.style.toLowerCase();
    if (s.includes("graphic")) return "Graphic";
    if (s.includes("print") || s.includes("striped")) return "Printed";
    if (s.includes("plain") || s.includes("solid")) return "Plain";
  }
  const raw = `${p.name || ""} ${p.description || ""}`.toLowerCase();
  if (raw.includes("graphic")) return "Graphic";
  if (raw.includes("print") || raw.includes("striped") || raw.includes("stripe")) return "Printed";
  return "Plain";
};

export const getShirtType = (p) => {
  if (p.shirtType) return p.shirtType;
  const raw = `${p.name || ""} ${p.description || ""} ${p.material || ""}`.toLowerCase();
  if (raw.includes("linen") || raw.includes("flax")) return "Linen";
  if (raw.includes("formal") || raw.includes("oxford") || raw.includes("silk") || raw.includes("office") || raw.includes("dress")) return "Formal";
  return "Casual";
};

export const getShirtPattern = (p) => {
  if (p.pattern) return p.pattern;
  const raw = `${p.name || ""} ${p.description || ""}`.toLowerCase();
  if (raw.includes("check") || raw.includes("plaid") || raw.includes("gingham")) return "Checks";
  if (raw.includes("print") || raw.includes("printed") || raw.includes("resort") || raw.includes("botanical") || raw.includes("floral") || raw.includes("palm")) return "Printed";
  return "Solid";
};

export const getJeansFit = (p) => {
  if (p.fit) {
    const f = p.fit.toLowerCase();
    if (f.includes("baggy") || f.includes("wide leg")) return "Baggy";
    if (f.includes("skinny")) return "Skinny";
    if (f.includes("straight")) return "Straight";
    if (f.includes("relaxed")) return "Relaxed";
    if (f.includes("loose") || f.includes("skater")) return "Loose";
    if (f.includes("slim") || f.includes("tapered")) return "Slim";
  }
  const raw = `${p.name || ""} ${p.description || ""}`.toLowerCase();
  if (raw.includes("baggy") || raw.includes("wide leg")) return "Baggy";
  if (raw.includes("skinny")) return "Skinny";
  if (raw.includes("straight")) return "Straight";
  if (raw.includes("relaxed")) return "Relaxed";
  if (raw.includes("loose")) return "Loose";
  return "Slim";
};

export default function MensPage() {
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
    dispatch(fetchProducts({ category: "mens" }));
  }, [dispatch]);

  const reduxProductsState = useSelector((state) => state.products?.products || {});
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
  const [sortBy, setSortBy] = useState("new-arrivals");
  const [viewMode, setViewMode] = useState("grid");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Category-Specific Dynamic Filter States (Only active when in that category)
  const [selectedTshirtFits, setSelectedTshirtFits] = useState([]);
  const [selectedTshirtStyles, setSelectedTshirtStyles] = useState([]);
  const [selectedShirtTypes, setSelectedShirtTypes] = useState([]);
  const [selectedShirtPatterns, setSelectedShirtPatterns] = useState([]);
  const [selectedJeansFits, setSelectedJeansFits] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");

  // Quick Cart Animation State per product
  const [addedAnimationId, setAddedAnimationId] = useState(null);

  // Active color swatch selected on card
  const [productColorSelection, setProductColorSelection] = useState({});

  // Sync category param from URL or route param
  useEffect(() => {
    const rawCat = categorySlug || searchParams.get("category");
    if (rawCat) {
      const normalized = normalizeCategory(rawCat);
      setSelectedCategory(normalized);
    } else {
      setSelectedCategory("all");
    }
    setSelectedSubcategory("all");
  }, [categorySlug, searchParams]);

  // Combine backend products with comprehensive curated local menswear dataset
  const allMenswear = useMemo(() => {
    const combined = [...MENS_PRODUCTS];

    // Also include New Arrivals / Sale items from catalog if not already present
    ALL_PRODUCTS.forEach((ap) => {
      const apId = ap.id || ap._id;
      if (!combined.some((p) => p.id === apId || p.slug === ap.slug)) {
        combined.push({
          ...ap,
          id: apId,
          _id: ap._id || apId,
          front: ap.front || ap.image,
          back: ap.back || null,
        });
      }
    });

    // Collect any menswear from redux state
    const reduxList = [];
    Object.values(reduxProductsState).forEach((val) => {
      if (Array.isArray(val)) {
        val.forEach((p) => {
          const pid = p.id || p._id;
          if (p && !combined.some((x) => x.id === pid)) {
            combined.push({
              id: pid,
              _id: pid,
              name: p.name || p.title || "Wearaah Men's Apparel",
              price: Number(p.price || p.sellingPrice || 999),
              originalPrice: Number(p.originalPrice || p.mrp || 1499),
              discountPercent: p.mrp && p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 30,
              front: p.front || p.image || (Array.isArray(p.images) ? p.images[0] : "/images/1.jpg"),
              back: p.back || (Array.isArray(p.images) && p.images[1] ? p.images[1] : null),
              category: (p.category || "shirts").toLowerCase(),
              colors: p.colors || ["Black", "Blue"],
              sizes: p.sizes || ["M", "L", "XL"],
              isNewArrival: p.isNewArrival ?? true,
              isSoldOut: p.stock === 0,
            });
          }
        });
      }
    });

    const forbidden = ["innerwear", "footwear", "sleepwear", "shoes", "shoe", "boxer", "trunk", "brief", "sandal", "slipper"];
    return combined.filter((p) => {
      const text = `${p.name || ""} ${p.category || ""} ${p.subCategory || ""}`.toLowerCase();
      return !forbidden.some((f) => text.includes(f));
    });
  }, [reduxProductsState]);

  const categoryBaseProducts = useMemo(() => {
    if (selectedCategory === "all") return allMenswear;
    return allMenswear.filter((p) => isCategoryMatch(p, selectedCategory));
  }, [allMenswear, selectedCategory]);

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

    // 5. Availability Filter
    if (availabilityOnlyInStock) {
      result = result.filter((p) => !p.isSoldOut);
    }

    // 6. Category-specific dynamic filters (Active exclusively for that category)
    if (selectedCategory === "t-shirts") {
      if (selectedTshirtFits.length > 0) {
        result = result.filter((p) => selectedTshirtFits.includes(getProductFit(p)));
      }
      if (selectedTshirtStyles.length > 0) {
        result = result.filter((p) => selectedTshirtStyles.includes(getTshirtStyle(p)));
      }
    } else if (selectedCategory === "shirts") {
      if (selectedShirtTypes.length > 0) {
        result = result.filter((p) => selectedShirtTypes.includes(getShirtType(p)));
      }
      if (selectedShirtPatterns.length > 0) {
        result = result.filter((p) => selectedShirtPatterns.includes(getShirtPattern(p)));
      }
    } else if (selectedCategory === "jeans") {
      if (selectedJeansFits.length > 0) {
        result = result.filter((p) => selectedJeansFits.includes(getJeansFit(p)));
      }
    }

    // 7. Sorting
    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "new-arrivals") {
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
    selectedTshirtFits,
    selectedTshirtStyles,
    selectedShirtTypes,
    selectedShirtPatterns,
    selectedJeansFits,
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

  // Toggle Common Filters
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

  // Toggle Category-Specific Dynamic Filters
  const toggleTshirtFit = (fit) => {
    setSelectedTshirtFits((prev) =>
      prev.includes(fit) ? prev.filter((f) => f !== fit) : [...prev, fit]
    );
  };

  const toggleTshirtStyle = (style) => {
    setSelectedTshirtStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const toggleShirtType = (type) => {
    setSelectedShirtTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleShirtPattern = (pattern) => {
    setSelectedShirtPatterns((prev) =>
      prev.includes(pattern) ? prev.filter((p) => p !== pattern) : [...prev, pattern]
    );
  };

  const toggleJeansFit = (fit) => {
    setSelectedJeansFits((prev) =>
      prev.includes(fit) ? prev.filter((f) => f !== fit) : [...prev, fit]
    );
  };

  const resetAllFilters = () => {
    setSelectedSubcategory("all");
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedPriceRange("all");
    setAvailabilityOnlyInStock(false);
    setSelectedTshirtFits([]);
    setSelectedTshirtStyles([]);
    setSelectedShirtTypes([]);
    setSelectedShirtPatterns([]);
    setSelectedJeansFits([]);
    setSortBy("new-arrivals");
  };

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length +
    (selectedPriceRange !== "all" ? 1 : 0) +
    (availabilityOnlyInStock ? 1 : 0) +
    (selectedCategory === "t-shirts" ? selectedTshirtFits.length + selectedTshirtStyles.length : 0) +
    (selectedCategory === "shirts" ? selectedShirtTypes.length + selectedShirtPatterns.length : 0) +
    (selectedCategory === "jeans" ? selectedJeansFits.length : 0);

  return (
    <div className="w-full min-h-screen bg-white font-sans text-neutral-900">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 sm:py-6">
        
        {/* ─── 1. BREADCRUMBS (Matching: Home / Men / [Category]) ─── */}
        <nav aria-label="Breadcrumb" className="flex items-center text-xs text-neutral-500 mb-2">
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <span className="mx-2 text-neutral-300">/</span>
          {selectedCategory !== "all" ? (
            <>
              <Link to="/mens" className="hover:text-black transition-colors">
                Men
              </Link>
              <span className="mx-2 text-neutral-300">/</span>
              <span className="text-neutral-900 font-semibold">
                {CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory}
              </span>
            </>
          ) : (
            <span className="text-neutral-900 font-medium">Men</span>
          )}
        </nav>

        {/* ─── 2. PAGE HEADING ─── */}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 mb-5">
          {selectedCategory === "all"
            ? "Men"
            : CATEGORIES.find((c) => c.id === selectedCategory)?.label || "Men's Collection"}
        </h1>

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
            {/* Filters Button with Sliders Icon */}
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(true)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-wider text-neutral-800 hover:text-black py-1 px-1 cursor-pointer transition-colors group"
            >
              <FiSliders size={16} className="text-neutral-700 group-hover:text-black transition-transform group-hover:rotate-90 duration-200" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-[#08266B] text-white rounded-full text-[11px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Divider */}
            <div className="h-4 w-[1px] bg-neutral-300" />

            {/* Sort By Dropdown (Exact Screenshot 1: Sort by: New Arrivals v) */}
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-neutral-700">
              <span className="text-neutral-600 font-normal">Sort by:</span>
              <div className="relative inline-block">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-transparent pr-5 text-xs sm:text-sm font-semibold text-neutral-900 cursor-pointer focus:outline-none"
                >
                  <option value="new-arrivals">New Arrivals</option>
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
              {filteredProducts.length.toLocaleString()} Items
            </div>
          </div>
        </div>

        {/* ─── 4. ACTIVE FILTERS PILLS (If any active) ─── */}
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
                <span>Category: {CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory}</span>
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
            {selectedCategory === "t-shirts" && (
              <>
                {selectedTshirtFits.map((fit) => (
                  <button
                    key={fit}
                    onClick={() => toggleTshirtFit(fit)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
                  >
                    <span>Fit: {fit}</span>
                    <FiX size={12} />
                  </button>
                ))}
                {selectedTshirtStyles.map((st) => (
                  <button
                    key={st}
                    onClick={() => toggleTshirtStyle(st)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
                  >
                    <span>Style: {st}</span>
                    <FiX size={12} />
                  </button>
                ))}
              </>
            )}
            {selectedCategory === "shirts" && (
              <>
                {selectedShirtTypes.map((st) => (
                  <button
                    key={st}
                    onClick={() => toggleShirtType(st)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
                  >
                    <span>Type: {st}</span>
                    <FiX size={12} />
                  </button>
                ))}
                {selectedShirtPatterns.map((pt) => (
                  <button
                    key={pt}
                    onClick={() => toggleShirtPattern(pt)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
                  >
                    <span>Pattern: {pt}</span>
                    <FiX size={12} />
                  </button>
                ))}
              </>
            )}
            {selectedCategory === "jeans" && (
              <>
                {selectedJeansFits.map((fit) => (
                  <button
                    key={fit}
                    onClick={() => toggleJeansFit(fit)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full transition-colors"
                  >
                    <span>Fit: {fit}</span>
                    <FiX size={12} />
                  </button>
                ))}
              </>
            )}
            <button
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 text-xs text-[#08266B] hover:underline font-semibold ml-2"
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
                    detailUrl={`/product/${pid}`}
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
                      to={`/product/${pid}`}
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

                    {/* Circular Wishlist Button (Top Right, matching Screenshot 1 & 2) */}
                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(e, product)}
                      className="absolute top-2.5 sm:top-3 right-2.5 sm:right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white shadow-xs hover:shadow-md flex items-center justify-center transition-all duration-200 z-10 hover:scale-110"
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

                    {/* Circular Quick Add Bag Button (Bottom Right, matching Screenshot 1 & 2) */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product)}
                      className="absolute bottom-2.5 sm:bottom-3 right-2.5 sm:right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white shadow-xs hover:shadow-md flex items-center justify-center transition-all duration-200 z-10 hover:scale-110"
                      aria-label="Add to bag"
                    >
                      {isAdded ? (
                        <FiCheck size={14} className="text-[#08266B] stroke-[2.5]" />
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
                      to={`/product/${pid}`}
                      className="text-xs sm:text-[13px] font-normal text-neutral-800 hover:text-black line-clamp-2 leading-snug mb-1.5 transition-colors"
                      title={product.name}
                    >
                      {product.name}
                    </Link>

                    {/* Pricing Row (Exact Screenshot 2: Original strikethrough, discounted price, red discount %) */}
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
                        <span className="font-semibold text-[#B91C1C]">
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
          /* Empty State when no products match filters */
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4 text-neutral-400">
              <FiSliders size={28} />
            </div>
            <h3 className="text-lg font-bold text-neutral-900 mb-1">
              No products match your filters
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-sm mb-6">
              Try adjusting your category, size, color, or price range filters to find what you're looking for.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#08266B] text-white text-xs uppercase tracking-wider font-semibold rounded-xs hover:bg-[#061d52] transition-colors"
            >
              <FiRotateCcw size={14} /> Reset All Filters
            </button>
          </div>
        )}

      </div>

      {/* ─── 6. SLIDEOVER FILTER DRAWER (Mobile & Desktop) ─── */}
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
                  <FiSliders size={18} className="text-[#08266B]" />
                  <h2 className="text-base font-bold uppercase tracking-wider text-neutral-900">
                    Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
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
                
                {/* 1. Category Filter */}
                <div className="pb-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Category
                  </h3>
                  <div className="flex flex-col gap-2">
                    {CATEGORIES.map((cat) => (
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
                          className="w-4 h-4 text-[#08266B] accent-[#08266B] cursor-pointer"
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
                              ? "bg-[#08266B] text-white border-[#08266B]"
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
                              ? "border-[#08266B] bg-neutral-50 font-bold"
                              : "border-neutral-200 hover:border-neutral-400"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                            style={{ backgroundColor: col.hex }}
                          />
                          <span className="truncate">{col.name}</span>
                          {isSelected && <FiCheck size={12} className="ml-auto text-[#08266B]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Price Range Filter */}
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
                          className="w-4 h-4 text-[#08266B] accent-[#08266B] cursor-pointer"
                        />
                        <span className={selectedPriceRange === pr.id ? "font-semibold text-black" : ""}>
                          {pr.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 5. Availability Filter */}
                <div className="py-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                    Availability
                  </h3>
                  <label className="flex items-center gap-2.5 text-xs text-neutral-700 hover:text-black cursor-pointer">
                    <input
                      type="checkbox"
                      checked={availabilityOnlyInStock}
                      onChange={(e) => setAvailabilityOnlyInStock(e.target.checked)}
                      className="w-4 h-4 text-[#08266B] accent-[#08266B] cursor-pointer rounded-xs"
                    />
                    <span className={availabilityOnlyInStock ? "font-semibold text-black" : ""}>
                      In Stock Only
                    </span>
                  </label>
                </div>

                {/* 6. Category-Specific Filters (Dynamic: T-Shirts, Shirts, Jeans) */}
                {selectedCategory === "t-shirts" && (
                  <>
                    <div className="py-6">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                        Fit
                      </h3>
                      <div className="grid grid-cols-3 gap-2">
                        {TSHIRT_FITS.map((fit) => {
                          const isSelected = selectedTshirtFits.includes(fit);
                          return (
                            <button
                              key={fit}
                              type="button"
                              onClick={() => toggleTshirtFit(fit)}
                              className={`py-2 px-2 text-xs font-semibold rounded-xs border transition-all cursor-pointer text-center truncate ${
                                isSelected
                                  ? "bg-[#08266B] text-white border-[#08266B]"
                                  : "bg-white text-neutral-800 border-neutral-300 hover:border-black"
                              }`}
                            >
                              {fit}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="py-6">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                        Style
                      </h3>
                      <div className="grid grid-cols-3 gap-2">
                        {TSHIRT_STYLES.map((st) => {
                          const isSelected = selectedTshirtStyles.includes(st);
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => toggleTshirtStyle(st)}
                              className={`py-2 px-2 text-xs font-semibold rounded-xs border transition-all cursor-pointer text-center truncate ${
                                isSelected
                                  ? "bg-[#08266B] text-white border-[#08266B]"
                                  : "bg-white text-neutral-800 border-neutral-300 hover:border-black"
                              }`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {selectedCategory === "shirts" && (
                  <>
                    <div className="py-6">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                        Shirt Type
                      </h3>
                      <div className="grid grid-cols-3 gap-2">
                        {SHIRT_TYPES.map((st) => {
                          const isSelected = selectedShirtTypes.includes(st);
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => toggleShirtType(st)}
                              className={`py-2 px-2 text-xs font-semibold rounded-xs border transition-all cursor-pointer text-center truncate ${
                                isSelected
                                  ? "bg-[#08266B] text-white border-[#08266B]"
                                  : "bg-white text-neutral-800 border-neutral-300 hover:border-black"
                              }`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="py-6">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                        Pattern
                      </h3>
                      <div className="grid grid-cols-3 gap-2">
                        {SHIRT_PATTERNS.map((pt) => {
                          const isSelected = selectedShirtPatterns.includes(pt);
                          return (
                            <button
                              key={pt}
                              type="button"
                              onClick={() => toggleShirtPattern(pt)}
                              className={`py-2 px-2 text-xs font-semibold rounded-xs border transition-all cursor-pointer text-center truncate ${
                                isSelected
                                  ? "bg-[#08266B] text-white border-[#08266B]"
                                  : "bg-white text-neutral-800 border-neutral-300 hover:border-black"
                              }`}
                            >
                              {pt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {selectedCategory === "jeans" && (
                  <div className="py-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
                      Fit
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                      {JEANS_FITS.map((fit) => {
                        const isSelected = selectedJeansFits.includes(fit);
                        return (
                          <button
                            key={fit}
                            type="button"
                            onClick={() => toggleJeansFit(fit)}
                            className={`py-2 px-2 text-xs font-semibold rounded-xs border transition-all cursor-pointer text-center truncate ${
                              isSelected
                                ? "bg-[#08266B] text-white border-[#08266B]"
                                : "bg-white text-neutral-800 border-neutral-300 hover:border-black"
                            }`}
                          >
                            {fit}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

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
                  className="flex-1 py-3 text-xs uppercase tracking-wider font-semibold bg-[#08266B] text-white hover:bg-[#061d52] transition-colors cursor-pointer text-center"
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
