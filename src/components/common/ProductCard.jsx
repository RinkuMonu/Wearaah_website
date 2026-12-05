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
import { getCartItems, setCartItems } from "../../utils/cartStorage";
import { resolveImageUrl, DEFAULT_PRODUCT_IMAGES } from "../../utils/resolveImage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function getProductImages(product) {
  const defaultCv =
    Array.isArray(product?.colorVariants) && product.colorVariants.length > 0
      ? product.colorVariants.find((c) => c.isDefault) || product.colorVariants[0]
      : null;
  const cvUrls = defaultCv?.images?.map((i) => i.url).filter(Boolean) || [];
  const productImages = Array.isArray(product?.productImage)
    ? product.productImage
    : [product?.productImage];
  const images = Array.isArray(product?.images) ? product.images : [];
  const firstImage =
    product?.front || cvUrls[0] || product?.image || productImages[0] || images[0];
  const fallbackImage = resolveImageUrl(firstImage, DEFAULT_PRODUCT_IMAGES[0]);
  const rawImages = [
    firstImage,
    product?.back || cvUrls[1] || productImages[1] || images[1],
    ...cvUrls,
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
  const wishlistItems = useSelector(selectWishlistItems) || [];
  const [addedAnim, setAddedAnim] = useState(false);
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
      setActiveImageIndex((currentIndex) => (currentIndex + 1) % productImages.length);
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

  const isWishlisted =
    typeof isWishlistedOverride === "boolean"
      ? isWishlistedOverride
      : wishlistItems.some(
          (item) =>
            (item.product?._id || item.productId || item.variant?._id || item.variantId || item._id) === id
        );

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

    try {
      if (isWishlisted) {
        await dispatch(removeFromWishlist({ variantId: id, productId: id })).unwrap();
        toast.success("Removed from wishlist");
      } else {
        await dispatch(addToWishlist({ variantId: id, productId: id })).unwrap();
        toast.success("Added to your wishlist");
      }
    } catch (err) {
      toast.info(isWishlisted ? "Item removed" : "Saved to wishlist");
    }
  };

  const handleQuickAdd = (e) => {
    if (onQuickAddOverride) {
      onQuickAddOverride(e, product);
      return;
    }
    e.preventDefault();
    e.stopPropagation();

    const existing = getCartItems();
    const selectedSize = product.sizes?.[0] || "M";
    const selectedColor = product.colors?.[0] || "Standard";

    const currentIndex = existing.findIndex(
      (item) =>
        (item.productId === id || item.id === id) &&
        item.size === selectedSize &&
        item.color === selectedColor
    );

    if (currentIndex > -1) {
      existing[currentIndex].quantity += 1;
    } else {
      existing.push({
        lineId: `${id}-${selectedSize}-${selectedColor}-${Date.now()}`,
        productId: id,
        id,
        quantity: 1,
        size: selectedSize,
        color: selectedColor,
        price,
        mrp,
        name,
        image: frontImage,
      });
    }

    setCartItems(existing);
    window.dispatchEvent(new Event("cart-updated"));
    setAddedAnim(true);
    toast.success(`Added ${name.slice(0, 24)}... to bag`);
    setTimeout(() => setAddedAnim(false), 1800);
  };

  const handleImageError = (e) => {
    const el = e.currentTarget;
    if (!el.dataset.fallbackTried) {
      el.dataset.fallbackTried = "true";
      // Pick a consistent fallback based on product id
      const idx = Math.abs((id || "").toString().split("").reduce((acc, c) => acc + c.charCodeAt(0), 0)) % DEFAULT_PRODUCT_IMAGES.length;
      el.src = DEFAULT_PRODUCT_IMAGES[idx] || "/images/1.jpg";
    }
  };

  const imageTrack = (
    <div
      className="absolute inset-0 flex transition-transform duration-500 ease-out"
      style={{ transform: `translateX(-${activeImageIndex * 100}%)` }}
    >
      {productImages.map((image, imageIndex) => (
        <img
          key={`${image}-${imageIndex}`}
          src={image}
          alt={imageIndex === 0 ? name : `${name} alternative angle`}
          aria-hidden={imageIndex !== activeImageIndex}
          loading="lazy"
          decoding="async"
          className="h-full w-full shrink-0 object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          onError={handleImageError}
        />
      ))}
    </div>
  );

  if (viewMode === "list") {
    return (
      <div
        className="group relative flex flex-row items-stretch bg-white border border-neutral-200 hover:border-neutral-300 transition-colors overflow-hidden"
        onMouseEnter={handleCardMouseEnter}
        onMouseLeave={handleCardMouseLeave}
      >
        {/* Compact Left Product Image */}
        <Link
          to={linkTo}
          className="relative w-28 sm:w-36 md:w-40 shrink-0 aspect-[3/4] overflow-hidden bg-neutral-100 block"
        >
          {imageTrack}

          {/* Badge */}
          <div className="absolute bottom-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
            {product.isSoldOut ? (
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

        {/* Right Details Column */}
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
                  className="text-xs sm:text-sm md:text-base font-medium text-neutral-900 hover:text-black line-clamp-2 leading-snug transition-colors block"
                  title={name}
                >
                  {name}
                </Link>
              </div>

              {/* Wishlist Button */}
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

          {/* Bottom Pricing & Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-neutral-100">
            <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
              <span className="text-sm sm:text-base font-bold text-[#ED1C24]">
                ₹{CURRENCY_FORMATTER.format(price)}
              </span>
              {mrp > price && (
                <span className="text-xs text-neutral-400 line-through font-normal">
                  ₹{CURRENCY_FORMATTER.format(mrp)}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-xs font-semibold text-red-600">
                  ({discountPercent}% OFF)
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={product.isSoldOut}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                product.isSoldOut
                  ? "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                  : isAdded
                  ? "bg-green-600 text-white"
                  : "bg-black hover:bg-[#ED1C24] text-white"
              }`}
            >
              {isAdded ? (
                <>
                  <FiCheck size={13} />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <FiShoppingBag size={13} strokeWidth={1.6} />
                  <span>{product.isSoldOut ? "Sold Out" : "Add to Bag"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="group relative flex flex-col bg-white"
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
    >
      {/* Image Container */}
      <Link
        to={`/product/${id}`}
        className="relative block w-full aspect-[3/4] overflow-hidden bg-neutral-100"
      >
        {imageTrack}

        {/* Badge: Bottom Left on Image (Matching Killer Jeans) */}
        <div className="absolute bottom-3 left-3 flex flex-col gap-1 z-10 pointer-events-none">
          {product.isSoldOut ? (
            <span className="px-2.5 py-0.5 bg-black text-white text-[10px] font-normal tracking-widest uppercase">
              SOLD OUT
            </span>
          ) : discountPercent > 0 ? (
            <span className="px-2.5 py-0.5 bg-black text-white text-[10px] font-normal tracking-widest uppercase">
              {discountPercent}% OFF
            </span>
          ) : product.isNewArrival ? (
            <span className="px-2.5 py-0.5 bg-black text-white text-[10px] font-normal tracking-widest uppercase">
              NEW
            </span>
          ) : null}
        </div>

        {/* Wishlist Heart: Top Right (Delicate Outline) */}
        <button
          onClick={handleToggleWishlist}
          className="absolute top-3 right-3 p-1.5 text-neutral-600 hover:text-black transition-transform duration-200 hover:scale-110 z-20"
          aria-label="Add to wishlist"
        >
          <FiHeart
            size={18}
            strokeWidth={1.5}
            className={
              isWishlisted
                ? "text-[#ED1C24] fill-[#ED1C24]"
                : "text-neutral-700 hover:text-black"
            }
          />
        </button>

        {/* Quick Add Bag Button: Bottom Right on Image */}
        <button
          onClick={handleQuickAdd}
          className="absolute bottom-3 right-3 w-8 h-8 bg-white/90 hover:bg-white text-neutral-800 hover:text-black flex items-center justify-center shadow-xs transition-all duration-200 z-20 group/btn"
          aria-label="Quick add to bag"
        >
          {addedAnim ? (
            <FiCheck size={14} className="text-[#ED1C24]" />
          ) : (
            <FiShoppingBag size={14} strokeWidth={1.5} />
          )}
        </button>
      </Link>

      {/* Details: Simple, Clean & Elegant (Screenshot 5) */}
      <div className="pt-2.5 pb-2 flex flex-col">
        <Link
          to={`/product/${id}`}
          className="text-[12px] sm:text-[13px] uppercase tracking-wide font-normal text-neutral-800 line-clamp-1 hover:text-black transition-colors mb-1"
          title={name}
        >
          {name}
        </Link>

        <div className="flex items-baseline gap-2">
          <span className="text-[13px] sm:text-[14px] font-normal sm:font-medium text-[#ED1C24]">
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
