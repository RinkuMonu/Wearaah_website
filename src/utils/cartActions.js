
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

/**
 * Resolves a backend variantId for a product.
 */
async function resolveBackendVariantId(
  product,
  preferredColor = "",
  preferredSize = ""
) {
  const pid = String(product?._id || product?.id || "");

  const variants = Array.isArray(product?.rawVariants)
    ? product.rawVariants
    : Array.isArray(product?.variants)
      ? product.variants
      : [];

  const color = normalize(preferredColor);
  const size = normalize(preferredSize);

  const matchingVariant = variants.find((variant) => {
    const variantColor = normalize(
      variant.color || variant.attributes?.color
    );
    const variantSize = normalize(
      variant.size || variant.attributes?.size
    );

    return (
      (!color || variantColor === color) &&
      (!size || variantSize === size)
    );
  });

  if (matchingVariant?._id) {
    return String(matchingVariant._id);
  }

  const directVariantId =
    product?.defaultVariantId ||
    product?.variantId;

  if (directVariantId) {
    return String(directVariantId);
  }

  if (!OBJECT_ID_RE.test(pid)) {
    return "";
  }

  try {
    const response = await api.get(
      `/variant/products/${pid}/variants`
    );

    const list = Array.isArray(response.data?.variants)
      ? response.data.variants
      : Array.isArray(response.data)
        ? response.data
        : [];

    if (!list.length) return "";

    const matched = list.find((variant) => {
      const variantColor = normalize(
        variant.color || variant.attributes?.color
      );
      const variantSize = normalize(
        variant.size || variant.attributes?.size
      );

      return (
        (!color || variantColor === color) &&
        (!size || variantSize === size)
      );
    });

    return matched?._id ? String(matched._id) : "";
  } catch {
    return "";
  }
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

  // Strict stock validation for both guest and logged-in users.
  const currentStock = getValidStock(stock);

  if (qty > currentStock) {
    throw new Error(
      `Only ${currentStock} item(s) available in stock`
    );
  }

  // Logged-in user -> backend cart
  if (user && dispatch) {
    const resolvedVariantId =
      variantId ||
      (await resolveBackendVariantId(product, color, size));

    if (!resolvedVariantId) {
      throw new Error(
        "Could not find the selected product variant."
      );
    }

    const existingBackendItem = (reduxCartItems || []).find(
      (item) =>
        String(item.variant?._id || item.variantId || "") ===
        String(resolvedVariantId)
    );

    const existingQty = Number(
      existingBackendItem?.quantity || 0
    );

    const backendStock =
      existingBackendItem?.variant?.stock ?? currentStock;

    const validatedBackendStock = getValidStock(backendStock);

    if (existingQty + qty > validatedBackendStock) {
      const remaining = Math.max(
        0,
        validatedBackendStock - existingQty
      );

      throw new Error(
        remaining > 0
          ? `Only ${remaining} item(s) can be added. ${existingQty} already in your cart.`
          : "Maximum available stock is already in your cart."
      );
    }

    await dispatch(
      addToCart({
        variantId: resolvedVariantId,
        quantity: qty,
      })
    ).unwrap();

    return {
      ok: true,
      mode: "api",
      variantId: resolvedVariantId,
    };
  }

  // Guest user -> localStorage cart
  const existing = getCartItems();

  const existingIndex = existing.findIndex(
    (item) =>
      (variantId && item.variantId === variantId) ||
      (
        (item.productId === pid || item.id === pid) &&
        item.size === size &&
        item.color === color
      )
  );

  const existingQty =
    existingIndex > -1
      ? Number(existing[existingIndex].quantity || 0)
      : 0;

  if (existingQty + qty > currentStock) {
    const remaining = Math.max(
      0,
      currentStock - existingQty
    );

    throw new Error(
      remaining > 0
        ? `Only ${remaining} item(s) can be added. ${existingQty} already in your cart.`
        : "Maximum available stock is already in your cart."
    );
  }

  if (existingIndex > -1) {
    existing[existingIndex].quantity = existingQty + qty;
    existing[existingIndex].stock = currentStock;

    if (variantId) {
      existing[existingIndex].variantId = variantId;
    }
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
