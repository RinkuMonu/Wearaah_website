
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams, useNavigate } from "react-router-dom";
import {
  FiAlertCircle,
  FiChevronDown,
  FiGrid,
  FiHeart,
  FiList,
  FiSearch,
  FiShoppingBag,
} from "react-icons/fi";
import { CiFilter } from "react-icons/ci";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../features/Productlist/ProductSlice";
import {
  fatchSubCategory,
  fatchSubCategoryByCategoryId,
} from "../features/subCategory/subCategorySlice";
import { fatchBrands } from "../features/Brands/brandSlice";
import ProductCard from "./common/ProductCard";
import CategoryBannerVideo from "./common/CategoryBannerVideo";
import { toast } from "react-toastify";
import {
  addToWishlist,
  removeFromWishlist,
  fetchWishlist,
  selectWishlistItems,
} from "../features/Wishlist/wishlistSlice";
import { useAuth } from "./service/AuthContext";
import {
  getCartItems,
  setCartItems,
  CART_UPDATED_EVENT,
} from "../utils/cartStorage";
import {
  resolveImageUrl,
  DEFAULT_PRODUCT_IMAGES,
} from "../utils/resolveImage";
import { normalizeBackendProduct } from "../utils/normalizeProduct";

const PAGE_SIZE = 8;

const parseArray = (value) =>
  value ? value.split(",").filter(Boolean) : [];

const emptyFilters = () => ({
  subCategoryId: "",
  brand: [],
  size: [],
  gender: [],
  color: [],
  isNewArrival: false,
  price: "",
  minDiscount: "",
  minRating: "",
});

// ----------------------------------------------------
// NEW ARRIVAL PRODUCT CARD
// ----------------------------------------------------

const NewArrivalItemCard = ({ product }) => {
  const dispatch = useDispatch();
  const { user } = useAuth();

  const wishlistItems = useSelector(selectWishlistItems) || [];

  const [isHovered, setIsHovered] = useState(false);

  const productId = product.id || product._id;

  const productPrice = Number(
    product.price ??
    product.startingPrice ??
    product.pricing?.sellingPrice ??
    0
  );

  const originalPrice = Number(
    product.originalPrice ??
    product.mrp ??
    product.pricing?.mrp ??
    0
  );

  // Actual ProductVariant ID only
  const targetVariantId =
    product.variants?.[0]?._id ||
    product.rawVariants?.[0]?._id ||
    null;

  const isWishlisted = wishlistItems.some((item) => {
    const itemVariantId =
      item.variantId?._id ||
      item.variantId ||
      null;

    return (
      String(itemVariantId || "") ===
      String(targetVariantId || "")
    );
  });

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.info("Please sign in to save items to your wishlist");
      return;
    }

    if (!targetVariantId) {
      toast.error(
        "Product variant ID is missing. Please try again later."
      );
      return;
    }

    try {
      if (isWishlisted) {
        await dispatch(
          removeFromWishlist({
            variantId: targetVariantId,
          })
        ).unwrap();

        dispatch(fetchWishlist());

        toast.success("Removed from wishlist");
      } else {
        await dispatch(
          addToWishlist({
            variantId: targetVariantId,
          })
        ).unwrap();

        dispatch(fetchWishlist());

        toast.success("Added to your wishlist");
      }
    } catch (err) {
      toast.error(
        typeof err === "string"
          ? err
          : "Failed to update wishlist"
      );
    }
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const existing = getCartItems();

    const size = product.sizes?.[0] || "32";
    const color = product.colors?.[0] || "Standard";

    const idx = existing.findIndex(
      (item) =>
        String(item.productId || item.id) === String(productId) &&
        item.size === size
    );

    if (idx > -1) {
      existing[idx].quantity += 1;
    } else {
      existing.push({
        lineId: `${productId}-${size}-${Date.now()}`,
        productId,
        id: productId,
        quantity: 1,
        size,
        color,
        price: productPrice,
        mrp: originalPrice,
        name: product.name,
        image: product.front,
      });
    }

    setCartItems(existing);

    window.dispatchEvent(
      new Event(CART_UPDATED_EVENT)
    );

    toast.success(`Added ${product.name} to cart`);
  };

  const categoryFallback =
    product.category === "shirts"
      ? "/images/shirts.avif"
      : product.category === "t-shirts"
        ? "/images/polo.webp"
        : "/images/jeans.jpg";

  const frontImg = resolveImageUrl(
    product.front,
    categoryFallback
  );

  const backImg = product.back
    ? resolveImageUrl(product.back, frontImg)
    : frontImg;

  return (
    <div
      className="group flex flex-col bg-white"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        to={`/productdetail?id=${productId}&name=${encodeURIComponent(
          product.name || ""
        )}`}
        className="block relative aspect-[3/4] bg-[#f4f4f4] overflow-hidden"
      >
        <img
          src={frontImg}
          alt={product.name}
          className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out ${backImg && backImg !== frontImg && isHovered
              ? "opacity-0 scale-105"
              : "opacity-100 scale-100"
            }`}
          onError={(e) => {
            if (!e.currentTarget.dataset.failed) {
              e.currentTarget.dataset.failed = "true";
              e.currentTarget.src = categoryFallback;
            }
          }}
        />

        {backImg && backImg !== frontImg && (
          <img
            src={backImg}
            alt={`${product.name} alternate view`}
            className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out ${isHovered
                ? "opacity-100 scale-105"
                : "opacity-0 scale-100"
              }`}
            onError={(e) => {
              if (!e.currentTarget.dataset.failed) {
                e.currentTarget.dataset.failed = "true";
                e.currentTarget.src = categoryFallback;
              }
            }}
          />
        )}

        <button
          type="button"
          onClick={handleWishlist}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-neutral-800 hover:text-[#102A55] flex items-center justify-center transition-all shadow-xs cursor-pointer z-10"
          aria-label="Wishlist"
        >
          <FiHeart
            size={16}
            className={isWishlisted ? "fill-[#102A55] text-[#102A55]" : ""}
          />
        </button>

        {product.badge && (
          <span className="absolute bottom-3 left-3 bg-black text-white text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 select-none pointer-events-none">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={handleQuickAdd}
          className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-neutral-900 hover:text-[#102A55] flex items-center justify-center transition-all shadow-xs cursor-pointer opacity-90 group-hover:opacity-100 z-10"
          aria-label="Add to bag"
        >
          <FiShoppingBag size={15} />
        </button>
      </Link>

      <div className="pt-3">
        <Link
          to={`/productdetail?id=${productId}&name=${encodeURIComponent(
            product.name || ""
          )}`}
          className="block text-xs sm:text-[13px] font-medium uppercase tracking-wider text-neutral-900 hover:text-[#102A55] transition-colors truncate"
        >
          {product.name}
        </Link>

        <div className="mt-1 flex items-center gap-2">
          <span className="text-xs sm:text-[13px] font-normal text-neutral-900">
            Rs. {productPrice.toLocaleString("en-IN")}.00
          </span>

          {originalPrice > productPrice && (
            <span className="text-[11px] text-neutral-400 line-through">
              Rs. {originalPrice.toLocaleString("en-IN")}.00
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------
// PRODUCT LISTING PAGE
// ----------------------------------------------------

const ProductListingPage = () => {
  const isInitialLoad = useRef(true);
  const sentinelRef = useRef(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const location = useLocation();

  const [searchParams, setSearchParams] = useSearchParams();

  const { status } = useSelector(
    (state) => state.products
  );

  const allProducts = useSelector(
    (state) => state.products.products
  );

  const { brands } = useSelector(
    (state) => state.brands
  );

  const {
    subcategoriesById,
    dynamicFilters,
    subcategories,
  } = useSelector((state) => state.subCategory);

  const category = searchParams.get("category");
  const categoryId = searchParams.get("ctd");
  const subCategoryId = searchParams.get("subCategoryId");

  const brandId = searchParams.get("brandId");

  const isNewArrivalParam = searchParams.get("isNewArrival");

  const hasCategory = !!categoryId;
  const hasSubCategory = !!subCategoryId;

  const isSubCategoryOnlyPage =
    !hasCategory && hasSubCategory;

  const SubCategory = categoryId
    ? subcategoriesById
    : subcategories;

  const showSubCategoryFilter =
    SubCategory?.length > 0;

  const [sortBy, setSortBy] = useState(
    searchParams.get("sort")
  );

  const [viewMode, setViewMode] = useState("grid");

  const [openFilters, setOpenFilters] = useState({
    subCategory: true,
    brand: true,
    size: true,
    color: true,
    price: true,
    rating: true,
    discount: true,
  });

  const [showMobileFilters, setShowMobileFilters] =
    useState(false);

  const [visibleCount, setVisibleCount] =
    useState(PAGE_SIZE);

  const [showLoginModal, setShowLoginModal] =
    useState(false);

  const [activeNewArrivalTab, setActiveNewArrivalTab] =
    useState("all");

  const [newArrivalSort, setNewArrivalSort] =
    useState("featured");

  const [filters, setFilters] = useState(() => ({
    ...emptyFilters(),
    categoryId: searchParams.get("ctd"),
    subCategory: searchParams.get("subCategory"),
    subCategoryId: searchParams.get("subCategoryId"),
    brand: parseArray(brandId),
    size: parseArray(searchParams.get("size")),
    color: parseArray(searchParams.get("color")),
    isNewArrival:
      searchParams.get("isNewArrival") === "true",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minDiscount: searchParams.get("discount") || "",
    minRating: searchParams.get("rating") || "",
  }));

  // ----------------------------------------------------
  // LEGACY URL REDIRECTS
  // ----------------------------------------------------

  useEffect(() => {
    if (isNewArrivalParam === "true") {
      const cat = searchParams.get("category");

      if (cat) {
        navigate(
          `/new-arrivals?category=${encodeURIComponent(cat)}`,
          { replace: true }
        );
      } else {
        navigate("/new-arrivals", {
          replace: true,
        });
      }

      return;
    }

    const catParam = (
      searchParams.get("category") ||
      searchParams.get("subCategory") ||
      ""
    ).toLowerCase();

    const discountParam =
      searchParams.get("discount") ||
      searchParams.get("isSale");

    if (discountParam) {
      navigate("/sale", { replace: true });
      return;
    }

    if (catParam) {
      if (
        catParam.includes("t-shirt") ||
        catParam.includes("tshirt") ||
        catParam.includes("tee")
      ) {
        navigate("/mens?category=t-shirts", {
          replace: true,
        });
      } else if (
        catParam.includes("jean") ||
        catParam.includes("denim")
      ) {
        navigate("/mens?category=jeans", {
          replace: true,
        });
      } else if (
        catParam.includes("shirt") ||
        catParam.includes("kurta") ||
        catParam.includes("ceremonial")
      ) {
        navigate("/mens?category=shirts", {
          replace: true,
        });
      } else if (
        catParam.includes("formal") ||
        catParam.includes("trouser") ||
        catParam.includes("chino") ||
        catParam.includes("sartorial")
      ) {
        navigate("/mens?category=formal-wear", {
          replace: true,
        });
      } else if (
        catParam.includes("blazer") ||
        catParam.includes("suit") ||
        catParam.includes("coat") ||
        catParam.includes("tuxedo") ||
        catParam.includes("tailoring")
      ) {
        navigate("/mens?category=blazers", {
          replace: true,
        });
      } else if (
        catParam.includes("jogger") ||
        catParam.includes("track")
      ) {
        navigate("/mens?category=joggers", {
          replace: true,
        });
      } else if (
        catParam.includes("hoodie") ||
        catParam.includes("sweatshirt")
      ) {
        navigate("/mens?category=hoodies-sweatshirts", {
          replace: true,
        });
      } else if (
        catParam.includes("jacket") ||
        catParam.includes("outerwear")
      ) {
        navigate("/mens?category=jackets", {
          replace: true,
        });
      } else if (
        catParam.includes("sweater") ||
        catParam.includes("knit")
      ) {
        navigate("/mens?category=sweaters", {
          replace: true,
        });
      } else if (catParam.includes("cargo")) {
        navigate("/mens?category=cargo", {
          replace: true,
        });
      } else if (catParam.includes("short")) {
        navigate("/mens?category=shorts", {
          replace: true,
        });
      } else if (
        ["men", "mens", "western-wear"].includes(catParam)
      ) {
        navigate("/mens", { replace: true });
      } else if (catParam === "sale") {
        navigate("/sale", { replace: true });
      }
    }
  }, [
    isNewArrivalParam,
    searchParams,
    navigate,
  ]);

  // ----------------------------------------------------
  // BUILD API PARAMS
  // ----------------------------------------------------

  const buildParams = () => {
    const params = {
      category: categoryId,
      subCategory: subCategoryId,
      brand: filters.brand.length
        ? filters.brand
        : [],
      gender: filters.gender.length
        ? filters.gender
        : [],
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      sort: sortBy,
      page: 1,
      limit: 10,
    };

    if (
      filters.isNewArrival ||
      location.pathname === "/new-arrivals"
    ) {
      params.isNewArrival = true;
    }

    Object.entries(filters).forEach(
      ([key, value]) => {
        if (
          !value ||
          (Array.isArray(value) && value.length === 0)
        ) {
          return;
        }

        if (
          [
            "categoryId",
            "subCategoryId",
            "subCategory",
          ].includes(key)
        ) {
          return;
        }

        params[key] = value;
      }
    );

    return params;
  };

  const key = JSON.stringify(buildParams());

  const reduxProducts = allProducts?.[key] || [];

  const products = useMemo(() => {
    const forbidden = [
      "innerwear",
      "footwear",
      "sleepwear",
      "shoes",
      "shoe",
      "boxer",
      "trunk",
      "brief",
      "sandal",
      "slipper",
    ];

    const activeCatSlug = String(category || "").toLowerCase().trim();

    return (
      Array.isArray(reduxProducts)
        ? reduxProducts
        : []
    ).filter((product) => {
      const nameLower = String(product.name || "").toLowerCase();
      const text = `
        ${nameLower}
        ${product.category || ""}
        ${product.subCategory || ""}
      `.toLowerCase();

      if (forbidden.some((word) => text.includes(word))) {
        return false;
      }

      if (activeCatSlug.includes("blazer")) {
        return /blazer|suit|coat|tuxedo|waistcoat|bandhgala/.test(nameLower);
      }
      if (activeCatSlug === "jeans" || activeCatSlug.includes("denim")) {
        return (
          /jean|denim/.test(nameLower) &&
          !/jacket|shirt|blazer|coat/.test(nameLower)
        );
      }
      if (activeCatSlug === "t-shirt" || activeCatSlug === "t-shirts") {
        return /t-shirt|tshirt|tee\b|polo/.test(nameLower);
      }
      if (activeCatSlug === "shirt" || activeCatSlug === "shirts") {
        return (
          /shirt/.test(nameLower) &&
          !/t-shirt|tshirt|sweatshirt|hoodie|blazer|jean/.test(nameLower)
        );
      }
      if (activeCatSlug.includes("hoodie")) {
        return /hoodie|sweatshirt/.test(nameLower);
      }
      if (activeCatSlug.includes("jacket")) {
        return /jacket|shacket|bomber|aviator|puffer/.test(nameLower);
      }
      if (activeCatSlug.includes("short")) {
        return /short|bermuda/.test(nameLower);
      }
      if (activeCatSlug.includes("cargo")) {
        return /cargo/.test(nameLower);
      }
      if (activeCatSlug.includes("track") || activeCatSlug.includes("jogger")) {
        return /track|jogger/.test(nameLower);
      }

      return true;
    });
  }, [reduxProducts, category]);

  const isLoading = status[key] === "loading";

  const loadState = status;

  const params = useMemo(
    () => buildParams(),
    [
      filters,
      sortBy,
      categoryId,
      subCategoryId,
      location.pathname,
    ]
  );

  // ----------------------------------------------------
  // FETCH PRODUCTS AND FILTER DATA
  // ----------------------------------------------------

  useEffect(() => {
    dispatch(fetchProducts(params));
  }, [dispatch, params]);

  useEffect(() => {
    dispatch(fatchBrands());
  }, [dispatch]);

  useEffect(() => {
    if (categoryId) {
      dispatch(
        fatchSubCategoryByCategoryId({
          categoryId,
          gender: filters.gender,
        })
      );
    }
  }, [
    dispatch,
    categoryId,
    filters.gender,
  ]);

  useEffect(() => {
    if (!categoryId) {
      dispatch(fatchSubCategory());
    }
  }, [
    dispatch,
    categoryId,
    filters,
    category,
    sortBy,
  ]);

  // ----------------------------------------------------
  // SYNC URL FILTERS
  // ----------------------------------------------------

  useEffect(() => {
    const subCategoryIdFromURL =
      searchParams.get("subCategoryId");

    const subCategoryFromURL =
      searchParams.get("subCategory");

    const brandIdFromURL =
      searchParams.get("brandId");

    const genderFromURL =
      searchParams.get("gender");

    setFilters((prev) => ({
      ...prev,
      subCategoryId:
        subCategoryIdFromURL || "",
      subCategory:
        subCategoryFromURL || "",
      brand: brandIdFromURL
        ? brandIdFromURL.split(",")
        : [],
      gender: genderFromURL
        ? genderFromURL.split(",")
        : [],
      size: parseArray(searchParams.get("size")),
      color: parseArray(searchParams.get("color")),
      price: "",
      minDiscount: "",
      minRating: "",
    }));
  }, [location.search]);

  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    const params = new URLSearchParams();

    if (category) {
      params.set("category", category);
    }

    if (categoryId) {
      params.set("ctd", categoryId);
    }

    if (filters.subCategoryId) {
      params.set(
        "subCategoryId",
        filters.subCategoryId
      );

      params.set(
        "subCategory",
        filters.subCategory
      );
    }

    if (
      filters.isNewArrival ||
      location.pathname === "/new-arrivals"
    ) {
      params.set("isNewArrival", "true");
    }

    if (filters.brand?.length) {
      const selectedBrands = (brands || []).filter(
        (brand) =>
          filters.brand.includes(brand._id)
      );

      params.set(
        "brand",
        selectedBrands
          .map((brand) => brand.slug)
          .join(",")
      );

      params.set(
        "brandId",
        selectedBrands
          .map((brand) => brand._id)
          .join(",")
      );
    }

    Object.entries(filters).forEach(
      ([key, value]) => {
        if (
          !value ||
          (Array.isArray(value) && value.length === 0)
        ) {
          return;
        }

        if (
          [
            "categoryId",
            "subCategoryId",
            "subCategory",
            "brand",
            "isNewArrival",
          ].includes(key)
        ) {
          return;
        }

        if (Array.isArray(value)) {
          params.set(key, value.join(","));
        } else {
          params.set(key, value);
        }
      }
    );

    if (sortBy) {
      params.set("sort", sortBy);
    }

    setSearchParams(params, {
      replace: true,
    });
  }, [
    filters,
    sortBy,
    category,
    categoryId,
    brands,
    location.pathname,
    setSearchParams,
  ]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters, sortBy]);

  // ----------------------------------------------------
  // LOAD MORE OBSERVER
  // ----------------------------------------------------

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((count) =>
            Math.min(
              count + PAGE_SIZE,
              products.length
            )
          );
        }
      },
      {
        rootMargin: "220px",
      }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [products.length]);

  // ----------------------------------------------------
  // FILTER HANDLERS
  // ----------------------------------------------------

  const toggleFilter = (key, value) => {
    setFilters((prev) => {
      if (Array.isArray(prev[key])) {
        const exists = prev[key].includes(value);

        const next = exists
          ? prev[key].filter((item) => item !== value)
          : [...prev[key], value];

        return {
          ...prev,
          [key]: next,
        };
      }

      const next =
        prev[key] === value ? "" : value;

      return {
        ...prev,
        [key]: next,
      };
    });
  };

  const toggleSubCategory = (item) => {
    const isSelected =
      filters.subCategoryId === item._id;

    if (isSelected) {
      setFilters((prev) => ({
        ...prev,
        subCategoryId: "",
        subCategory: "",
        size: [],
      }));

      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);

        params.delete("subCategory");
        params.delete("subCategoryId");

        return params;
      });
    } else {
      setFilters((prev) => ({
        ...prev,
        subCategoryId: item._id,
        subCategory: item.slug,
        size: [],
      }));

      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);

        params.set("subCategory", item.slug);
        params.set("subCategoryId", item._id);

        return params;
      });
    }
  };

  const toggleBrand = (brand) => {
    const isSelected =
      filters.brand.includes(brand._id);

    if (isSelected) {
      setFilters((prev) => ({
        ...prev,
        brand: prev.brand.filter(
          (id) => id !== brand._id
        ),
      }));
    } else {
      setFilters((prev) => ({
        ...prev,
        brand: [...prev.brand, brand._id],
      }));
    }
  };

  const clearAll = () => {
    setFilters((prev) => ({
      ...prev,
      ...emptyFilters(),
    }));

    setSearchParams({
      category,
      ctd: categoryId,
    });
  };

  const formatCategory = (slug) => {
    if (!slug) return "";

    return slug
      .split("-")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(" ");
  };

  const selectedSubCategory =
    SubCategory?.find(
      (item) =>
        item._id === filters.subCategoryId
    );

  const dynamicSizes = useMemo(() => {
    const sizeType =
      selectedSubCategory?.sizeType;

    if (sizeType === "alpha") {
      return [
        "XS",
        "S",
        "M",
        "L",
        "XL",
        "XXL",
      ];
    }

    if (sizeType === "numeric") {
      return [
        "28",
        "30",
        "32",
        "34",
        "36",
        "38",
        "40",
      ];
    }

    return [];
  }, [selectedSubCategory]);

  const isNewArrivalPage =
    location.pathname === "/new-arrivals" ||
    filters.isNewArrival ||
    searchParams.get("isNewArrival") === "true";

  // ----------------------------------------------------
  // NEW ARRIVAL SORTING
  // ----------------------------------------------------

  const displayedNewArrivals = useMemo(() => {
    let list = [...(products || [])];

    if (activeNewArrivalTab !== "all") {
      list = list.filter((product) =>
        String(
          product.category?.name ||
          product.category ||
          ""
        )
          .toLowerCase()
          .includes(activeNewArrivalTab)
      );
    }

    if (newArrivalSort === "price-low") {
      list.sort(
        (a, b) =>
          Number(
            a.startingPrice ?? a.price ?? 0
          ) -
          Number(
            b.startingPrice ?? b.price ?? 0
          )
      );
    } else if (newArrivalSort === "price-high") {
      list.sort(
        (a, b) =>
          Number(
            b.startingPrice ?? b.price ?? 0
          ) -
          Number(
            a.startingPrice ?? a.price ?? 0
          )
      );
    } else if (newArrivalSort === "name") {
      list.sort((a, b) =>
        String(a.name || "").localeCompare(
          String(b.name || "")
        )
      );
    }

    return list;
  }, [
    products,
    activeNewArrivalTab,
    newArrivalSort,
  ]);

  // ----------------------------------------------------
  // ERROR SCREEN
  // ----------------------------------------------------

  if (
    (loadState === "error" ||
      loadState === "offline") &&
    !products.length &&
    !isNewArrivalPage
  ) {
    return (
      <section className="min-h-screen bg-white p-8 text-center">
        <FiAlertCircle className="mx-auto w-12 h-12 text-[#995d37]" />

        <h2 className="mt-4 text-2xl font-bold">
          {loadState === "offline"
            ? "No internet"
            : "API error"}
        </h2>

        <p className="mt-2 text-gray-600">
          Retry or continue with fallback products.
        </p>

        <button
          onClick={() => dispatch(fetchProducts(buildParams()))}
          className="mt-6 px-6 py-2.5 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs uppercase tracking-wider font-medium transition-colors"
        >
          Retry
        </button>

        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoading
            ? "Loading..."
            : products.slice(0, 4).map((product) => (
              <div
                key={product._id || product.id}
                className="border rounded-xl p-3"
              >
                <img
                  src={resolveImageUrl(
                    Array.isArray(product.productImage)
                      ? product.productImage[0]
                      : product.productImage,
                    DEFAULT_PRODUCT_IMAGES[0]
                  )}
                  className="h-32 w-full rounded object-cover"
                  alt={product.name || "Product"}
                  onError={(e) => {
                    if (!e.currentTarget.dataset.failed) {
                      e.currentTarget.dataset.failed = "true";
                      e.currentTarget.src =
                        DEFAULT_PRODUCT_IMAGES[0];
                    }
                  }}
                />

                <p className="text-sm mt-2">
                  {product.name}
                </p>
              </div>
            ))}
        </div>
      </section>
    );
  }

  // ----------------------------------------------------
  // NEW ARRIVALS PAGE
  // ----------------------------------------------------

  if (isNewArrivalPage) {
    return (
      <section className="min-h-screen bg-white pb-16 font-sans">
        <div className="relative w-full bg-[#f6f5f3] overflow-hidden min-h-[360px] sm:min-h-[460px] md:min-h-[520px] flex items-center border-b border-neutral-200">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 flex flex-col md:flex-row items-center justify-between relative z-10">
            <div className="max-w-xl text-neutral-900 mb-8 md:mb-0">
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[1.08] font-display">
                LIGHT,<br />
                BREEZY AND PERFECT<br />
                <span className="text-[#102A55]">FOR THE SEASON!</span>
              </h2>

              <p className="mt-4 text-xs sm:text-sm uppercase tracking-[0.2em] text-neutral-500 font-medium">
                Summer • Denim &amp; Contemporary Collection 2026
              </p>
            </div>

            <div className="w-full md:w-auto flex justify-center md:justify-end">
              <div className="w-72 sm:w-80 md:w-96 aspect-[3/4] overflow-hidden shadow-2xl rounded-xs bg-neutral-200">
                <img
                  src="/images/15.jpg"
                  alt="New Arrivals Campaign"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          </div>

          <div className="absolute right-4 sm:right-10 bottom-2 sm:bottom-4 select-none pointer-events-none opacity-20">
            <span className="text-5xl sm:text-7xl md:text-8xl font-black tracking-wider uppercase text-neutral-900 leading-none block text-right font-display">
              NEW
              <br />
              ARRIVALS
            </span>
          </div>
        </div>

        <div className="border-b border-neutral-200 bg-white sticky top-[64px] sm:top-[80px] z-30 shadow-xs">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-neutral-400 font-medium mb-0.5">
                <Link to="/" className="hover:text-black">
                  Home
                </Link>

                <span className="mx-1.5">/</span>

                <span className="text-neutral-800 font-semibold">
                  New Arrivals
                </span>
              </div>

              <span className="text-xs sm:text-sm uppercase tracking-[0.16em] font-bold text-neutral-900">
                {displayedNewArrivals.length} PRODUCTS
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto py-1 max-w-full">
              {[
                { id: "all", label: "ALL PRODUCTS" },
                { id: "jeans", label: "JEANS (7)" },
                { id: "t-shirts", label: "T-SHIRTS (5)" },
                { id: "shirts", label: "PLAIN SHIRTS (6)" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveNewArrivalTab(tab.id)}
                  className={`px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition-all rounded-full cursor-pointer whitespace-nowrap ${
                    activeNewArrivalTab === tab.id
                      ? "bg-[#102A55] text-white shadow-xs"
                      : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <select
                value={newArrivalSort}
                onChange={(e) =>
                  setNewArrivalSort(e.target.value)
                }
                className="text-xs uppercase tracking-wider font-semibold border-b border-black py-1 px-1 bg-transparent outline-none cursor-pointer"
              >
                <option value="featured">
                  FILTER &amp; SORT: FEATURED
                </option>
                <option value="price-low">
                  PRICE: LOW TO HIGH
                </option>
                <option value="price-high">
                  PRICE: HIGH TO LOW
                </option>
                <option value="name">
                  NAME (A-Z)
                </option>
              </select>
            </div>
          </div>
        </div>

        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
          {isLoading && displayedNewArrivals.length === 0 ? (
            <p className="text-center py-12 text-gray-500">
              Loading products...
            </p>
          ) : displayedNewArrivals.length === 0 ? (
            <div className="text-center py-16">
              <h3 className="text-xl font-semibold">
                No new arrivals found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Please check again later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
              {displayedNewArrivals.map((prod) => {
                const normalized =
                  normalizeBackendProduct(prod) || {};

                const productData = {
                  ...prod,
                  ...normalized,

                  id: prod._id || prod.id,
                  _id: prod._id || prod.id,

                  name: prod.name || normalized.name,

                  price:
                    prod.startingPrice ??
                    prod.price ??
                    prod.pricing?.sellingPrice ??
                    normalized.price ??
                    0,

                  originalPrice:
                    prod.mrp ??
                    prod.originalPrice ??
                    prod.pricing?.mrp ??
                    normalized.originalPrice ??
                    0,

                  front:
                    normalized.front ||
                    resolveImageUrl(
                      Array.isArray(prod.productImage)
                        ? prod.productImage[0]
                        : prod.productImage,
                      DEFAULT_PRODUCT_IMAGES[0]
                    ),

                  back:
                    normalized.back ||
                    (Array.isArray(prod.productImage) &&
                      prod.productImage[1]
                      ? resolveImageUrl(
                        prod.productImage[1],
                        DEFAULT_PRODUCT_IMAGES[0]
                      )
                      : null),

                  variants: prod.variants || [],
                  rawVariants: prod.variants || [],

                  sizes:
                    prod.sizesAvailable?.length
                      ? prod.sizesAvailable
                      : normalized.sizes || [],

                  colors:
                    normalized.colors?.length
                      ? normalized.colors
                      : prod.colors || [],
                };

                return (
                  <NewArrivalItemCard
                    key={productData.id}
                    product={productData}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  // ----------------------------------------------------
  // NORMAL PRODUCT LISTING PAGE
  // ----------------------------------------------------

  return (
    <section className="min-h-screen bg-white pb-8">
      <div>
        <div className="border-b border-gray-200 my-4 sm:my-6 py-4 sm:py-6 px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0 items-start lg:items-center">
            <nav className="text-sm text-gray-500 flex items-center gap-1 lg:gap-2 flex-wrap">
              <Link
                to="/"
                className="hover:text-gray-900 font-medium transition-colors"
              >
                Home
              </Link>

              <span className="hidden sm:inline">/</span>
              <span>Men</span>

              <span className="hidden sm:inline">/</span>
              <span>Clothing</span>

              <span className="hidden sm:inline">/</span>

              <span className="text-gray-900 font-semibold truncate max-w-[200px] sm:max-w-none">
                {category}
              </span>
            </nav>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-end sm:items-center text-left">
              <h1 className="text-xl sm:text-2xl font-normal text-gray-900 uppercase tracking-widest leading-tight">
                {formatCategory(category)}
              </h1>

              <p className="text-xs text-gray-500 uppercase tracking-widest font-normal">
                {products?.length || 0} products
              </p>
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-6 lg:px-10 mt-5">
          <CategoryBannerVideo category={category} className="mb-0" />
        </div>

        <div className="flex flex-col px-4 sm:px-6 lg:px-10 lg:flex-row justify-between mt-5 items-start lg:items-center gap-4 mb-6 pb-4 border-b border-gray-200">
          <div className="w-full lg:w-auto overflow-x-auto mb-2 lg:mb-0 pb-1 lg:pb-0 lg:overflow-visible">
            <div className="flex gap-4 min-w-max">
              {!isSubCategoryOnlyPage &&
                SubCategory?.map((tile, tileIdx) => {
                  const tileSubId = String(tile?._id || "");
                  const tileSlug = String(tile?.slug || "").toLowerCase();
                  const tileName = String(tile?.name || "").toLowerCase();
                  const matchingProduct = (products || []).find((p) => {
                    const pSubId = String(p?.subCategoryId?._id || p?.subCategoryId || "");
                    const pSubName = String(p?.subCategoryId?.name || p?.subCategory || "").toLowerCase();
                    const pName = String(p?.name || "").toLowerCase();
                    return (
                      (tileSubId && pSubId === tileSubId) ||
                      (tileSlug && pSubName === tileSlug) ||
                      (tileName && pSubName === tileName) ||
                      (tileName && pName.includes(tileName)) ||
                      (tileName.includes("jeans") && pName.includes("jeans")) ||
                      (tileName.includes("t-shirt") && (pName.includes("t-shirt") || pName.includes("tshirt"))) ||
                      (tileName.includes("shirt") && !tileName.includes("t-shirt") && pName.includes("shirt") && !pName.includes("t-shirt")) ||
                      (tileName.includes("trouser") && pName.includes("trouser")) ||
                      (tileName.includes("jogger") && (pName.includes("jogger") || pName.includes("track")))
                    );
                  }) || (products?.length ? products[tileIdx % products.length] : null);
                  const fallbackProductImg =
                    matchingProduct?.front ||
                    matchingProduct?.image ||
                    matchingProduct?.productImage?.[0] ||
                    matchingProduct?.images?.[0] ||
                    "";

                  const tileImgSrc = resolveImageUrl(
                    tile?.smallimage ||
                    tile?.image ||
                    tile?.bannerimage ||
                    fallbackProductImg,
                    "/images/placeholder.png"
                  );

                  const isActiveTile =
                    (tileSubId &&
                      filters.subCategoryId === tileSubId) ||
                    (tileSlug &&
                      filters.subCategory === tileSlug);

                  return (
                    <button
                      key={tile._id}
                      type="button"
                      className="flex flex-col items-center gap-2 px-2 py-1 shrink-0 cursor-pointer"
                      onClick={() =>
                        toggleSubCategory(tile)
                      }
                    >
                      <span
                        className={`w-14 h-14 rounded-full overflow-hidden shadow transition-all ${isActiveTile
                            ? "ring-2 ring-black ring-offset-2"
                            : "border border-gray-200"
                          }`}
                      >
                        <img
                          src={tileImgSrc}
                          alt={tile.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            if (!e.currentTarget.dataset.failed) {
                              e.currentTarget.dataset.failed = "true";
                              e.currentTarget.src =
                                "/images/placeholder.png";
                            }
                          }}
                        />
                      </span>

                      <span
                        className={`text-xs uppercase tracking-wider ${
                          isActiveTile ? "font-semibold text-[#102A55]" : "font-normal text-neutral-700"
                        }`}
                      >
                        {tile.name}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="flex items-center justify-between w-full lg:w-auto gap-3">
            <button
              className="lg:hidden px-4 py-2 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs uppercase tracking-wider font-medium"
              onClick={() => setShowMobileFilters((v) => !v)}
            >
              Filter &amp; Sort
            </button>

            <div className="flex items-center gap-2 sm:gap-3 ml-auto">
              <div className="flex gap-1 p-1 rounded-sm border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  title="Grid View"
                  className={`p-2 rounded transition-colors cursor-pointer ${viewMode === "grid"
                      ? "bg-black text-white"
                      : "text-gray-600 hover:text-black"
                    }`}
                >
                  <FiGrid size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  title="List View"
                  className={`p-2 rounded transition-colors cursor-pointer ${viewMode === "list"
                      ? "bg-black text-white"
                      : "text-gray-600 hover:text-black"
                    }`}
                >
                  <FiList size={15} />
                </button>
              </div>

              <select
                value={sortBy || "recommended"}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
                className="px-3 py-2 border rounded-md text-xs sm:text-sm"
              >
                {[
                  ["recommended", "Recommended"],
                  ["new", "New arrivals"],
                  ["price-low", "Price: Low to High"],
                  ["price-high", "Price: High to Low"],
                  ["discount", "Discount"],
                  ["rating", "Customer rating"],
                  ["popularity", "Popularity"],
                ].map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 px-4 sm:px-6 lg:px-10">
          <aside className="hidden">
            <div className="bg-white p-6 border-r border-gray-200 lg:sticky lg:top-4">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <CiFilter />
                Filters
              </h2>

              {[
                ...(showSubCategoryFilter
                  ? [["subCategory", SubCategory]]
                  : []),

                ...(filters.subCategoryId
                  ? Object.entries(dynamicFilters || {}).filter(
                    ([key]) =>
                      !["size", "color"].includes(key)
                  )
                  : []),

                ...(filters.subCategoryId
                  ? [["size", dynamicSizes]]
                  : []),

                [
                  "color",
                  [
                    "Black",
                    "White",
                    "Grey",
                    "Blue",
                    "Red",
                    "Navy",
                    "Green",
                  ],
                ],
              ].map((item, index) => (
                <div
                  key={index}
                  className="mb-5 border-b pb-4 border-gray-200"
                >
                  <button
                    className="w-full flex items-center justify-between font-semibold"
                    onClick={() =>
                      setOpenFilters((state) => ({
                        ...state,
                        [item[0]]: !state[item[0]],
                      }))
                    }
                  >
                    {item[0].toUpperCase()}

                    <FiChevronDown
                      className={
                        openFilters[item[0]]
                          ? "rotate-180"
                          : ""
                      }
                    />
                  </button>

                  {openFilters[item[0]] && (
                    <div className="mt-3 space-y-2">
                      {item[1]?.map((option) => {
                        const value =
                          typeof option === "string"
                            ? option
                            : option.name;

                        return (
                          <label
                            key={value}
                            className="flex items-center text-sm"
                          >
                            <input
                              type="checkbox"
                              className="mr-2"
                              checked={
                                item[0] === "subCategory"
                                  ? filters.subCategoryId ===
                                  option._id
                                  : item[0] === "brand"
                                    ? filters.brand.includes(
                                      option._id
                                    )
                                    : filters[item[0]]?.includes(
                                      value
                                    )
                              }
                              onChange={() => {
                                if (
                                  item[0] === "subCategory"
                                ) {
                                  toggleSubCategory(option);
                                } else if (
                                  item[0] === "brand"
                                ) {
                                  toggleBrand(option);
                                } else {
                                  toggleFilter(
                                    item[0],
                                    value
                                  );
                                }
                              }}
                            />

                            {value}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </aside>

          <main className="w-full lg:flex-1 relative">
            {loadState === "loading" && (
              <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10">
                <div className="h-10 w-10 border-4 border-[#102A55] border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {products?.length === 0 ? (
              <div className="text-center py-20 border rounded-2xl">
                <FiSearch className="mx-auto w-10 h-10 text-gray-400" />

                <h3 className="mt-4 text-2xl font-bold">
                  No products found
                </h3>

                <p className="text-gray-600 mt-2">
                  Try removing filters or view trending items.
                </p>

                <div className="mt-6 flex justify-center gap-3">
                  <button
                    onClick={clearAll}
                    className="px-5 py-2 bg-black hover:bg-[#ED1C24] text-white text-xs uppercase tracking-wider transition-colors"
                  >
                    Remove filters
                  </button>

                  <button
                    onClick={() => {
                      setFilters({
                        ...emptyFilters(),
                        isTrending: true,
                      });

                      setSearchParams({
                        isTrending: "true",
                      });
                    }}
                    className="px-5 py-2 border border-black hover:border-[#ED1C24] hover:text-[#ED1C24] text-black text-xs uppercase tracking-wider transition-colors"
                  >
                    Show trending
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`grid ${viewMode === "grid"
                    ? "gap-4 sm:gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                    : "gap-4 grid-cols-1"
                  }`}
              >
                {isLoading
                  ? "Loading..."
                  : products
                    ?.slice(0, visibleCount)
                    .map((product, index) => {
                      const normalized =
                        normalizeBackendProduct(product);

                      const frontImg =
                        normalized?.front ||
                        resolveImageUrl(
                          Array.isArray(product.productImage)
                            ? product.productImage[0]
                            : product.front ||
                            product.productImage,
                          DEFAULT_PRODUCT_IMAGES[
                          index %
                          DEFAULT_PRODUCT_IMAGES.length
                          ]
                        );

                      const backImg =
                        normalized?.back ||
                        resolveImageUrl(
                          Array.isArray(product.productImage) &&
                            product.productImage[1]
                            ? product.productImage[1]
                            : product.back || null,
                          frontImg
                        );

                      const cardData = {
                        ...(normalized || {}),

                        id:
                          product.id ||
                          product._id,

                        _id:
                          product._id ||
                          product.id,

                        name: product.name,

                        brand:
                          normalized?.brand ||
                          product.brand?.name ||
                          product.brand ||
                          "Wearaah Studio",

                        categoryLabel:
                          product.categoryLabel,

                        description:
                          product.description,

                        price:
                          product.startingPrice ||
                          product.price ||
                          0,

                        originalPrice:
                          product.mrp ||
                          product.originalPrice ||
                          0,

                        front: frontImg,
                        back: backImg,

                        variants:
                          product.variants || [],

                        rawVariants:
                          product.variants || [],

                        sizes:
                          product.sizesAvailable?.length
                            ? product.sizesAvailable
                            : normalized?.sizes?.length
                              ? normalized.sizes
                              : product.sizes || ["M"],

                        colors:
                          normalized?.colors?.length
                            ? normalized.colors
                            : product.colors?.length
                              ? product.colors
                              : ["Standard"],

                        isNewArrival:
                          product.isNew ||
                          product.isNewArrival,

                        isSoldOut:
                          product.isSoldOut === true ||
                          product.stock === 0 ||
                          product.totalStock === 0 ||
                          (Array.isArray(product.variants) &&
                            product.variants.length > 0 &&
                            product.variants.every(
                              (variant) =>
                                Number(variant.stock || 0) <= 0
                            )),
                      };

                      return (
                        <ProductCard
                          key={
                            product._id ||
                            product.id ||
                            index
                          }
                          product={cardData}
                          viewMode={viewMode}
                        />
                      );
                    })}
              </div>
            )}

            <div
              ref={sentinelRef}
              className="h-6"
            />

            {visibleCount < products?.length && (
              <div className="text-center mt-8">
                <button
                  onClick={() =>
                    setVisibleCount((count) =>
                      Math.min(
                        count + PAGE_SIZE,
                        products.length
                      )
                    )
                  }
                  className="px-6 py-2.5 border border-black hover:border-[#ED1C24] hover:text-[#ED1C24] text-black text-xs uppercase tracking-wider font-medium transition-colors"
                >
                  Load more
                </button>
              </div>
            )}
          </main>
        </div>

        {showLoginModal && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-sm">
              <h4 className="text-xl font-bold">
                Login required
              </h4>

              <p className="mt-2 text-gray-600">
                Please login to add wishlist items.
              </p>

              <div className="mt-5 flex gap-3">
                <button className="w-full py-2.5 min-h-[44px] bg-black hover:bg-[#ED1C24] text-white text-xs uppercase tracking-wider font-medium transition-colors">
                  Login
                </button>

                <button
                  onClick={() =>
                    setShowLoginModal(false)
                  }
                  className="w-full py-2.5 min-h-[44px] rounded-lg border"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductListingPage;
