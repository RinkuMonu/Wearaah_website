
import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  FiHeart,
  FiShare2,
  FiTruck,
  FiRotateCcw,
  FiChevronDown,
  FiCheck,
  FiMinus,
  FiPlus,
  FiX,
  FiShoppingBag,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useAuth } from "../components/service/AuthContext";
import { selectWishlistItems, addToWishlist, removeFromWishlist } from "../features/Wishlist/wishlistSlice";
import { addProductToCart } from "../utils/cartActions";
import { getAllReduxProducts } from "../utils/normalizeProduct";
import { resolveImageUrl, handleImageFallback } from "../utils/resolveImage";
import api from "../components/service/axios";
import ProductCard from "../components/common/ProductCard";
import ProductRatingsReviews from "../components/ProductRatingsReviews";
import ProductImageMagnifier from "../components/common/ProductImageMagnifier";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function uniqueImages(images) {
  return [...new Set((images || []).filter(Boolean))];
}

export default function ProductDetailPage() {
  const dispatch = useDispatch();
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const productId = paramId || searchParams.get("id");
  const nameHint = searchParams.get("name") || "";

  // Redux Products, Cart & Wishlist
  const reduxProductsState = useSelector(
    (state) => state.products?.products || {}
  );

  const reduxCartItems = useSelector(
    (state) => state.cart?.cartItems || []
  );

  const wishlistItems = useSelector(selectWishlistItems) || [];

  // Local State
  const [product, setProduct] = useState(null);
  const [productNotFound, setProductNotFound] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [activeGallery, setActiveGallery] = useState([]);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryResult, setDeliveryResult] = useState(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [zoomPreviewSlot, setZoomPreviewSlot] = useState(null);

  const [openAccordions, setOpenAccordions] = useState({
    details: true,
    moreInfo: false,
  });

  // Scroll to top on id change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [productId]);

  // Load product data
  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setProduct(null);
      setProductNotFound(false);

      const reduxAll = getAllReduxProducts(reduxProductsState);
      const targetKey = String(productId || "").toLowerCase();

      const catalogMatch = reduxAll.find(
        (p) =>
          String(p.id || "").toLowerCase() === targetKey ||
          String(p._id || "").toLowerCase() === targetKey ||
          String(p.slug || "").toLowerCase() === targetKey
      );

      // 1. MongoDB product API
      if (productId && /^[0-9a-fA-F]{24}$/.test(productId)) {
        try {
          const prodRes = await api.get(`/product/${productId}`);
          const p = prodRes.data?.product;

          if (p) {
            const pVariants = Array.isArray(prodRes.data?.variants)
              ? prodRes.data.variants
              : [];

            const rawColorVariants = Array.isArray(p.colorVariants)
              ? p.colorVariants
              : [];

            const colorGalleries = {};
            const colorHex = {};
            const colorsList = [];

            if (rawColorVariants.length > 0) {
              for (const cv of rawColorVariants) {
                const cName = String(cv.colorName || "").trim();
                if (!cName) continue;

                colorsList.push(cName);

                if (cv.colorCode) {
                  colorHex[cName] = cv.colorCode;
                }

                const imgs = (cv.images || [])
                  .slice()
                  .sort(
                    (a, b) =>
                      (a.position ?? 0) - (b.position ?? 0)
                  )
                  .map((i) => resolveImageUrl(i.url))
                  .filter(Boolean);

                if (imgs.length > 0) {
                  colorGalleries[cName] = uniqueImages(imgs);
                }
              }
            } else if (Array.isArray(prodRes.data?.availableColors)) {
              for (const ac of prodRes.data.availableColors) {
                const cName = String(
                  ac.label || ac.name || ""
                ).trim();

                if (!cName) continue;

                colorsList.push(cName);

                if (ac.colorCode) {
                  colorHex[cName] = ac.colorCode;
                }

                const imgs = (ac.images || [])
                  .map((u) => resolveImageUrl(u))
                  .filter(Boolean);

                if (imgs.length > 0) {
                  colorGalleries[cName] = uniqueImages(imgs);
                }
              }
            }

            const defaultCv =
              rawColorVariants.find((c) => c.isDefault) ||
              rawColorVariants[0];

            const initialColor =
              defaultCv?.colorName || colorsList[0] || "";

            const fallbackImgs = uniqueImages(
              (
                prodRes.data?.galleryImages ||
                p.productImage ||
                []
              ).map((u) => resolveImageUrl(u))
            );

            const initialGallery =
              initialColor &&
                colorGalleries[initialColor]?.length > 0
                ? colorGalleries[initialColor]
                : fallbackImgs;

            const uniqueSizes = [
              ...new Set(
                pVariants
                  .map((v) => v.size || v.attributes?.size)
                  .filter(Boolean)
              ),
            ];

            const sellingPrice = Number(
              prodRes.data?.pricing?.sellingPrice ||
              pVariants[0]?.pricing?.sellingPrice ||
              p.startingPrice ||
              999
            );

            const mrpPrice = Number(
              prodRes.data?.pricing?.mrp ||
              pVariants[0]?.pricing?.mrp ||
              p.mrp ||
              sellingPrice
            );

            const discountPct =
              mrpPrice > sellingPrice
                ? Math.round(
                  ((mrpPrice - sellingPrice) / mrpPrice) * 100
                )
                : 0;

            const info =
              prodRes.data?.productDetails?.productInformation || {};

            const description =
              p.description ||
              prodRes.data?.productDetails?.description ||
              info.description ||
              pVariants[0]?.variantDiscription ||
              "";

            const resolvedProduct = {
              id: p._id || productId,
              _id: p._id || productId,
              slug:
                p.slug ||
                String(p.name || "product")
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-"),
              name: p.name || nameHint || "Wearaah Product",
              brand: p.brandId?.name || "Wearaah",
              category: String(
                p.categoryId?.name || "clothing"
              ).toLowerCase(),
              categoryLabel: p.categoryId?.name || "Clothing",
              collection: p.isNewArrival
                ? "New Arrivals"
                : p.categoryId?.name || "Catalog",
              collectionLink: p.isNewArrival
                ? "/productlist?isNewArrival=true"
                : "/productlist",
              price: sellingPrice,
              originalPrice: mrpPrice,
              discountPercent: discountPct,
              front: initialGallery[0] || "",
              gallery: initialGallery,
              baseGallery: initialGallery,
              colors:
                colorsList.length > 0
                  ? colorsList
                  : ["Standard"],
              colorGalleries,
              colorHex,
              sizes:
                uniqueSizes.length > 0
                  ? uniqueSizes
                  : ["S", "M", "L", "XL"],
              rawVariants: pVariants,
              description,
              material: p.fabric || info.fabric || "",
              care: p.careInstruction || info.careInstruction || "",
              fit: p.fit || info.fit || "",
              pattern: p.pattern || info.pattern || "",
              occasion: p.occasion || info.occasion || "",
              countryOfOrigin: p.countryOfOrigin || "",
              moreInfo: p.moreInfo || info.moreInfo || "",
              sku: pVariants[0]?.sku || p.hsnCode || "",
              isSoldOut: false,
            };

            if (isMounted) {
              setProduct(resolvedProduct);
              setActiveGallery(initialGallery);
              setSelectedImage(
                initialGallery[0] || resolvedProduct.front
              );
              setSelectedColor(
                initialColor || resolvedProduct.colors[0]
              );
              setSelectedSize(resolvedProduct.sizes[0] || "");
              return;
            }
          }
        } catch {
          // Fall through to variant/catalog lookup
        }

        // 2. Variant API fallback
        try {
          const res = await api.get(
            `/variant/products/${productId}/variants`
          );

          const variantsData =
            res.data?.variants || res.data || [];

          if (
            Array.isArray(variantsData) &&
            variantsData.length > 0
          ) {
            const first = variantsData[0];

            const uniqueColors = [
              ...new Set(
                variantsData
                  .map((v) => v.color || v.attributes?.color)
                  .filter(Boolean)
              ),
            ];

            const uniqueSizes = [
              ...new Set(
                variantsData
                  .map((v) => v.size || v.attributes?.size)
                  .filter(Boolean)
              ),
            ];

            const images = uniqueImages(
              [
                ...(first.variantImages || []),
                first.image,
                first.front,
              ]
                .map((u) => resolveImageUrl(u, ""))
                .filter(Boolean)
            );

            const initialColor = uniqueColors[0] || "";

            const initialColorVariants = variantsData.filter(
              (v) =>
                (v.color || v.attributes?.color) === initialColor
            );

            const varImgs = uniqueImages(
              initialColorVariants
                .flatMap((v) => [
                  ...(v.variantImages || []),
                  v.image,
                  v.front,
                ])
                .map((u) => resolveImageUrl(u, ""))
                .filter(Boolean)
            );

            const initialGallery =
              varImgs.length > 0 ? varImgs : images;

            const category =
              first.category?.name ||
              first.categoryLabel ||
              first.category ||
              "clothing";

            const resolvedProduct = {
              id: productId,
              _id: productId,
              slug: (
                first.variantTitle ||
                first.name ||
                "product"
              )
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-"),
              name:
                first.variantTitle ||
                first.name ||
                nameHint ||
                "Wearaah Men's Apparel",
              brand: "Wearaah",
              category: String(category).toLowerCase(),
              categoryLabel: first.categoryLabel || "Clothing",
              collection: first.isNewArrival
                ? "New Arrivals"
                : "Men",
              collectionLink: first.isNewArrival
                ? "/productlist?isNewArrival=true"
                : "/mens",
              price: Number(
                first.pricing?.sellingPrice || first.price || 999
              ),
              originalPrice: Number(
                first.pricing?.mrp || first.originalPrice || 1499
              ),
              discountPercent:
                first.pricing?.mrp &&
                  first.pricing?.sellingPrice
                  ? Math.round(
                    (
                      (first.pricing.mrp -
                        first.pricing.sellingPrice) /
                      first.pricing.mrp
                    ) * 100
                  )
                  : 30,
              front: initialGallery[0] || "",
              gallery: initialGallery,
              baseGallery: initialGallery,
              colors:
                uniqueColors.length > 0
                  ? uniqueColors
                  : ["Black", "Grey"],
              sizes:
                uniqueSizes.length > 0
                  ? uniqueSizes
                  : ["S", "M", "L", "XL"],
              rawVariants: variantsData,
              description:
                first.variantDiscription ||
                first.description ||
                "",
              material: "100% Premium Cotton",
              care: "Machine wash cold with like colors.",
              fit: "Regular fit",
              isSoldOut: false,
            };

            if (isMounted) {
              setProduct(resolvedProduct);
              setActiveGallery(initialGallery);
              setSelectedImage(
                initialGallery[0] || resolvedProduct.front
              );
              setSelectedColor(initialColor);
              setSelectedSize(resolvedProduct.sizes[0] || "");
              return;
            }
          }
        } catch {
          // Fall through to catalog match
        }
      }

      // 3. Redux catalog fallback
      const chosen = catalogMatch;

      if (isMounted && chosen) {
        const initialColor = chosen.colors?.[0] || "Standard";
        let initialGallery = [];

        if (
          chosen.colorGalleries &&
          chosen.colorGalleries[initialColor]
        ) {
          initialGallery = uniqueImages(
            chosen.colorGalleries[initialColor]
          );
        } else if (
          chosen.colorImages &&
          chosen.colorImages[initialColor]
        ) {
          const lead = chosen.colorImages[initialColor];

          const rest = (
            chosen.gallery ||
            [chosen.front, chosen.back].filter(Boolean)
          ).filter((img) => img !== lead);

          initialGallery = uniqueImages([lead, ...rest]);
        } else {
          const baseGallery =
            chosen.gallery && chosen.gallery.length > 0
              ? [...chosen.gallery]
              : [chosen.front, chosen.back].filter(Boolean);

          initialGallery = uniqueImages([
            ...baseGallery,
            chosen.back,
          ]);
        }

        setProduct({
          ...chosen,
          gallery: initialGallery,
          baseGallery: initialGallery,
        });

        setActiveGallery(initialGallery);
        setSelectedImage(initialGallery[0] || chosen.front);
        setSelectedColor(initialColor);
        setSelectedSize(chosen.sizes?.[0] || "");
      } else if (isMounted) {
        setProductNotFound(true);
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [productId, nameHint, reduxProductsState]);

  // Wishlist Status
  const isWishlisted = useMemo(() => {
    if (!product) return false;

    const pid = product.id || product._id;

    return wishlistItems.some(
      (item) =>
        (item.product?._id ||
          item.productId ||
          item._id ||
          item.id) === pid
    );
  }, [product, wishlistItems]);

  // Similar Products
  const similarProducts = useMemo(() => {
    if (!product) return [];

    const category = String(
      product.category?.name || product.category || ""
    ).toLowerCase();

    const currentId = String(product.id || product._id || "");

    if (!category) return [];

    const seenIds = new Set([currentId]);

    return getAllReduxProducts(reduxProductsState)
      .filter((item) => {
        const itemId = String(item.id || item._id || "");

        const itemCategory = String(
          item.category?.name || item.category || ""
        ).toLowerCase();

        if (
          !itemId ||
          seenIds.has(itemId) ||
          itemCategory !== category
        ) {
          return false;
        }

        seenIds.add(itemId);
        return true;
      })
      .slice(0, 4);
  }, [product, reduxProductsState]);

  // Wishlist
  const handleToggleWishlist = async () => {
    if (!product) return;

    if (!user) {
      toast.info("Please sign in to save items to your wishlist");
      return;
    }

    const pid = product.id || product._id;

    try {
      if (isWishlisted) {
        await dispatch(
          removeFromWishlist({
            variantId: pid,
            productId: pid,
          })
        ).unwrap();

        toast.success("Removed from wishlist");
      } else {
        await dispatch(
          addToWishlist({
            variantId: pid,
            productId: pid,
          })
        ).unwrap();

        toast.success("Added to your wishlist");
      }
    } catch {
      toast.info(
        isWishlisted
          ? "Item removed from wishlist"
          : "Saved to wishlist"
      );
    }
  };

  // Share
  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTitle = product?.name || "Wearaah Men's Fashion";

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `Check out ${shareTitle} on Wearaah`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Product link copied to clipboard!");
    } catch {
      toast.info("Could not copy link automatically");
    }
  };

  // Color Selection
  const handleColorSelect = (color) => {
    setSelectedColor(color);

    if (
      product?.colorGalleries &&
      product.colorGalleries[color]
    ) {
      const colGallery = uniqueImages(
        product.colorGalleries[color]
      );

      if (colGallery.length > 0) {
        setActiveGallery(colGallery);
        setSelectedImage(colGallery[0]);
        return;
      }
    }

    if (
      product?.colorImages &&
      product.colorImages[color]
    ) {
      const colImg = product.colorImages[color];
      const base = product.baseGallery || product.gallery || [];

      const updatedGallery = uniqueImages([
        colImg,
        ...base.filter((img) => img !== colImg),
      ]);

      setActiveGallery(updatedGallery);
      setSelectedImage(colImg);
      return;
    }

    if (
      product?.rawVariants &&
      product.rawVariants.length > 0
    ) {
      const match = product.rawVariants.filter(
        (v) => (v.color || v.attributes?.color) === color
      );

      if (match.length > 0) {
        const varImages = uniqueImages(
          match.flatMap((v) => [
            ...(v.variantImages || []),
            v.image,
            v.front,
          ])
        );

        if (varImages.length > 0) {
          setActiveGallery(varImages);
          setSelectedImage(varImages[0]);
          return;
        }
      }
    }

    if (product?.gallery && product.gallery.length > 0) {
      const colorIndex = (product.colors || []).indexOf(color);

      if (colorIndex > -1 && product.gallery[colorIndex]) {
        const targetImg = product.gallery[colorIndex];

        const reordered = uniqueImages([
          targetImg,
          ...product.gallery.filter((img) => img !== targetImg),
        ]);

        setActiveGallery(reordered);
        setSelectedImage(targetImg);
      }
    }
  };

  // Selected Variant
  const selectedVariant = useMemo(() => {
    const variants = product?.rawVariants;

    if (!Array.isArray(variants) || variants.length === 0) {
      return null;
    }

    const norm = (val) =>
      String(val ?? "").trim().toLowerCase();

    const targetColor = norm(selectedColor);
    const targetSize = norm(selectedSize);

    const getColor = (v) =>
      norm(v.color || v.attributes?.color || v.colorName);

    const getSize = (v) =>
      norm(v.size || v.attributes?.size);

    return (
      variants.find(
        (v) =>
          (!targetColor || getColor(v) === targetColor) &&
          (!targetSize || getSize(v) === targetSize)
      ) ||
      variants.find(
        (v) => !targetSize || getSize(v) === targetSize
      ) ||
      variants.find(
        (v) => !targetColor || getColor(v) === targetColor
      ) ||
      variants[0]
    );
  }, [product, selectedColor, selectedSize]);

  // Available Stock
  const availableStock = useMemo(() => {
    const rawStock =
      selectedVariant?.stock ?? product?.stock;

    if (
      rawStock === undefined ||
      rawStock === null ||
      rawStock === ""
    ) {
      return null;
    }

    const parsed = Number(rawStock);

    return Number.isFinite(parsed)
      ? Math.max(0, parsed)
      : null;
  }, [selectedVariant, product]);

  // Out of Stock Status
  const isOutOfStock =
    product?.isSoldOut === true || availableStock === 0;

  // Keep quantity within available stock
  useEffect(() => {
    if (
      availableStock !== null &&
      availableStock > 0 &&
      quantity > availableStock
    ) {
      setQuantity(availableStock);
    }
  }, [availableStock, quantity]);

  // Size Selection
  const handleSizeSelect = (size) => {
    setSelectedSize(size);
    setSizeError(false);
  };

  // Quantity Stepper
  const handleQuantityChange = (delta) => {
    setQuantity((prev) => {
      const next = Math.max(1, prev + delta);

      if (availableStock === 0) {
        return 1;
      }

      if (
        availableStock !== null &&
        next > availableStock
      ) {
        toast.error(
          `Only ${availableStock} item(s) available in stock`
        );

        return availableStock;
      }

      return next;
    });
  };

  // Add to Cart
  const handleAddToCart = async () => {
    if (!product) return;

    if (isOutOfStock) {
      toast.error(
        "Sorry! This product is currently out of stock."
      );
      return;
    }

    if (availableStock === null) {
      toast.error(
        "Unable to verify stock. Please try again."
      );
      return;
    }

    if (quantity > availableStock) {
      toast.error(
        `Only ${availableStock} item(s) available in stock`
      );
      return;
    }

    if (
      !selectedSize &&
      product.sizes &&
      product.sizes.length > 0
    ) {
      setSizeError(true);
      toast.error("Please select a size to proceed");
      return;
    }

    const variantId =
      selectedVariant?._id || product.variantId || "";

    try {
      await addProductToCart({
        product,
        variantId,
        quantity,
        size: selectedSize,
        color: selectedColor,
        price: product.price,
        mrp: product.originalPrice,
        name: product.name,
        image: selectedImage || product.front,
        stock: availableStock,
        user,
        dispatch,
        reduxCartItems,
      });

      setIsAddedToCart(true);

      toast.success(
        `Added ${quantity} x ${product.name} to your cart`
      );

      setTimeout(() => setIsAddedToCart(false), 2000);
    } catch (err) {
      toast.error(
        err?.message || "Failed to add item to cart"
      );
    }
  };

  // Pincode Delivery Check
  const handleCheckPincode = (e) => {
    e.preventDefault();

    const cleanPin = pincode.trim();

    if (!/^\d{6}$/.test(cleanPin)) {
      setDeliveryResult({
        valid: false,
        message: "Please enter a valid 6-digit Indian PIN code",
      });
      return;
    }

    const today = new Date();
    const estDelivery = new Date(today);

    estDelivery.setDate(today.getDate() + 3);

    const dayStr = estDelivery.toLocaleDateString("en-IN", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });

    setDeliveryResult({
      valid: true,
      message: `Delivery available to ${cleanPin}. Estimated delivery by ${dayStr}`,
    });
  };

  // Toggle Accordion
  const toggleAccordion = (key) => {
    setOpenAccordions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (!product) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-white px-4">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#08266B] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs uppercase tracking-wider text-neutral-500">
            {productNotFound
              ? "Product not found."
              : "Loading Product Details..."}
          </p>
        </div>
      </div>
    );
  }

  // Color Hex Mapping
  const COLOR_HEX_MAP = {
    grey: "#7E8287",
    gray: "#7E8287",
    "melange grey": "#D1D5DB",
    "dark grey": "#4B5563",
    "light grey": "#E5E7EB",
    black: "#1A1A1A",
    navy: "#1B2838",
    "dark blue": "#1B2838",
    blue: "#2A4B7C",
    "light blue": "#93C5FD",
    brown: "#5C3A21",
    "dark brown": "#4A2E1B",
    beige: "#D8C7B5",
    white: "#F5F5F5",
    olive: "#4A5320",
    green: "#2D5A27",
    maroon: "#800000",
    red: "#DC2626",
    khaki: "#C3B091",
    charcoal: "#374151",
    slate: "#64748B",
    sand: "#E5D3B3",
    rust: "#B7410E",
    cream: "#FFFDD0",
    tan: "#D2B48C",
  };

  const fromParam = searchParams.get("from");

  let collectionName = product.collection || "Men";
  let collectionUrl = product.collectionLink || "/mens";

  if (fromParam === "new-arrivals" || fromParam === "new") {
    collectionName = "New Arrivals";
    collectionUrl = "/new-arrivals";
  } else if (fromParam === "sale") {
    collectionName = "Sale";
    collectionUrl = "/sale";
  } else if (fromParam === "mens" || fromParam === "men") {
    collectionName = "Men";
    collectionUrl = "/mens";
  }

  const categoryName = product.categoryLabel || "Clothing";

  const categoryUrl = `${collectionUrl}${product.category
      ? collectionUrl.includes("?")
        ? `&category=${product.category}`
        : `?category=${product.category}`
      : ""
    }`;

  return (
    <div className="w-full bg-white font-sans text-neutral-900 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-4 sm:py-6">

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-neutral-500 mb-6 flex items-center flex-wrap gap-1.5"
        >
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>

          <span className="text-neutral-300">/</span>

          <Link
            to={collectionUrl}
            className="hover:text-black transition-colors"
          >
            {collectionName}
          </Link>

          <span className="text-neutral-300">/</span>

          <Link
            to={categoryUrl}
            className="hover:text-black transition-colors"
          >
            {categoryName}
          </Link>

          <span className="text-neutral-300">/</span>

          <span className="text-neutral-800 font-medium truncate max-w-[200px] sm:max-w-xs">
            {product.name}
          </span>
        </nav>

        {/* Main Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* Product Images */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row items-start gap-4">

            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto max-h-[620px] w-full sm:w-20 shrink-0 py-1 scrollbar-none">
              {(activeGallery.length > 0
                ? activeGallery
                : product.gallery || []
              ).map((imgUrl, idx) => {
                const isSelected = selectedImage === imgUrl;

                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`relative aspect-[3/4] w-16 sm:w-20 bg-neutral-100 overflow-hidden cursor-pointer transition-all border ${isSelected
                        ? "border-2 border-neutral-900 shadow-xs"
                        : "border-neutral-200 hover:border-neutral-400 opacity-80 hover:opacity-100"
                      }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      onError={(e) =>
                        handleImageFallback(
                          e,
                          "/images/placeholder.png"
                        )
                      }
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>

            {/* Main Image */}
            <ProductImageMagnifier
              key={selectedImage || product.front}
              src={selectedImage || product.front}
              alt={product.name}
              previewSlot={zoomPreviewSlot}
            >
              <div className="absolute top-4 right-4 flex flex-col gap-2.5 z-10">

                {/* Wishlist */}
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                  aria-label="Save to Wishlist"
                  title="Add to Wishlist"
                >
                  <FiHeart
                    size={18}
                    strokeWidth={1.7}
                    className={
                      isWishlisted
                        ? "text-[#ED1C24] fill-[#ED1C24]"
                        : "text-neutral-700 hover:text-black"
                    }
                  />
                </button>

                {/* Share */}
                <button
                  type="button"
                  onClick={handleShare}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center transition-transform hover:scale-110 cursor-pointer text-neutral-700 hover:text-black"
                  aria-label="Share product"
                  title="Share product"
                >
                  <FiShare2 size={17} strokeWidth={1.7} />
                </button>
              </div>

              {/* Sold Out Badge */}
              {isOutOfStock && (
                <div className="absolute bottom-4 left-4 bg-black/80 text-white text-xs uppercase tracking-widest font-semibold px-3 py-1">
                  Sold Out
                </div>
              )}
            </ProductImageMagnifier>
          </div>

          {/* Product Information */}
          <div className="lg:col-span-5 flex flex-col">
            <div ref={setZoomPreviewSlot} />

            <h1 className="text-xl sm:text-2xl lg:text-[28px] font-normal leading-tight text-neutral-900 tracking-tight mb-3">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline flex-wrap gap-2.5 mb-1">
              <span className="text-xl sm:text-2xl font-bold text-neutral-900">
                ₹{CURRENCY_FORMATTER.format(product.price)}
              </span>

              {product.originalPrice > product.price && (
                <span className="text-sm sm:text-base text-neutral-500 line-through font-normal">
                  MRP ₹{CURRENCY_FORMATTER.format(product.originalPrice)}
                </span>
              )}

              {product.discountPercent > 0 && (
                <span className="text-sm sm:text-base font-semibold text-[#B91C1C]">
                  ({product.discountPercent}% OFF)
                </span>
              )}
            </div>

            <p className="text-xs text-neutral-500 font-normal mb-4">
              Inclusive of all taxes
            </p>

            {(selectedVariant?.variantDiscription ||
              product.description) && (
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mb-5">
                  {selectedVariant?.variantDiscription ||
                    product.description}
                </p>
              )}

            <div className="border-t border-neutral-200 mb-5" />

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <div className="text-xs sm:text-sm font-semibold text-neutral-900 mb-3">
                  Color :{" "}
                  <span className="font-normal text-neutral-600">
                    {selectedColor}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {product.colors.map((colorName) => {
                    const hex =
                      product.colorHex?.[colorName] ||
                      COLOR_HEX_MAP[colorName.toLowerCase()] ||
                      COLOR_HEX_MAP[colorName] ||
                      "#333";

                    const isSelected =
                      selectedColor === colorName;

                    return (
                      <button
                        key={colorName}
                        type="button"
                        onClick={() =>
                          handleColorSelect(colorName)
                        }
                        title={colorName}
                        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full transition-all cursor-pointer border ${isSelected
                            ? "ring-2 ring-offset-2 ring-neutral-900 scale-110"
                            : "border-neutral-300 hover:scale-105"
                          }`}
                        style={{ backgroundColor: hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs sm:text-sm font-semibold text-neutral-900">
                    Select Size
                  </span>

                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-xs sm:text-sm text-[#08266B] hover:underline font-semibold cursor-pointer"
                  >
                    Size Guide
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((sz) => {
                    const isSelected = selectedSize === sz;

                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => handleSizeSelect(sz)}
                        className={`min-w-[44px] sm:min-w-[48px] h-10 px-3 flex items-center justify-center text-xs sm:text-sm font-semibold uppercase border transition-all cursor-pointer ${isSelected
                            ? "bg-neutral-900 text-white border-neutral-900 shadow-xs"
                            : "bg-white text-neutral-800 border-neutral-300 hover:border-black"
                          }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>

                {sizeError && (
                  <p className="text-xs text-red-600 font-medium mt-2 animate-fadeIn">
                    Please select a size to proceed with Add to Cart.
                  </p>
                )}
              </div>
            )}

            {/* Quantity */}
            <div className="mb-6">
              <span className="block text-xs sm:text-sm font-semibold text-neutral-900 mb-2">
                Quantity:
              </span>

              <div className="inline-flex items-center border border-neutral-300 bg-white">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="w-9 h-9 flex items-center justify-center text-neutral-600 hover:text-black hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <FiMinus size={13} />
                </button>

                <span className="w-10 text-center text-xs sm:text-sm font-semibold text-neutral-900 select-none">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => handleQuantityChange(1)}
                  disabled={
                    availableStock === 0 ||
                    (availableStock !== null &&
                      quantity >= availableStock)
                  }
                  className="w-9 h-9 flex items-center justify-center text-neutral-600 hover:text-black hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <FiPlus size={13} />
                </button>
              </div>

              {availableStock !== null && (
                <span className="ml-3 text-xs text-neutral-500">
                  {availableStock === 0
                    ? "Out of stock"
                    : `${availableStock} available`}
                </span>
              )}
            </div>

            {/* Add to Cart */}
            <div className="mb-8">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={false}
                className={`w-full py-3.5 sm:py-4 px-6 text-sm font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 shadow-xs ${isOutOfStock
                    ? "bg-neutral-300 text-neutral-600 cursor-pointer"
                    : isAddedToCart
                      ? "bg-green-700 text-white cursor-pointer"
                      : "bg-[#08266B] hover:bg-[#061d52] text-white cursor-pointer"
                  }`}
              >
                {isOutOfStock ? (
                  "OUT OF STOCK"
                ) : isAddedToCart ? (
                  <>
                    <FiCheck size={18} /> ADDED TO CART
                  </>
                ) : (
                  <>
                    <FiShoppingBag size={18} /> ADD TO CART
                  </>
                )}
              </button>
            </div>

            {/* Delivery Pincode */}
            <div className="mb-8 border-t border-neutral-200 pt-6">
              <h3 className="text-sm font-bold text-neutral-900 mb-1">
                Select Delivery Location
              </h3>

              <p className="text-xs text-neutral-500 mb-3">
                Enter the pincode of your area to check product availability and delivery options
              </p>

              <form
                onSubmit={handleCheckPincode}
                className="flex gap-2 w-full max-w-sm mb-4"
              >
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter Pincode"
                  value={pincode}
                  onChange={(e) =>
                    setPincode(
                      e.target.value.replace(/\D/g, "")
                    )
                  }
                  className="flex-1 min-w-0 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm border border-neutral-300 focus:border-neutral-900 focus:outline-none placeholder:text-neutral-400"
                />

                <button
                  type="submit"
                  className="shrink-0 px-5 py-2.5 min-h-[44px] bg-transparent border border-[#08266B] text-[#08266B] hover:bg-[#08266B] hover:text-white text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer"
                >
                  APPLY
                </button>
              </form>

              {deliveryResult && (
                <p
                  className={`text-xs mb-3 font-medium ${deliveryResult.valid
                      ? "text-green-700"
                      : "text-red-600"
                    }`}
                >
                  {deliveryResult.message}
                </p>
              )}

              <div className="space-y-2.5 text-xs text-neutral-700 pt-2">
                <div className="flex items-center gap-2.5">
                  <FiTruck
                    size={17}
                    className="text-neutral-500 shrink-0"
                  />
                  <span>
                    Enter Pincode to Check Estimation Days
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <FiRotateCcw
                    size={17}
                    className="text-neutral-500 shrink-0"
                  />
                  <span>
                    Easy 30 days return &amp; exchange available
                  </span>
                </div>
              </div>
            </div>

            {/* Product Information */}
            <div className="border-t border-neutral-200 pt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 mb-4">
                Product Information
              </h3>

              <div className="divide-y divide-neutral-200">

                {/* Product Details */}
                <div className="py-3">
                  <button
                    type="button"
                    onClick={() => toggleAccordion("details")}
                    className="w-full flex items-center justify-between text-xs sm:text-sm font-semibold text-neutral-900 hover:text-[#08266B] transition-colors cursor-pointer text-left"
                  >
                    <span>Product Details</span>

                    <FiChevronDown
                      size={16}
                      className={`transition-transform duration-200 ${openAccordions.details
                          ? "rotate-180 text-[#08266B]"
                          : "text-neutral-400"
                        }`}
                    />
                  </button>

                  {openAccordions.details && (
                    <div className="pt-3 pb-1 text-xs text-neutral-600 space-y-2 leading-relaxed">
                      {(selectedVariant?.variantDiscription ||
                        product.description) && (
                          <p>
                            {selectedVariant?.variantDiscription ||
                              product.description}
                          </p>
                        )}

                      <ul className="list-disc pl-4 space-y-1 text-neutral-700 pt-1">
                        {product.material && (
                          <li>
                            <strong>Fabric / Material:</strong>{" "}
                            {product.material}
                          </li>
                        )}

                        {product.fit && (
                          <li>
                            <strong>Fit:</strong> {product.fit}
                          </li>
                        )}

                        {product.pattern && (
                          <li>
                            <strong>Pattern:</strong>{" "}
                            {product.pattern}
                          </li>
                        )}

                        {product.occasion && (
                          <li>
                            <strong>Occasion:</strong>{" "}
                            {product.occasion}
                          </li>
                        )}

                        {product.care && (
                          <li>
                            <strong>Wash Care:</strong>{" "}
                            {product.care}
                          </li>
                        )}

                        {product.countryOfOrigin && (
                          <li>
                            <strong>Country of Origin:</strong>{" "}
                            {product.countryOfOrigin}
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                {/* More Info */}
                <div className="py-3">
                  <button
                    type="button"
                    onClick={() => toggleAccordion("moreInfo")}
                    className="w-full flex items-center justify-between text-xs sm:text-sm font-semibold text-neutral-900 hover:text-[#08266B] transition-colors cursor-pointer text-left"
                  >
                    <span>More Info</span>

                    <FiChevronDown
                      size={16}
                      className={`transition-transform duration-200 ${openAccordions.moreInfo
                          ? "rotate-180 text-[#08266B]"
                          : "text-neutral-400"
                        }`}
                    />
                  </button>

                  {openAccordions.moreInfo && (
                    <div className="pt-3 pb-1 text-xs text-neutral-600 space-y-2 leading-relaxed">
                      {product.moreInfo && (
                        <p>{product.moreInfo}</p>
                      )}

                      <ul className="list-disc pl-4 space-y-1 text-neutral-700">
                        <li>
                          <strong>Brand:</strong>{" "}
                          {product.brand || "Wearaah"}
                        </li>

                        <li>
                          <strong>SKU / Style Code:</strong>{" "}
                          {selectedVariant?.sku ||
                            product.sku ||
                            product.id}
                        </li>

                        <li>
                          <strong>Net Quantity:</strong> 1 N
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ratings and Reviews */}
        <ProductRatingsReviews
          key={
            selectedVariant?._id ||
            product.id ||
            product._id
          }
          variantId={
            selectedVariant?._id ||
            product.variantId ||
            ""
          }
        />

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <section className="mt-10 border-t border-neutral-200 pt-8">
            <div className="mb-6 border-b border-neutral-200 pb-3">
              <h2 className="text-xl font-normal uppercase tracking-[0.14em] text-neutral-900 sm:text-2xl">
                Similar Products
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-8">
              {similarProducts.map((item) => (
                <ProductCard
                  key={item.id || item._id}
                  product={item}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Size Guide Modal */}
      {isSizeGuideOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4">
          <div
            className="fixed inset-0"
            onClick={() => setIsSizeGuideOpen(false)}
          />

          <div className="relative bg-white w-full max-w-lg rounded-none shadow-2xl p-6 z-10">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
              <h3 className="text-base font-bold uppercase tracking-wider text-neutral-900">
                Men's Size Guide
              </h3>

              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(false)}
                className="p-1 text-neutral-500 hover:text-black cursor-pointer"
                aria-label="Close size guide"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="py-4">
              <p className="text-xs text-neutral-500 mb-4">
                Measurements are in inches. For the best fit, measure your chest or waist and choose the corresponding size.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse border border-neutral-200">
                  <thead>
                    <tr className="bg-neutral-100 text-neutral-800">
                      <th className="p-2.5 border border-neutral-200 font-bold">
                        Size
                      </th>
                      <th className="p-2.5 border border-neutral-200 font-bold">
                        Chest (in)
                      </th>
                      <th className="p-2.5 border border-neutral-200 font-bold">
                        Waist (in)
                      </th>
                      <th className="p-2.5 border border-neutral-200 font-bold">
                        Length (in)
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-neutral-200 text-neutral-700">
                    <tr>
                      <td className="p-2.5 border border-neutral-200 font-semibold">
                        S
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        36 - 38
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        28 - 30
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        27.5
                      </td>
                    </tr>

                    <tr className="bg-neutral-50">
                      <td className="p-2.5 border border-neutral-200 font-semibold">
                        M
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        38 - 40
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        31 - 32
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        28.5
                      </td>
                    </tr>

                    <tr>
                      <td className="p-2.5 border border-neutral-200 font-semibold">
                        L
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        41 - 43
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        33 - 34
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        29.5
                      </td>
                    </tr>

                    <tr className="bg-neutral-50">
                      <td className="p-2.5 border border-neutral-200 font-semibold">
                        XL
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        44 - 46
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        35 - 36
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        30.5
                      </td>
                    </tr>

                    <tr>
                      <td className="p-2.5 border border-neutral-200 font-semibold">
                        XXL
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        47 - 49
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        37 - 38
                      </td>
                      <td className="p-2.5 border border-neutral-200">
                        31.5
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200 text-right">
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(false)}
                className="px-5 py-2 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
