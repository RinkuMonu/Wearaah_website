
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiShoppingBag, FiCheck } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  addToWishlist,
  removeFromWishlist,
  selectWishlistItems,
} from "../../features/Wishlist/wishlistSlice";
import { useAuth } from "../service/AuthContext";
import { addProductToCart } from "../../utils/cartActions";
import {
  resolveImageUrl,
  DEFAULT_PLACEHOLDER_LOGO,
  isPlaceholderLogo,
  handleImageFallback,
} from "../../utils/resolveImage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function getProductImages(product) {
  const cvImages = Array.isArray(product?.colorVariants)
    ? product.colorVariants.flatMap((cv) =>
      (cv?.images || [])
        .slice()
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((img) => img?.url || img)
    )
    : [];

  const productImages = Array.isArray(product?.productImage)
    ? product.productImage
    : [product?.productImage];

  const images = Array.isArray(product?.images) ? product.images : [];

  const firstImage =
    product?.front || product?.image || cvImages[0] || productImages[0] || images[0];

  const fallbackImage = resolveImageUrl(firstImage, DEFAULT_PLACEHOLDER_LOGO);

  const rawImages = [
    firstImage,
    product?.back || cvImages[1] || productImages[1] || images[1],
    ...cvImages,
    ...productImages,
    ...images,
  ];

  const resolvedImages = [
    ...new Set(
      rawImages
        .filter((image) => typeof image === "string" && image.trim())
        .map((image) => resolveImageUrl(image, fallbackImage))
    ),
  ];

  return resolvedImages.length ? resolvedImages : [fallbackImage];
}

const ProductCard = React.memo(function ProductCard({
  product,
  viewMode = "grid",
  detailUrl,
  badgeText,
  badgeClassName = "bg-black text-white",
  isWishlistedOverride,
  isAddedOverride,
  onToggleWishlistOverride,
  onQuickAddOverride,
}) {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const EMPTY_ARRAY_REF = React.useMemo(() => [], []);
  const wishlistItems = useSelector(selectWishlistItems) ?? EMPTY_ARRAY_REF;
  const reduxCartItems = useSelector((state) => state.cart?.cartItems) ?? EMPTY_ARRAY_REF;
  const [addedAnim, setAddedAnim] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const id = product?.id || product?._id;
  const productImages = getProductImages(product);

  useEffect(() => {
    setActiveImageIndex(0);
    setIsCardHovered(false);
  }, [id]);

  useEffect(() => {
    if (!isCardHovered || productImages.length < 2) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveImageIndex(
        (currentIndex) => (currentIndex + 1) % productImages.length
      );
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isCardHovered, productImages.length]);

  if (!product) return null;

  const linkTo = detailUrl || `/product/${id}`;
  const name = product.name || "Contemporary Style";

  const price = Number(product.price || product.startingPrice || 0);
  const mrp = Number(product.originalPrice || product.mrp || 0);

  const discountPercent =
    product.discountPercent ||
    (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);

  const frontImage = productImages[0];

  // Check whether product is out of stock
  const isSoldOut =
    product.isSoldOut === true ||
    (product.stock != null && Number(product.stock) <= 0) ||
    (product.totalStock != null && Number(product.totalStock) <= 0) ||
    (Array.isArray(product.variants) &&
      product.variants.length > 0 &&
      product.variants.every((variant) => Number(variant.stock || 0) <= 0));

  const handleCardMouseEnter = () => {
    if (
      productImages.length > 1 &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      setActiveImageIndex(1);
      setIsCardHovered(true);
    }
  };

  const handleCardMouseLeave = () => {
    setIsCardHovered(false);
    setActiveImageIndex(0);
  };

  const matchedWishlistItem = wishlistItems.find(
    (item) =>
      (item.product?._id ||
        item.productId ||
        item.variant?._id ||
        item.variantId ||
        item._id) === id
  );

  const isWishlisted =
    typeof isWishlistedOverride === "boolean"
      ? isWishlistedOverride
      : Boolean(matchedWishlistItem);

  const isAdded =
    typeof isAddedOverride === "boolean" ? isAddedOverride : addedAnim;

  const handleToggleWishlist = async (e) => {
    if (onToggleWishlistOverride) {
      onToggleWishlistOverride(e, product);
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.info("Please sign in to save items to your wishlist");
      return;
    }

    const resolvedVariantId =
      matchedWishlistItem?.variant?._id ||
      matchedWishlistItem?.variantId ||
      product?.defaultVariantId ||
      product?.variantId ||
      product?.variants?.[0]?._id ||
      id;

    try {
      if (isWishlisted) {
        await dispatch(
          removeFromWishlist({
            variantId: resolvedVariantId,
            productId: id,
          })
        ).unwrap();

        toast.success("Removed from wishlist");
      } else {
        await dispatch(
          addToWishlist({
            variantId: resolvedVariantId,
            productId: id,
          })
        ).unwrap();

        toast.success("Added to your wishlist");
      }
    } catch (err) {
      toast.error(
        typeof err === "string"
          ? err
          : err?.message || "Failed to update wishlist"
      );
    }
  };

  const handleQuickAdd = async (e) => {
    if (onQuickAddOverride) {
      if (isSoldOut) {
        e.preventDefault();
        e.stopPropagation();
        toast.error("This product is out of stock");
        return;
      }

      onQuickAddOverride(e, product);
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    // Prevent adding out-of-stock products
    if (isSoldOut) {
      toast.error("This product is out of stock");
      return;
    }

    const selectedSize = product.sizes?.[0] || "M";
    const selectedColor = product.colors?.[0] || "Standard";

    setIsAdding(true);
    try {
      await addProductToCart({
        product,
        quantity: 1,
        size: selectedSize,
        color: selectedColor,
        price,
        mrp,
        name,
        image: frontImage,
        stock: product.stock ?? null,
        user,
        dispatch,
        reduxCartItems,
      });

      setAddedAnim(true);
      toast.success(`Added ${name.slice(0, 24)}... to bag`);

      setTimeout(() => setAddedAnim(false), 1800);
    } catch (err) {
      toast.error(err?.message || "Failed to add item to bag");
    } finally {
      setIsAdding(false);
    }
  };

  const handleImageError = (e) => {
    handleImageFallback(e, DEFAULT_PLACEHOLDER_LOGO);
  };

  const imageTrack = (
    <div
      className="absolute inset-0 flex transition-transform duration-500 ease-out"
      style={{ transform: `translateX(-${activeImageIndex * 100}%)` }}
    >
      {productImages.map((image, imageIndex) => {
        const shouldRenderImage =
          imageIndex === 0 || isCardHovered || activeImageIndex > 0;
        const isLogo = isPlaceholderLogo(image);

        return shouldRenderImage ? (
          <img
            key={`${image}-${imageIndex}`}
            src={image}
            alt={
              imageIndex === 0 ? name : `${name} alternative angle`
            }
            aria-hidden={imageIndex !== activeImageIndex}
            loading={imageIndex === 0 ? "lazy" : "eager"}
            fetchPriority={imageIndex === 0 ? "auto" : "low"}
            decoding="async"
            className={
              isLogo
                ? "h-full w-full shrink-0 object-contain p-[22%] opacity-30 bg-neutral-100"
                : "h-full w-full shrink-0 object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            }
            onError={handleImageError}
          />
        ) : (
          <div
            key={`${image}-${imageIndex}`}
            aria-hidden="true"
            className="h-full w-full shrink-0 bg-neutral-100"
          />
        );
      })}
    </div>
  );

  // LIST VIEW
  if (viewMode === "list") {
    return (
      <div
        className="group relative flex flex-row items-stretch bg-white border border-neutral-200 hover:border-neutral-300 transition-colors overflow-hidden"
        onMouseEnter={handleCardMouseEnter}
        onMouseLeave={handleCardMouseLeave}
      >
        <Link
          to={linkTo}
          className="relative w-28 sm:w-36 md:w-40 shrink-0 aspect-[3/4] overflow-hidden bg-neutral-100 block"
        >
          {imageTrack}

          <div className="absolute bottom-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
            {isSoldOut ? (
              <span className="px-2 py-0.5 bg-black text-white text-[9px] sm:text-[10px] font-normal tracking-widest uppercase">
                SOLD OUT
              </span>
            ) : badgeText ? (
              <span className={`px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase ${badgeClassName}`}>
                {badgeText}
              </span>
            ) : discountPercent > 0 ? (
              <span className="px-2 py-0.5 bg-black text-white text-[9px] sm:text-[10px] font-normal tracking-widest uppercase">
                {discountPercent}% OFF
              </span>
            ) : product.isNewArrival ? (
              <span className="px-2 py-0.5 bg-black text-white text-[9px] sm:text-[10px] font-normal tracking-widest uppercase">
                NEW
              </span>
            ) : null}
          </div>
        </Link>

        <div className="flex-1 min-w-0 p-3.5 sm:p-5 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {(product.categoryLabel || product.brand) && (
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-neutral-400 truncate mb-0.5">
                    {product.categoryLabel || product.brand}
                  </p>
                )}

                <Link
                  to={linkTo}
                  className="text-xs sm:text-sm md:text-base font-medium text-[#102A55] hover:text-[#0A1D3D] line-clamp-2 leading-snug transition-colors block"
                  title={name}
                >
                  {name}
                </Link>
              </div>

              <button
                type="button"
                onClick={handleToggleWishlist}
                className="shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-neutral-200 bg-white hover:border-black flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Add to wishlist"
              >
                <FiHeart
                  size={15}
                  strokeWidth={1.6}
                  className={
                    isWishlisted
                      ? "text-[#ED1C24] fill-[#ED1C24]"
                      : "text-neutral-700 hover:text-black"
                  }
                />
              </button>
            </div>

            {product.description && (
              <p className="hidden sm:line-clamp-2 text-xs text-neutral-500 mt-1.5 leading-relaxed">
                {product.description}
              </p>
            )}

            {Array.isArray(product.sizes) && product.sizes.length > 0 && (
              <p className="text-[11px] text-neutral-500 mt-1.5 truncate">
                <span className="font-medium text-neutral-700">Sizes:</span>{" "}
                {product.sizes.slice(0, 6).join(", ")}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-neutral-100">
            <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
              <span className="text-sm sm:text-base font-bold text-[#D62828]">
                ₹{CURRENCY_FORMATTER.format(price)}
              </span>

              {mrp > price && (
                <span className="text-xs text-neutral-400 line-through font-normal">
                  ₹{CURRENCY_FORMATTER.format(mrp)}
                </span>
              )}

              {discountPercent > 0 && (
                <span className="text-xs font-semibold text-[#D62828]">
                  ({discountPercent}% OFF)
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={isSoldOut || isAdding}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-medium uppercase tracking-wider transition-all duration-200 ${isSoldOut
                ? "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                : isAdded
                  ? "bg-emerald-600 text-white scale-[1.02]"
                  : "bg-[#102A55] hover:bg-[#0A1D3D] text-white cursor-pointer active:scale-95"
              }`}
            >
              {isAdding ? (
                <>
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Adding...</span>
                </>
              ) : isAdded ? (
                <>
                  <FiCheck size={13} />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <FiShoppingBag size={13} strokeWidth={1.6} />
                  <span>{isSoldOut ? "Sold Out" : "Add to Bag"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GRID VIEW
  return (
    <div
      className="group relative flex flex-col bg-white border border-[#EAEAEA] rounded-lg overflow-hidden transition-all duration-300 hover:border-[#D0D0CC]"
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
    >
      <Link
        to={linkTo}
        className="relative block w-full aspect-[3/4] overflow-hidden bg-[#F7F6F2]"
      >
        {imageTrack}

        <div className="absolute bottom-3 left-3 flex flex-col gap-1 z-10 pointer-events-none">
          {isSoldOut ? (
            <span className="px-2.5 py-0.5 bg-black text-white text-[10px] font-normal tracking-widest uppercase">
              SOLD OUT
            </span>
          ) : discountPercent > 0 ? (
            <span className="px-2.5 py-0.5 bg-[#D62828] text-white text-[10px] font-medium tracking-widest uppercase transition-transform duration-300 group-hover:scale-105">
              {discountPercent}% OFF
            </span>
          ) : product.isNewArrival ? (
            <span className="px-2.5 py-0.5 bg-[#102A55] text-white text-[10px] font-medium tracking-widest uppercase">
              NEW
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleToggleWishlist}
          className="absolute top-3 right-3 p-1.5 text-neutral-600 hover:text-black transition-transform duration-200 hover:scale-110 active:scale-95 z-20"
          aria-label="Add to wishlist"
        >
          <FiHeart
            size={18}
            strokeWidth={1.5}
            className={`transition-all duration-250 ${
              isWishlisted
                ? "text-[#D62828] fill-[#D62828] scale-110"
                : "text-neutral-700 hover:text-[#102A55]"
            }`}
          />
        </button>

        {/* Quick Add Button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isSoldOut || isAdding}
          className={`absolute bottom-3 right-3 w-8 h-8 flex items-center justify-center rounded-sm shadow-xs transition-all duration-250 z-20 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 ${isSoldOut
            ? "bg-neutral-300 text-neutral-500 cursor-not-allowed"
            : isAdded
            ? "bg-emerald-600 text-white !opacity-100 !translate-y-0"
            : "bg-white/95 hover:bg-[#102A55] text-[#102A55] hover:text-white cursor-pointer"
            }`}
          aria-label={isSoldOut ? "Sold out" : "Quick add to bag"}
        >
          {isSoldOut ? (
            <span className="text-[8px] font-semibold">OUT</span>
          ) : isAdding ? (
            <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : addedAnim ? (
            <FiCheck size={14} />
          ) : (
            <FiShoppingBag size={14} strokeWidth={1.5} />
          )}
        </button>
      </Link>

      <div className="px-3.5 sm:px-4 pt-3 pb-3.5 flex flex-col gap-1.5 min-w-0">
        <Link
          to={linkTo}
          className="block w-full truncate text-[12px] sm:text-[13px] uppercase tracking-wide font-semibold leading-snug text-[#102A55] hover:text-[#1D4ED8] transition-colors"
          title={name}
        >
          {name}
        </Link>

        <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 min-w-0">
          <span className="text-[13px] sm:text-[14px] font-semibold text-[#D62828]">
            ₹{CURRENCY_FORMATTER.format(price)}
          </span>

          {mrp > price && (
            <span className="text-[11px] sm:text-xs text-neutral-400 line-through font-normal">
              ₹{CURRENCY_FORMATTER.format(mrp)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});

export default ProductCard;
