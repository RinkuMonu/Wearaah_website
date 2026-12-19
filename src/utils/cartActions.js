import api from "../components/service/axios";
import { addToCart } from "../features/Cart/cartSlice";
import {
  CART_UPDATED_EVENT,
  getCartItems,
  setCartItems,
} from "./cartStorage";

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

const normalize = (value) =>
  String(value ?? "").trim().toLowerCase();

const getValidStock = (stock) => {
  if (stock === null || stock === undefined || stock === "") {
    throw new Error("Stock information unavailable. Please try again.");
  }

  const parsedStock = Number(stock);

  if (!Number.isFinite(parsedStock) || parsedStock <= 0) {
    throw new Error("Sorry! This product is currently out of stock.");
  }

  return parsedStock;
};

function findMatchingVariant(variants, preferredColor = "", preferredSize = "") {
  if (!Array.isArray(variants) || variants.length === 0) return null;
  const color = normalize(preferredColor);
  const size = normalize(preferredSize);

  // 1. Exact match on both color and size (prefer in-stock)
  const exactInStock = variants.find((v) => {
    const vc = normalize(v.color || v.attributes?.color);
    const vs = normalize(v.size || v.attributes?.size);
    const s = Number(v.stock ?? 0);
    return (!color || vc === color) && (!size || vs === size) && s > 0;
  });
  if (exactInStock) return exactInStock;

  const exactAny = variants.find((v) => {
    const vc = normalize(v.color || v.attributes?.color);
    const vs = normalize(v.size || v.attributes?.size);
    return (!color || vc === color) && (!size || vs === size);
  });
  if (exactAny) return exactAny;

  // 2. Match on size only (prefer in-stock)
  if (size) {
    const sizeMatch =
      variants.find(
        (v) =>
          normalize(v.size || v.attributes?.size) === size &&
          Number(v.stock ?? 0) > 0
      ) ||
      variants.find((v) => normalize(v.size || v.attributes?.size) === size);
    if (sizeMatch) return sizeMatch;
  }

  // 3. Fallback to first in-stock variant, or first variant
  return variants.find((v) => Number(v.stock ?? 0) > 0) || variants[0];
}

async function fetchLiveVariantsForProduct(pid) {
  if (!OBJECT_ID_RE.test(pid)) return { variants: [], product: null };

  try {
    const response = await api.get(`/variant/products/${pid}/variants`);
    const list = Array.isArray(response.data?.variants)
      ? response.data.variants
      : Array.isArray(response.data)
        ? response.data
        : [];
    if (list.length > 0) {
      return { variants: list, product: null };
    }
  } catch {
    // Fallback to /product/:id below
  }

  try {
    const prodRes = await api.get(`/product/${pid}`);
    const p = prodRes.data?.product || null;
    const list = Array.isArray(prodRes.data?.variants)
      ? prodRes.data.variants
      : Array.isArray(p?.variants)
        ? p.variants
        : [];
    return { variants: list, product: p };
  } catch {
    return { variants: [], product: null };
  }
}

/**
 * Resolves live variantId and stock from embedded variants or backend API.
 */
async function resolveVariantAndStock(
  product,
  preferredColor = "",
  preferredSize = "",
  passedVariantId = "",
  passedStock = null
) {
  const pid = String(product?._id || product?.id || "");
  const embeddedVariants = Array.isArray(product?.rawVariants)
    ? product.rawVariants
    : Array.isArray(product?.variants)
      ? product.variants
      : [];

  let matchedVariant = passedVariantId
    ? embeddedVariants.find(
        (v) => String(v?._id || v?.variantId) === String(passedVariantId)
      )
    : findMatchingVariant(embeddedVariants, preferredColor, preferredSize);

  let resolvedVariantId =
    passedVariantId ||
    (matchedVariant?._id ? String(matchedVariant._id) : "") ||
    (matchedVariant?.variantId ? String(matchedVariant.variantId) : "") ||
    String(product?.defaultVariantId || product?.variantId || "");

  let resolvedStock =
    matchedVariant?.stock !== undefined && matchedVariant?.stock !== null
      ? matchedVariant.stock
      : passedStock !== undefined && passedStock !== null && passedStock !== ""
        ? passedStock
        : product?.stock;

  // Fetch live inventory from backend whenever variantId or stock is missing
  if (
    (!resolvedVariantId ||
      resolvedStock === null ||
      resolvedStock === undefined ||
      resolvedStock === "") &&
    OBJECT_ID_RE.test(pid)
  ) {
    const { variants: liveVariants, product: liveProduct } =
      await fetchLiveVariantsForProduct(pid);

    if (liveVariants.length > 0) {
      matchedVariant = passedVariantId
        ? liveVariants.find(
            (v) => String(v?._id || v?.variantId) === String(passedVariantId)
          ) || findMatchingVariant(liveVariants, preferredColor, preferredSize)
        : findMatchingVariant(liveVariants, preferredColor, preferredSize);

      if (matchedVariant) {
        resolvedVariantId = String(
          matchedVariant._id || matchedVariant.variantId || resolvedVariantId || ""
        );
        if (matchedVariant.stock !== undefined && matchedVariant.stock !== null) {
          resolvedStock = matchedVariant.stock;
        }
      }
    }

    if (
      (resolvedStock === null ||
        resolvedStock === undefined ||
        resolvedStock === "") &&
      liveProduct?.stock !== undefined &&
      liveProduct?.stock !== null
    ) {
      resolvedStock = liveProduct.stock;
    }
  }

  return {
    variantId: resolvedVariantId,
    stock: resolvedStock,
    matchedVariant,
  };
}

/**
 * Adds a product to backend cart or guest localStorage.
 */
export async function addProductToCart({
  product,
  variantId = "",
  quantity = 1,
  size = "M",
  color = "Standard",
  price = 0,
  mrp = 0,
  name = "Product",
  image = "",
  stock = null,
  user = null,
  dispatch = null,
  reduxCartItems = [],
}) {
  const pid = String(product?.id || product?._id || "");
  const qty = Math.max(1, Number(quantity || 1));

  if (!pid) {
    throw new Error("Product information is missing.");
  }

  if (!Number.isFinite(qty)) {
    throw new Error("Please enter a valid quantity.");
  }

  // Resolve live variant & stock before validating
  const resolved = await resolveVariantAndStock(
    product,
    color,
    size,
    variantId,
    stock
  );

  const currentStock = getValidStock(resolved.stock);
  const effectiveVariantId = resolved.variantId;
  const effectiveSize =
    resolved.matchedVariant?.size ||
    resolved.matchedVariant?.attributes?.size ||
    size;
  const effectiveColor =
    resolved.matchedVariant?.color ||
    resolved.matchedVariant?.attributes?.color ||
    color;
  const effectivePrice = Number(
    resolved.matchedVariant?.price ??
      resolved.matchedVariant?.sellingPrice ??
      price ??
      0
  );
  const effectiveMrp = Number(
    resolved.matchedVariant?.mrp ?? mrp ?? effectivePrice
  );

  if (qty > currentStock) {
    throw new Error(`Only ${currentStock} item(s) available in stock`);
  }

  // Logged-in user -> backend cart
  if (user && dispatch) {
    if (!effectiveVariantId) {
      throw new Error("Could not find the selected product variant.");
    }

    const existingLoggedInQty = Array.isArray(reduxCartItems)
      ? reduxCartItems
          .filter(
            (item) =>
              String(item.variant?._id || item.variantId || "") ===
              String(effectiveVariantId)
          )
          .reduce((sum, item) => sum + Number(item.quantity || 0), 0)
      : 0;

    if (existingLoggedInQty + qty > currentStock) {
      throw new Error(`Only ${currentStock} item(s) available in stock`);
    }

    await dispatch(
      addToCart({
        variantId: effectiveVariantId,
        quantity: qty,
      })
    ).unwrap();

    return {
      ok: true,
      mode: "api",
      variantId: effectiveVariantId,
    };
  }

  // Guest user -> localStorage cart
  const existing = getCartItems();

  const existingIndex = existing.findIndex(
    (item) =>
      (effectiveVariantId && item.variantId === effectiveVariantId) ||
      ((item.productId === pid || item.id === pid) &&
        item.size === effectiveSize &&
        item.color === effectiveColor)
  );

  const existingQty =
    existingIndex > -1 ? Number(existing[existingIndex].quantity || 0) : 0;

  if (existingQty + qty > currentStock) {
    throw new Error(`Only ${currentStock} item(s) available in stock`);
  }

  if (existingIndex > -1) {
    existing[existingIndex].quantity = existingQty + qty;
    existing[existingIndex].stock = currentStock;

    if (effectiveVariantId) {
      existing[existingIndex].variantId = effectiveVariantId;
    }
  } else {
    existing.push({
      lineId: `${pid}-${effectiveSize}-${effectiveColor}-${Date.now()}`,
      productId: pid,
      id: pid,
      ...(effectiveVariantId ? { variantId: effectiveVariantId } : {}),
      quantity: qty,
      size: effectiveSize,
      color: effectiveColor,
      price: effectivePrice,
      mrp: effectiveMrp,
      name,
      image,
      stock: currentStock,
    });
  }

  setCartItems(existing);
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));

  return {
    ok: true,
    mode: "guest",
  };
}
