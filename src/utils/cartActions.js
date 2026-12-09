import api from "../components/service/axios";
import { addToCart } from "../features/Cart/cartSlice";
import {
  CART_UPDATED_EVENT,
  getCartItems,
  setCartItems,
} from "./cartStorage";

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

/**
 * Resolves a backend variantId for a product, fetching variants if needed.
 */
async function resolveBackendVariantId(product, preferredColor = "", preferredSize = "") {
  const direct =
    product?.defaultVariantId ||
    product?.variantId ||
    product?.variants?.[0]?._id ||
    product?.rawVariants?.[0]?._id;
  if (direct) return String(direct);

  const pid = String(product?._id || product?.id || "");
  if (!OBJECT_ID_RE.test(pid)) return "";

  try {
    const res = await api.get(`/variant/products/${pid}/variants`);
    const list = Array.isArray(res.data?.variants)
      ? res.data.variants
      : Array.isArray(res.data)
      ? res.data
      : [];
    if (list.length === 0) return "";

    const norm = (v) => String(v ?? "").trim().toLowerCase();
    const targetColor = norm(preferredColor);
    const targetSize = norm(preferredSize);

    const match =
      list.find(
        (v) =>
          Number(v.stock ?? 1) > 0 &&
          (!targetColor || norm(v.color || v.attributes?.color) === targetColor) &&
          (!targetSize || norm(v.size || v.attributes?.size) === targetSize)
      ) ||
      list.find((v) => Number(v.stock ?? 1) > 0) ||
      list[0];

    return match?._id ? String(match._id) : "";
  } catch {
    return "";
  }
}

/**
 * Adds a product to either the backend cart (when logged in) or localStorage (when guest).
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

  if (user && dispatch) {
    const resolvedVariantId =
      variantId || (await resolveBackendVariantId(product, color, size));

    if (!resolvedVariantId) {
      throw new Error("Could not find an available product variant to add to cart.");
    }

    const existingBackendItem = (reduxCartItems || []).find(
      (item) =>
        String(item.variant?._id || item.variantId || "") ===
        String(resolvedVariantId)
    );
    const existingQty = Number(existingBackendItem?.quantity || 0);
    const backendStock = existingBackendItem?.variant?.stock ?? stock;

    if (
      backendStock !== null &&
      backendStock !== undefined &&
      existingQty + qty > Number(backendStock)
    ) {
      const remaining = Math.max(0, Number(backendStock) - existingQty);
      throw new Error(
        remaining > 0
          ? `Only ${backendStock} item(s) available in stock (${existingQty} already in cart)`
          : `Maximum available stock (${backendStock}) already in cart`
      );
    }

    await dispatch(
      addToCart({ variantId: resolvedVariantId, quantity: qty })
    ).unwrap();

    return { ok: true, mode: "api", variantId: resolvedVariantId };
  }

  // Guest user -> localStorage
  const existing = getCartItems();
  const existingIndex = existing.findIndex(
    (item) =>
      (variantId && item.variantId === variantId) ||
      ((item.productId === pid || item.id === pid) &&
        item.size === size &&
        item.color === color)
  );

  const existingQty =
    existingIndex > -1 ? Number(existing[existingIndex].quantity || 0) : 0;

  if (stock !== null && stock !== undefined && existingQty + qty > Number(stock)) {
    const remaining = Math.max(0, Number(stock) - existingQty);
    throw new Error(
      remaining > 0
        ? `Only ${stock} item(s) available in stock (${existingQty} already in cart)`
        : `Maximum available stock (${stock}) already in cart`
    );
  }

  if (existingIndex > -1) {
    existing[existingIndex].quantity = existingQty + qty;
    if (stock !== null && stock !== undefined) existing[existingIndex].stock = stock;
    if (variantId) existing[existingIndex].variantId = variantId;
  } else {
    existing.push({
      lineId: `${pid}-${size}-${color}-${Date.now()}`,
      productId: pid,
      id: pid,
      ...(variantId ? { variantId } : {}),
      quantity: qty,
      size,
      color,
      price,
      mrp,
      name,
      image,
      ...(stock !== null && stock !== undefined ? { stock } : {}),
    });
  }

  setCartItems(existing);
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  return { ok: true, mode: "guest" };
}
