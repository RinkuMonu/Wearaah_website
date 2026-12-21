import React from "react";
import { Link } from "react-router-dom";
import { FiPlus, FiShoppingBag } from "react-icons/fi";
import {
  resolveImageUrl,
  handleImageFallback,
  DEFAULT_PLACEHOLDER_LOGO,
  isPlaceholderLogo,
} from "../../utils/resolveImage";

export const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

export const getFirstVariant = (product) => {
  if (!product) return null;

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.find((v) => v?.variantId || v?._id) || null;
  }

  if (product.variantId) {
    return {
      variantId: product.variantId,
      price: Number(product.price ?? product.sellingPrice ?? 0),
      mrp: Number(product.mrp ?? product.price ?? 0),
      size: product.size || "M",
      color: product.color || "Default",
      stock: Number(product.stock ?? 999),
      variantImages:
        product.colorVariants?.[0]?.images || product.productImage || [],
    };
  }

  return null;
};

export const getVariantImage = (variant) => {
  const image = variant?.variantImages?.[0];
  if (typeof image === "string") return image;
  return image?.url || image?.image || image?.path || "";
};

export function getPrimaryProductImage(product) {
  const variant = getFirstVariant(product);
  const cvImage = product?.colorVariants?.[0]?.images?.[0];
  const cvUrl = typeof cvImage === "string" ? cvImage : cvImage?.url || "";

  const image =
    getVariantImage(variant) ||
    cvUrl ||
    (Array.isArray(product?.productImage)
      ? product.productImage[0]
      : product?.productImage);

  return resolveImageUrl(image, DEFAULT_PLACEHOLDER_LOGO);
}

export function formatComboTitle(rawName) {
  if (!rawName || typeof rawName !== "string") return "STYLE COMBO";
  return rawName.replace(/_/g, " ").replace(/\s+/g, " ").trim();
}

export default function ComboCard({ combo, addingId, onAddCombo }) {
  const products = Array.isArray(combo?.products) ? combo.products : [];
  if (products.length < 2) return null;

  const [first, second] = products;
  const firstVariant = getFirstVariant(first);
  const secondVariant = getFirstVariant(second);
  if (!firstVariant || !secondVariant) return null;

  const firstPrice = Number(firstVariant.price || firstVariant.sellingPrice || 0);
  const secondPrice = Number(
    secondVariant.price || secondVariant.sellingPrice || 0
  );
  const originalTotal = firstPrice + secondPrice;

  const adminComboPrice = Number(
    combo?.comboPrice ?? combo?.finalPrice ?? combo?.discountedPrice ?? 0
  );
  const finalPrice =
    adminComboPrice > 0 && adminComboPrice < originalTotal
      ? adminComboPrice
      : originalTotal;
  const savings = originalTotal > finalPrice ? originalTotal - finalPrice : 0;

  const badgeLabel = `${products.length}-PIECE COMBO`;
  const comboTitle = formatComboTitle(combo?.name);

  return (
    <div className="group/combo h-full bg-white border border-neutral-200 rounded-xl flex flex-col p-4 sm:p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      {/* 1. Header Row: Badge (left) + Combo Name (right) */}
      <div className="flex items-center justify-between gap-2 mb-4 min-h-[28px]">
        <span className="shrink-0 inline-block bg-[#102A55] text-white text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded">
          {badgeLabel}
        </span>
        <Link
          to={`/combo/${combo._id}`}
          title={comboTitle}
          className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#102A55] hover:text-red-600 transition-colors truncate text-right"
        >
          {comboTitle}
        </Link>
      </div>

      {/* 2. Paired Products Row */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2.5 flex-1">
        {[first, second].map((product, index) => {
          const variant = index === 0 ? firstVariant : secondVariant;
          const price = Number(variant.price || variant.sellingPrice || 0);
          const imgSrc = getPrimaryProductImage(product);

          return (
            <React.Fragment key={product._id || index}>
              {index === 1 && (
                <div className="self-center flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-neutral-600 shrink-0 transition-all duration-300 group-hover/combo:scale-110 group-hover/combo:rotate-90 group-hover/combo:border-[#102A55] group-hover/combo:text-[#102A55]">
                  <FiPlus size={14} />
                </div>
              )}

              <Link
                to={`/combo/${combo._id}`}
                className="group flex flex-col items-center text-center min-w-0"
              >
                <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-neutral-100 border border-neutral-100">
                  <img
                    src={imgSrc}
                    alt={product.name}
                    loading="lazy"
                    onError={(e) =>
                      handleImageFallback(e, DEFAULT_PLACEHOLDER_LOGO)
                    }
                    className={
                      isPlaceholderLogo(imgSrc)
                        ? "h-full w-full object-contain p-[22%] opacity-30 bg-neutral-100"
                        : "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    }
                  />
                </div>

                <p className="mt-2.5 text-xs font-medium text-neutral-900 line-clamp-2 min-h-[32px] leading-snug group-hover:text-red-600 transition-colors">
                  {product.name}
                </p>

                <p className="text-xs font-semibold text-neutral-600 mt-1">
                  {price > 0 ? `₹${formatINR(price)}` : ""}
                </p>
              </Link>
            </React.Fragment>
          );
        })}
      </div>

      {/* 3. Divider + Consistent Combo Total Section */}
      <div className="mt-4 pt-3.5 border-t border-neutral-200/80 flex items-center justify-between gap-2 min-h-[48px]">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
            Combo Total
          </p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-base sm:text-lg font-bold text-neutral-900">
              {finalPrice > 0 ? `₹${formatINR(finalPrice)}` : "View Prices"}
            </span>
            {originalTotal > finalPrice && (
              <span className="text-xs text-neutral-400 line-through">
                ₹{formatINR(originalTotal)}
              </span>
            )}
          </div>
        </div>

        {savings > 0 && (
          <span className="shrink-0 px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-600 text-[11px] font-bold">
            Save ₹{formatINR(savings)}
          </span>
        )}
      </div>

      {/* 4. Action Buttons Aligned at Bottom */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Link
          to={`/combo/${combo._id}`}
          className="inline-flex items-center justify-center rounded-lg border border-[#102A55] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#102A55] hover:bg-[#F0F5FC] hover:-translate-y-0.5 transition-all duration-300"
        >
          View Combo
        </Link>

        <button
          type="button"
          disabled={addingId === combo._id}
          onClick={() => onAddCombo(combo)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#102A55] hover:bg-[#0A1D3D] text-white px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 cursor-pointer disabled:opacity-60"
        >
          <FiShoppingBag size={13} />
          <span>{addingId === combo._id ? "Adding..." : "Add Combo"}</span>
        </button>
      </div>
    </div>
  );
}
