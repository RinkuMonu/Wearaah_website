
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";

import {
  CART_UPDATED_EVENT,
  getCartItems,
  setCartItems,
} from "../../utils/cartStorage";
import LoginModal from "./Login";
import { useAuth } from "../service/AuthContext";
import api from "../service/axios";
import { FiCheck } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCartItems,
  removeFromCart,
  incrementDecrementItemQuantity,
  optimisticallyRemoveCartItem,
  restoreCartItem,
} from "../../features/Cart/cartSlice";
import YouMayAlsoLike from "../cart/YouMayAlsoLike";
import { handleImageFallback } from "../../utils/resolveImage";

export default function CartOffCanvas({
  isOpen,
  onClose,
  isFullPage = false,
}) {
  const dispatch = useDispatch();

  const {
    cartItems: reduxCartItems,
    status,
    grandTotal,
  } = useSelector((state) => state.cart);

  const { loginOpen, setLoginOpen, user } = useAuth();
  const navigate = useNavigate();

  const [toast, setToast] = useState(null);
  const [localCartItems, setLocalCartItems] = useState([]);

  // Coupon states
  const [coupon, setCoupon] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Extract size from variant name
  const extractSizeFromVariant = (variantName) => {
    if (!variantName) return "M";

    const sizeMatch = variantName.match(/\b(S|M|L|XL|XXL|XS)\b/i);

    return sizeMatch ? sizeMatch[0].toUpperCase() : "M";
  };

  // Extract color from variant name
  const extractColorFromVariant = (variantName) => {
    if (!variantName) return "Black";

    const colors = [
      "Black",
      "Blue",
      "Red",
      "Green",
      "White",
      "Gray",
      "Brown",
    ];

    const foundColor = colors.find((color) =>
      variantName.toLowerCase().includes(color.toLowerCase())
    );

    return foundColor || "Black";
  };

  // Resolve cart image URL
  const resolveCartImageUrl = (img) => {
    if (!img) return "/images/placeholder.png";

    if (img.startsWith("http")) return img;

    if (img.startsWith("/uploads")) {
      const base = (import.meta.env.VITE_BASE_URL || "")
        .replace(/\/api\/?$/, "")
        .replace(/\/+$/, "");

      return `${base}${img}`;
    }

    return img.startsWith("/") ? img : `/${img}`;
  };

  // Get stock from item
  const getItemStock = (item) => {
    if (user && item.variant) {
      return item.variant.stock ?? 0;
    }

    return item.stock ?? 999;
  };

  // Normalize guest cart items
  const normalizeGuestItems = (items) => {
    if (!items || !Array.isArray(items)) return [];

    return items.map((item, index) => ({
      lineId:
        item.lineId ||
        `${item.productId || item.id || "guest-item"}-${item.size || "M"}-${item.color || "Black"}-${index}`,
      id: item.id || item.productId,
      productId: item.productId || item.id,
      variantId: item.variantId,
      quantity: Number(item.quantity || 1),
      name: item.name || "Product",
      price: item.price || 0,
      mrp: item.mrp || 0,
      image: item.image || "/placeholder-image.jpg",
      size: item.size || "M",
      color: item.color || "Black",
      stock: item.stock ?? 999,
    }));
  };

  // Load guest cart
  useEffect(() => {
    if (!user && isOpen) {
      const savedCart = getCartItems();

      setLocalCartItems(normalizeGuestItems(savedCart));
    }
  }, [user, isOpen]);

  // Fetch logged-in user's cart
  useLayoutEffect(() => {
    if (user && isOpen) {
      dispatch(fetchCartItems());
    }
  }, [user, isOpen, dispatch]);

  // Sync guest cart with localStorage
  useEffect(() => {
    const syncCart = () => {
      if (!user && isOpen) {
        const savedCart = getCartItems();

        setLocalCartItems(normalizeGuestItems(savedCart));
      }
    };

    if (isOpen && !user) syncCart();

    window.addEventListener(CART_UPDATED_EVENT, syncCart);
    window.addEventListener("storage", syncCart);

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, [isOpen, user]);

  // Update guest cart
  const updateGuestCart = (updatedItems) => {
    const itemsToStore = updatedItems.map((item) => ({
      variantId: item.variantId,
      productId: item.productId,
      quantity: item.quantity,
      name: item.name,
      price: item.price,
      mrp: item.mrp,
      image: item.image,
      size: item.size,
      color: item.color,
      lineId: item.lineId,
      stock: item.stock,
    }));

    setCartItems(itemsToStore);
    setLocalCartItems(updatedItems);

    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  };

  // Remove item from cart
  const removeItem = (
    productId,
    variantId,
    lineId,
    optimisticItem = null
  ) => {
    if (user) {
      const optimisticIndex = optimisticItem
        ? reduxCartItems.indexOf(optimisticItem)
        : -1;

      if (optimisticItem) {
        dispatch(optimisticallyRemoveCartItem({ variantId }));
      }

      dispatch(removeFromCart({ productId: variantId }))
        .unwrap()
        .then(() => {
          setToast({
            type: "success",
            message: "Item removed from cart",
          });

          setTimeout(() => setToast(null), 3000);
        })
        .catch((error) => {
          if (optimisticItem) {
            dispatch(
              restoreCartItem({
                item: optimisticItem,
                index: optimisticIndex,
              })
            );
          }

          setToast({
            type: "error",
            message: error?.message || "Failed to remove item",
          });

          setTimeout(() => setToast(null), 3000);
        });
    } else {
      const targetKey = lineId || variantId;

      const updatedItems = localCartItems.filter(
        (item) => (item.lineId || item.variantId) !== targetKey
      );

      updateGuestCart(updatedItems);

      setToast({
        type: "success",
        message: "Item removed from cart",
      });

      setTimeout(() => setToast(null), 3000);
    }
  };

  // Increase quantity
  const increaseQty = (productId, variantId, lineId) => {
    if (user) {
      const currentItem = reduxCartItems.find(
        (item) =>
          item.variant?._id === variantId ||
          item.variantId === variantId
      );

      const currentStock = currentItem?.variant?.stock ?? 0;
      const currentQuantity = currentItem?.quantity || 0;

      if (currentStock === 0) {
        setToast({
          type: "error",
          message: "This item is out of stock",
        });

        setTimeout(() => setToast(null), 3000);
        return;
      }

      if (currentQuantity >= currentStock) {
        setToast({
          type: "error",
          message: `Only ${currentStock} item(s) available in stock`,
        });

        setTimeout(() => setToast(null), 3000);
        return;
      }

      const newQuantity = currentQuantity + 1;

      dispatch(
        incrementDecrementItemQuantity({
          variantId,
          quantity: newQuantity,
        })
      )
        .unwrap()
        .catch((error) => {
          setToast({
            type: "error",
            message: error?.message || "Failed to update quantity",
          });

          setTimeout(() => setToast(null), 3000);
        });
    } else {
      const targetKey = lineId || variantId;

      const currentItem = localCartItems.find(
        (item) => (item.lineId || item.variantId) === targetKey
      );

      const currentStock = currentItem?.stock ?? 999;
      const currentQuantity = currentItem?.quantity || 0;

      if (currentStock === 0) {
        setToast({
          type: "error",
          message: "This item is out of stock",
        });

        setTimeout(() => setToast(null), 3000);
        return;
      }

      if (currentQuantity >= currentStock) {
        setToast({
          type: "error",
          message: `Only ${currentStock} item(s) available in stock`,
        });

        setTimeout(() => setToast(null), 3000);
        return;
      }

      const updatedItems = localCartItems.map((item) =>
        (item.lineId || item.variantId) === targetKey
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );

      updateGuestCart(updatedItems);
    }
  };

  // Decrease quantity
  const decreaseQty = (productId, variantId, lineId) => {
    if (isFullPage) {
      const targetKey = lineId || variantId;

      const currentItem = user
        ? reduxCartItems.find(
          (item) =>
            item.variant?._id === variantId ||
            item.variantId === variantId
        )
        : localCartItems.find(
          (item) =>
            (item.lineId || item.variantId) === targetKey
        );

      if (currentItem?.quantity <= 1) {
        removeItem(
          productId,
          variantId,
          lineId,
          user ? currentItem : null
        );

        return;
      }
    }

    if (user) {
      const currentItem = reduxCartItems.find(
        (item) =>
          item.variant?._id === variantId ||
          item.variantId === variantId
      );

      const newQuantity = Math.max(
        1,
        (currentItem?.quantity || 0) - 1
      );

      dispatch(
        incrementDecrementItemQuantity({
          variantId,
          quantity: newQuantity,
        })
      )
        .unwrap()
        .catch((error) => {
          setToast({
            type: "error",
            message: error?.message || "Failed to update quantity",
          });

          setTimeout(() => setToast(null), 3000);
        });
    } else {
      const targetKey = lineId || variantId;

      const updatedItems = localCartItems.map((item) =>
        (item.lineId || item.variantId) === targetKey &&
          item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      );

      updateGuestCart(updatedItems);
    }
  };

  // Current cart items
  const currentCartItems = user ? reduxCartItems : localCartItems;
  const isLoading = user ? status === "loading" : false;

  // Calculate subtotal
  const subtotal = useMemo(() => {
    if (!currentCartItems || currentCartItems.length === 0) {
      return 0;
    }

    if (user && grandTotal) {
      return grandTotal;
    }

    return currentCartItems.reduce((sum, item) => {
      const price = item.variant?.sellingPrice || item.price || 0;
      const quantity = item.quantity || 1;

      return sum + price * quantity;
    }, 0);
  }, [currentCartItems, user, grandTotal]);

  // Calculate tax and discounts
  const tax = useMemo(
    () => Math.round(subtotal * 0.18),
    [subtotal]
  );

  const automaticDiscount = subtotal > 4000 ? 250 : 0;

  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 49;

  const total = Math.max(
    0,
    subtotal + tax - automaticDiscount - couponDiscount + shipping
  );

  // Apply coupon
  const applyCoupon = async () => {
    if (!user) {
      setToast({
        type: "error",
        message: "Please login to apply coupon",
      });

      return;
    }

    if (!coupon.trim()) {
      setToast({
        type: "error",
        message: "Please enter coupon code",
      });

      return;
    }

    if (couponLoading || couponApplied) return;

    try {
      setCouponLoading(true);

      const productIds = currentCartItems
        .map((item) => {
          return user && item.product
            ? item.product._id
            : item.productId;
        })
        .filter(Boolean);

      const response = await api.post("/coupon/apply", {
        code: coupon.trim().toUpperCase(),
        subtotal,
        productIds,
        deliveryCharge: shipping,
      });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to apply coupon"
        );
      }

      const discountAmount = Number(
        response.data.totalDiscount ?? 0
      );

      setCouponDiscount(discountAmount);
      setCouponApplied(true);
      setAppliedCoupon(response.data.coupon);

      setCoupon(
        response.data.coupon?.code || coupon.toUpperCase()
      );

      setToast({
        type: "success",
        message:
          response.data.message || "Coupon applied successfully!",
      });
    } catch (error) {
      console.error(
        "Coupon Apply Error:",
        error.response?.data || error
      );

      setCouponDiscount(0);
      setCouponApplied(false);
      setAppliedCoupon(null);

      setToast({
        type: "error",
        message:
          error.response?.data?.message ||
          error.message ||
          "Unable to apply coupon",
      });
    } finally {
      setCouponLoading(false);
    }
  };

  // Remove coupon
  const removeCoupon = () => {
    setCoupon("");
    setCouponDiscount(0);
    setCouponApplied(false);
    setAppliedCoupon(null);

    setToast({
      type: "success",
      message: "Coupon removed successfully",
    });
  };

  if (!isOpen) return null;

  return (
    <>
      {toast && (
        <div
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full text-sm shadow-2xl flex items-center gap-2
          ${toast.type === "error"
              ? "bg-red-600 text-white"
              : "bg-gray-900 text-white"
            }`}
        >
          {toast.type === "error" ? (
            <span>⚠️</span>
          ) : (
            <FiCheck
              size={14}
              className="text-emerald-400"
            />
          )}

          {toast.message}
        </div>
      )}

      {!isFullPage && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={onClose}
        />
      )}

      <div
        className={
          isFullPage
            ? "relative w-full min-h-[calc(100vh-4rem)] bg-white sm:min-h-[calc(100vh-5rem)]"
            : `fixed left-0 right-0 top-0 z-50 h-[calc(100vh-220px)] overflow-auto bg-white shadow-2xl transition-all duration-500 ease-out ${isOpen ? "translate-y-0" : "-translate-y-full"
            }`
        }
      >
        {/* Header */}
        <div
          className={`${isFullPage ? "relative" : "sticky top-0"
            } z-10 border-b border-gray-200 bg-white p-6`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag
                size={20}
                className="text-[#ED1C24]"
              />

              <h2 className="text-base font-normal text-gray-900 uppercase tracking-widest">
                Shopping Bag
              </h2>
            </div>

            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Close cart"
            >
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div
            className={`grid grid-cols-1 gap-8 ${currentCartItems?.length > 0
              ? "lg:grid-cols-12"
              : ""
              }`}
          >
            {/* Items List */}
            <div className="col-span-1 min-w-0 pr-0 lg:col-span-8 lg:pr-4">
              {isLoading && currentCartItems?.length === 0 ? (
                <div className="text-center py-20 lg:py-32">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ED1C24] mx-auto" />

                  <p className="text-gray-500 mt-4 font-normal">
                    Loading your shopping bag...
                  </p>
                </div>
              ) : !currentCartItems ||
                currentCartItems.length === 0 ? (
                <div className="text-center py-20 lg:py-32">
                  <ShoppingBag
                    size={48}
                    className="mx-auto text-gray-300 mb-4"
                  />

                  <p className="text-gray-900 text-lg mb-2 font-normal uppercase tracking-wider">
                    Your Shopping Bag is empty
                  </p>

                  <p className="text-gray-500 text-xs mb-6 max-w-xs mx-auto font-normal">
                    Explore our latest men's denim &amp;
                    contemporary collections.
                  </p>

                  <Link
                    to="/productlist"
                    onClick={() => {
                      if (!isFullPage) onClose();
                    }}
                    className="inline-block bg-[#ED1C24] text-white px-7 py-3 font-normal text-xs uppercase tracking-[0.15em] hover:bg-black transition-all duration-200"
                  >
                    Start Shopping &rarr;
                  </Link>
                </div>
              ) : (
                <div className="space-y-4 pt-4">
                  {currentCartItems.map((item) => {
                    const isLoggedInUser = user && item.variant;

                    const productId = isLoggedInUser
                      ? item.product?._id
                      : item.productId;

                    const variantId = isLoggedInUser
                      ? item.variant?._id
                      : item.variantId;

                    const imageUrl = isLoggedInUser
                      ? item.variant?.variantImages?.[0]
                      : item.image;

                    const price = isLoggedInUser
                      ? item.variant?.sellingPrice
                      : item.price;

                    const mrp = isLoggedInUser
                      ? item.variant?.mrp
                      : item.mrp;

                    const name = isLoggedInUser
                      ? item.product?.title
                      : item.name;

                    const size = isLoggedInUser
                      ? extractSizeFromVariant(item.variant?.name)
                      : item.size;

                    const color = isLoggedInUser
                      ? extractColorFromVariant(item.variant?.name)
                      : item.color;

                    const stock = isLoggedInUser
                      ? item.variant?.stock || 0
                      : item.stock || 0;

                    const isOutOfStock = stock === 0;
                    const isMaxQuantityReached =
                      item.quantity >= stock;

                    return (
                      <div
                        key={item._id || item.lineId || variantId}
                        className={`group bg-white/50 hover:bg-white p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 border-b border-[#cccc] ${isOutOfStock ? "opacity-60" : ""
                          }`}
                      >
                        <div className="flex items-start gap-4 lg:gap-6">
                          <div className="shrink-0">
                            <img
                              src={resolveCartImageUrl(imageUrl)}
                              onError={(e) =>
                                handleImageFallback(
                                  e,
                                  "/images/placeholder.png"
                                )
                              }
                              className="w-20 h-24 lg:w-24 lg:h-28 rounded-2xl object-cover shadow-lg group-hover:scale-[1.02] transition-transform duration-200"
                              alt={name}
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-gray-900 text-base lg:text-lg leading-tight mb-2 lg:mb-3 line-clamp-2">
                              {name}
                            </h4>

                            <div className="flex flex-wrap items-center gap-2 mb-4">
                              {size && (
                                <span className="px-3 py-1.5 bg-white/70 backdrop-blur-sm rounded-2xl text-xs lg:text-sm font-semibold text-gray-800 shadow-sm border border-gray-200/50">
                                  Size: {size}
                                </span>
                              )}

                              {color && (
                                <span className="px-3 py-1.5 bg-white/70 backdrop-blur-sm rounded-2xl text-xs lg:text-sm font-semibold text-gray-800 shadow-sm border border-gray-200/50">
                                  {color}
                                </span>
                              )}

                              {isOutOfStock && (
                                <span className="px-3 py-1.5 bg-red-100 text-red-700 rounded-2xl text-xs lg:text-sm font-semibold">
                                  Out of Stock
                                </span>
                              )}

                              {!isOutOfStock && stock <= 5 && (
                                <span className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-2xl text-xs lg:text-sm font-semibold">
                                  Only {stock} left
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                onClick={() =>
                                  decreaseQty(
                                    productId,
                                    variantId,
                                    item.lineId
                                  )
                                }
                                disabled={isLoading || isOutOfStock}
                                className="w-10 h-10 border border-neutral-300 flex items-center justify-center hover:bg-black hover:text-white transition-all text-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <Minus size={16} />
                              </button>

                              <span className="w-10 text-center font-normal text-sm text-black">
                                {item.quantity}
                              </span>

                              <button
                                onClick={() =>
                                  increaseQty(
                                    productId,
                                    variantId,
                                    item.lineId
                                  )
                                }
                                disabled={
                                  isLoading ||
                                  isOutOfStock ||
                                  isMaxQuantityReached
                                }
                                className="w-10 h-10 border border-neutral-300 flex items-center justify-center hover:bg-black hover:text-white transition-all text-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <Plus size={16} />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-3 shrink-0 ml-4">
                            <div className="font-normal text-lg lg:text-xl text-black leading-none">
                              ₹
                              {(
                                price * item.quantity
                              ).toLocaleString()}
                            </div>

                            {mrp > price && (
                              <div className="text-xs text-gray-400 line-through">
                                ₹{mrp.toLocaleString()}
                              </div>
                            )}

                            <button
                              onClick={() =>
                                removeItem(
                                  productId,
                                  variantId,
                                  item.lineId
                                )
                              }
                              disabled={isLoading}
                              className="text-xs text-red-500 hover:text-red-600 font-normal hover:underline transition-colors opacity-100 lg:opacity-0 lg:group-hover:opacity-100 group-hover:translate-y-1 duration-200 disabled:opacity-50"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {currentCartItems?.length > 0 && (
                <YouMayAlsoLike
                  cartItems={currentCartItems}
                  onNavigateToProduct={
                    !isFullPage ? onClose : undefined
                  }
                />
              )}
            </div>

            {/* Order Summary */}
            {currentCartItems?.length > 0 && (
              <div className="col-span-1 min-w-0 border border-neutral-200 bg-neutral-50 p-6 shadow-sm lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
                <h3 className="text-base font-normal uppercase tracking-wider text-gray-900 mb-6">
                  Order Summary
                </h3>

                <div className="space-y-3 mb-5">
                  {/* Subtotal */}
                  <div className="flex justify-between py-1 border-b border-gray-100">
                    <span className="text-xs text-gray-600 font-normal">
                      Subtotal
                    </span>

                    <span className="text-xs font-normal text-gray-900">
                      ₹{subtotal.toLocaleString()}
                    </span>
                  </div>

                  {/* GST */}
                  <div className="flex justify-between py-1 border-b border-gray-100">
                    <span className="text-xs text-gray-600 font-normal">
                      Tax (GST)
                    </span>

                    <span className="text-xs font-normal text-gray-900">
                      ₹{tax.toLocaleString()}
                    </span>
                  </div>

                  {/* Automatic Discount */}
                  {automaticDiscount > 0 && (
                    <div className="flex justify-between py-1 border-b border-gray-100 bg-green-50 rounded-md p-2 -mx-2">
                      <span className="text-xs font-normal text-green-800">
                        Discount
                      </span>

                      <span className="text-xs font-normal text-green-600">
                        -₹{automaticDiscount.toLocaleString()}
                      </span>
                    </div>
                  )}

                  {/* Coupon Discount */}
                  {couponDiscount > 0 && (
                    <div className="flex justify-between py-1 border-b border-gray-100 bg-green-50 rounded-md p-2 -mx-2">
                      <span className="text-xs text-green-800">
                        Coupon Discount
                      </span>

                      <span className="text-xs text-green-600">
                        -₹{couponDiscount.toLocaleString()}
                      </span>
                    </div>
                  )}

                  {/* Shipping */}
                  <div className="flex justify-between py-1 border-b border-gray-100">
                    <span className="text-xs text-gray-600 font-normal">
                      Shipping
                    </span>

                    <span className="text-xs font-normal text-gray-900">
                      {shipping === 0
                        ? "Free"
                        : `₹${shipping.toLocaleString()}`}
                    </span>
                  </div>
                </div>

                {/* Total */}
                <div className="mb-4">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-xs font-normal uppercase text-black tracking-wider">
                      Total
                    </span>

                    <span className="text-lg font-normal text-black">
                      ₹{total.toLocaleString()}
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-500 font-normal">
                    Inclusive of all taxes &amp; duties
                  </p>
                </div>

                {/* Login Modal */}
                <LoginModal
                  isOpen={loginOpen}
                  onClose={() => setLoginOpen(false)}
                />

                {/* Checkout Button */}
                <button
                  onClick={() => {
                    if (!currentCartItems?.length) return;

                    const hasOutOfStock = currentCartItems.some(
                      (item) => {
                        const stock = user
                          ? item.variant?.stock || 0
                          : item.stock || 0;

                        return stock === 0;
                      }
                    );

                    if (hasOutOfStock) {
                      setToast({
                        type: "error",
                        message:
                          "Some items in your cart are out of stock. Please remove them to proceed.",
                      });

                      setTimeout(() => setToast(null), 3000);
                      return;
                    }

                    if (!user) {
                      setLoginOpen(true);

                      localStorage.setItem(
                        "redirectAfterLogin",
                        "/checkout"
                      );
                    } else {
                      const checkoutCartData =
                        currentCartItems.map((item, index) => {
                          const isLoggedInUser =
                            user && item.variant;

                          return {
                            id: item._id || item.lineId || index,

                            name: isLoggedInUser
                              ? item.product?.title
                              : item.name,

                            price: isLoggedInUser
                              ? item.variant?.sellingPrice
                              : item.price,

                            qty: item.quantity || 1,

                            image: isLoggedInUser
                              ? item.variant?.variantImages?.[0]
                              : item.image,

                            size: isLoggedInUser
                              ? extractSizeFromVariant(
                                item.variant?.name
                              )
                              : item.size,

                            color: isLoggedInUser
                              ? extractColorFromVariant(
                                item.variant?.name
                              )
                              : item.color,

                            variantId: isLoggedInUser
                              ? item.variant?._id
                              : item.variantId,

                            productId: isLoggedInUser
                              ? item.product?._id
                              : item.productId,

                            stock: isLoggedInUser
                              ? item.variant?.stock || 0
                              : item.stock || 0,
                          };
                        });

                      if (!isFullPage) onClose();

                      navigate("/checkout", {
                        state: {
                          cartData: checkoutCartData,

                          couponData: couponApplied
                            ? {
                              code: appliedCoupon?.code || coupon,
                              discount: couponDiscount,
                              coupon: appliedCoupon,
                              subtotal,
                              tax,
                              automaticDiscount,
                              shipping,
                              total,
                            }
                            : null,
                        },
                      });
                    }
                  }}
                  disabled={
                    isLoading ||
                    currentCartItems?.some((item) => {
                      const stock = user
                        ? item.variant?.stock || 0
                        : item.stock || 0;

                      return stock === 0;
                    })
                  }
                  className={`block w-full text-center py-3.5 px-8 text-xs font-normal uppercase tracking-[0.16em] transition-all duration-300 ${currentCartItems?.length &&
                    !isLoading &&
                    !currentCartItems?.some((item) => {
                      const stock = user
                        ? item.variant?.stock || 0
                        : item.stock || 0;

                      return stock === 0;
                    })
                    ? "bg-[#ED1C24] hover:bg-black text-white shadow-sm cursor-pointer"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                    }`}
                >
                  {isLoading
                    ? "Loading..."
                    : currentCartItems?.some((item) => {
                      const stock = user
                        ? item.variant?.stock || 0
                        : item.stock || 0;

                      return stock === 0;
                    })
                      ? "Out of Stock Items in Cart"
                      : currentCartItems?.length
                        ? "Proceed to Checkout →"
                        : "Proceed to Checkout"}
                </button>

                {/* Coupon Section */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <label className="block text-xs font-normal uppercase tracking-wider text-black mb-3">
                    Have a Promo Code?
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={coupon}
                      onChange={(e) =>
                        setCoupon(e.target.value.toUpperCase())
                      }
                      placeholder="Enter promo code"
                      disabled={couponApplied || couponLoading}
                      className="flex-1 min-w-0 px-3 py-2.5 border border-neutral-300 text-xs placeholder-gray-400 focus:outline-none focus:border-black transition-all disabled:bg-gray-100"
                    />

                    {couponApplied ? (
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="py-2.5 px-5 bg-red-600 hover:bg-red-700 text-white text-xs uppercase"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={applyCoupon}
                        disabled={
                          couponLoading || !coupon.trim()
                        }
                        className="py-2.5 px-5 bg-black hover:bg-[#ED1C24] text-white text-xs uppercase disabled:opacity-50"
                      >
                        {couponLoading ? "Applying..." : "Apply"}
                      </button>
                    )}
                  </div>

                  {couponApplied && (
                    <p className="text-xs text-green-600 mt-2">
                      <FiCheck className="inline mr-1" />

                      {appliedCoupon?.code || coupon} applied
                      successfully!
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
