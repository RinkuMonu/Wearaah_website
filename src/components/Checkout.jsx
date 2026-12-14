
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Address from "../components/cart/Address.jsx";
import Payment from "../components/cart/Payment.jsx";
import Delivery from "../components/cart/Delivery.jsx";
import { useDispatch, useSelector } from "react-redux";
import { FiCheck } from "react-icons/fi";
import { useAuth } from "./service/AuthContext.jsx";
import {
  fetchCartItems,
  incrementDecrementItemQuantity,
  removeFromCart,
} from "../features/Cart/cartSlice.jsx";
import {
  CART_UPDATED_EVENT,
  getCartItems,
  setCartItems,
} from "../utils/cartStorage.js";
import api from "./service/axios.js";

const resolveCheckoutImageUrl = (img) => {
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

const CheckoutPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, wallet1, getWallet } = useAuth();

  const {
    cartItems: reduxCartItems,
    status,
  } = useSelector((state) => state.cart);

  const checkoutMode = location.state?.checkoutMode;
  const isBuyNow = checkoutMode === "buynow";

  const [toast, setToast] = useState(null);
  const [localCartItems, setLocalCartItems] = useState([]);
  const [addressData, setAddressData] = useState(null);
  const [useWallet, setUseWallet] = useState(false);
  const [loading, setLoading] = useState(false);
  const [useCoins, setUseCoins] = useState(false);

  // Coupon states
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [showLottie, setShowLottie] = useState(false);

  const [deliveryData, setDeliveryData] = useState({
    method: "standard",
    price: 0,
  });

  const [paymentData, setPaymentData] = useState({
    method: "UPI",
  });
  const lottieTimeoutRef = useRef(null);

  // Initial cart
  const [cart, setCart] = useState(() => {
    if (isBuyNow) {
      try {
        const raw = sessionStorage.getItem("buyNowItem");

        if (raw) {
          const parsed = JSON.parse(raw);

          return [{
            id: parsed.id,
            name: parsed.name,
            price: parsed.price,
            qty: parsed.qty,
            image: parsed.image,
            size: parsed.size,
            color: parsed.color,
            variantId: parsed.variantId,
            productId: parsed.productId,
          }];
        }
      } catch (error) {
        console.error("Buy now cart error:", error);
      }
    }

    return location.state?.cartData || [];
  });

  // Variant helpers
  const extractSizeFromVariant = (variantName) => {
    if (!variantName) return "M";

    const match = variantName.match(/\b(S|M|L|XL|XXL|XS)\b/i);
    return match ? match[0].toUpperCase() : "M";
  };

  const extractColorFromVariant = (variantName) => {
    if (!variantName) return "Black";

    const colors = [
      "Black", "Blue", "Red", "Green",
      "White", "Gray", "Brown", "Maroon",
      "Cream", "Burgundy",
    ];

    return (
      colors.find((color) =>
        variantName.toLowerCase().includes(color.toLowerCase())
      ) || "Black"
    );
  };

  // Transform Redux cart into checkout display format
  const transformReduxCartToDisplay = useCallback((reduxItems) => {
    if (!Array.isArray(reduxItems)) return [];

    return reduxItems.map((item, index) => {
      const hasVariant = Boolean(item.variant);

      return {
        id: item._id || index,
        name: item.product?.title || item.name || "Product",
        price: Number(
          item.variant?.sellingPrice ?? item.price ?? 0
        ),
        qty: Number(item.quantity || 1),
        image:
          item.variant?.variantImages?.[0] ||
          item.product?.images?.[0] ||
          item.image,
        size: hasVariant
          ? extractSizeFromVariant(item.variant?.name)
          : item.size || "M",
        color: hasVariant
          ? extractColorFromVariant(item.variant?.name)
          : item.color || "Black",
        variantId:
          item.variant?._id ||
          item.variantId ||
          item.variant,
        productId:
          item.product?._id ||
          item.productId ||
          item.product,
      };
    });
  }, []);

  // Guest cart
  const normalizeGuestItems = (items) => {
    if (!Array.isArray(items)) return [];

    return items.map((item, index) => ({
      lineId: item.lineId || `guest-item-${index}`,
      productId: item.productId,
      variantId: item.variantId,
      quantity: Number(item.quantity || 1),
      name: item.name || "Product",
      price: Number(item.price || 0),
      mrp: Number(item.mrp || 0),
      image: item.image || "/images/placeholder.png",
      size: item.size || "M",
      color: item.color || "Black",
    }));
  };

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
    }));

    setCartItems(itemsToStore);
    setLocalCartItems(updatedItems);

    const displayCart = updatedItems.map((item, index) => ({
      id: item.lineId || index,
      name: item.name,
      price: item.price,
      qty: item.quantity,
      image: item.image,
      size: item.size,
      color: item.color,
      variantId: item.variantId,
      productId: item.productId,
    }));

    setCart(displayCart);
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  };

  // Wallet details
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const paymentError = params.get("paymentError");
    const paymentStatus = params.get("payment");
    if (paymentError || paymentStatus === "failed") {
      setToast({
        type: "error",
        message:
          paymentError ||
          "Payment failed or was cancelled. Please try again.",
      });
      const timer = setTimeout(() => setToast(null), 5000);
      navigate(location.pathname, { replace: true });
      return () => clearTimeout(timer);
    }
  }, [location.search, location.pathname, navigate]);

  useEffect(() => {
    if (user) getWallet();
  }, [user, getWallet]);

  // Load guest cart
  useEffect(() => {
    if (isBuyNow || user) return;

    const savedCart = getCartItems();
    const normalized = normalizeGuestItems(savedCart);

    setLocalCartItems(normalized);

    setCart(
      normalized.map((item, index) => ({
        id: item.lineId || index,
        name: item.name,
        price: item.price,
        qty: item.quantity,
        image: item.image,
        size: item.size,
        color: item.color,
        variantId: item.variantId,
        productId: item.productId,
      }))
    );
  }, [user, isBuyNow]);

  // Fetch logged-in user's cart
  useEffect(() => {
    if (isBuyNow || !user) return;

    dispatch(fetchCartItems());
  }, [user, dispatch, isBuyNow]);

  // Sync guest cart changes
  useEffect(() => {
    if (isBuyNow || user) return;

    const syncCart = () => {
      const savedCart = getCartItems();
      const normalized = normalizeGuestItems(savedCart);

      setLocalCartItems(normalized);

      setCart(
        normalized.map((item, index) => ({
          id: item.lineId || index,
          name: item.name,
          price: item.price,
          qty: item.quantity,
          image: item.image,
          size: item.size,
          color: item.color,
          variantId: item.variantId,
          productId: item.productId,
        }))
      );
    };

    window.addEventListener(CART_UPDATED_EVENT, syncCart);
    window.addEventListener("storage", syncCart);

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, [user, isBuyNow]);

  // Sync Redux cart
  useEffect(() => {
    if (isBuyNow || !user || !Array.isArray(reduxCartItems)) return;

    setCart(transformReduxCartToDisplay(reduxCartItems));
  }, [
    user,
    reduxCartItems,
    isBuyNow,
    transformReduxCartToDisplay,
  ]);

  // Clear animation timeout
  useEffect(() => {
    return () => {
      if (lottieTimeoutRef.current) {
        clearTimeout(lottieTimeoutRef.current);
      }
    };
  }, []);

  // Remove item
  const removeItem = (productId, variantId) => {
    if (isBuyNow) return;

    if (user) {
      dispatch(removeFromCart({ productId: variantId }))
        .unwrap()
        .then(() => {
          setToast({
            type: "success",
            message: "Item removed from cart",
          });

          dispatch(fetchCartItems());
          removeCoupon();
        })
        .catch((error) => {
          setToast({
            type: "error",
            message: error?.message || "Failed to remove item",
          });
        });
    } else {
      const updatedItems = localCartItems.filter(
        (item) => item.variantId !== variantId
      );

      updateGuestCart(updatedItems);
      removeCoupon();

      setToast({
        type: "success",
        message: "Item removed from cart",
      });
    }
  };

  // Increase quantity
  const increaseQty = (productId, variantId) => {
    if (isBuyNow) return;

    if (user) {
      const currentItem = reduxCartItems.find(
        (item) =>
          item.variant?._id === variantId ||
          item.variantId === variantId
      );

      const newQuantity = (currentItem?.quantity || 0) + 1;

      dispatch(
        incrementDecrementItemQuantity({
          variantId,
          quantity: newQuantity,
        })
      )
        .unwrap()
        .then(() => {
          dispatch(fetchCartItems());
          removeCoupon();
        })
        .catch((error) => {
          setToast({
            type: "error",
            message: error?.message || "Failed to update quantity",
          });
        });
    } else {
      const updatedItems = localCartItems.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );

      updateGuestCart(updatedItems);
      removeCoupon();
    }
  };

  // Decrease quantity
  const decreaseQty = (productId, variantId) => {
    if (isBuyNow) return;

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
        .then(() => {
          dispatch(fetchCartItems());
          removeCoupon();
        })
        .catch((error) => {
          setToast({
            type: "error",
            message: error?.message || "Failed to update quantity",
          });
        });
    } else {
      const updatedItems = localCartItems.map((item) =>
        item.variantId === variantId && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      );

      updateGuestCart(updatedItems);
      removeCoupon();
    }
  };

  // Correct subtotal: calculate from actual cart items.
  // Do not use Redux grandTotal here because it may initially be zero.
  const subtotal = useMemo(() => {
    const calculatedSubtotal = (cart || []).reduce(
      (total, item) =>
        total +
        Number(item.price || 0) * Number(item.qty || 0),
      0
    );

    return Math.max(0, calculatedSubtotal);
  }, [cart]);

  // Final amount calculation
  const { finalTotal, usedWallet, usedCoins } = useMemo(() => {
    let baseTotal =
      subtotal +
      Number(deliveryData?.price || 0) -
      Number(discount || 0);

    baseTotal = Math.max(0, baseTotal);

    const walletBalance = Number(
      wallet1?.availableBalance || 0
    );

    const coinBalance = Number(
      wallet1?.superCoinBalance || 0
    );

    let walletAmount = 0;
    let coinAmount = 0;

    if (useWallet) {
      walletAmount = Math.min(walletBalance, baseTotal);
      baseTotal -= walletAmount;
    }

    if (useCoins) {
      coinAmount = Math.min(coinBalance, baseTotal);
      baseTotal -= coinAmount;
    }

    return {
      finalTotal: Math.max(0, baseTotal),
      usedWallet: walletAmount,
      usedCoins: coinAmount,
    };
  }, [
    subtotal,
    deliveryData,
    discount,
    wallet1,
    useWallet,
    useCoins,
  ]);

  // Remove coupon
  const removeCoupon = () => {
    setCoupon("");
    setDiscount(0);
    setCouponApplied(false);
    setAppliedCoupon(null);
    setShowLottie(false);

    if (lottieTimeoutRef.current) {
      clearTimeout(lottieTimeoutRef.current);
    }
  };

  // Apply Coupon API
  const applyCoupon = useCallback(async () => {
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

    if (couponApplied || couponLoading) return;

    if (!cart.length) {
      setToast({
        type: "error",
        message: "Your cart is empty",
      });
      return;
    }

    try {
      setCouponLoading(true);
      setToast(null);

      const productIds = cart
        .map((item) => item.productId)
        .filter(Boolean);

      const response = await api.post("/coupon/apply", {
        code: coupon.trim().toUpperCase(),
        subtotal,
        productIds,
        deliveryCharge: Number(deliveryData?.price || 0),
      });

      const result = response.data;

      if (!result?.success) {
        throw new Error(
          result?.message || "Unable to apply coupon"
        );
      }

      // Backend may return discountAmount or totalDiscount.
      const discountAmount = Number(
        result.discountAmount ??
        result.totalDiscount ??
        0
      );

      if (discountAmount <= 0) {
        throw new Error(
          result.message || "This coupon does not provide a discount"
        );
      }

      setDiscount(Math.min(discountAmount, subtotal));
      setCouponApplied(true);
      setAppliedCoupon(result.coupon || {
        code: coupon.trim().toUpperCase(),
      });

      setCoupon(
        result.coupon?.code || coupon.trim().toUpperCase()
      );

      setToast({
        type: "success",
        message: result.message || "Coupon applied successfully!",
      });

      setShowLottie(true);

      if (lottieTimeoutRef.current) {
        clearTimeout(lottieTimeoutRef.current);
      }

      lottieTimeoutRef.current = setTimeout(() => {
        setShowLottie(false);
      }, 2500);
    } catch (error) {
      console.error(
        "Coupon Apply Error:",
        error?.response?.data || error
      );

      setDiscount(0);
      setCouponApplied(false);
      setAppliedCoupon(null);

      setToast({
        type: "error",
        message:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to apply coupon",
      });
    } finally {
      setCouponLoading(false);
    }
  }, [
    user,
    coupon,
    couponApplied,
    couponLoading,
    cart,
    subtotal,
    deliveryData,
  ]);

  // Get location (optional)
  const getLocation = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position),
        () => resolve(null),
        {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 60000,
        }
      );
    });
  };

  // Zaakpay hosted payment form
  const submitZaakpayForm = (paymentOptions) => {
    const gatewayUrl = paymentOptions?.gatewayUrl;
    const fields = paymentOptions?.fields;

    if (
      !gatewayUrl ||
      !fields ||
      typeof fields !== "object"
    ) {
      throw new Error(
        "Zaakpay payment details are missing from the server response"
      );
    }

    const form = document.createElement("form");

    form.method = "POST";
    form.action = gatewayUrl;
    form.style.display = "none";

    Object.entries(fields).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = String(value);

      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  };

  // Place Order
  const handlePlaceOrder = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setToast(null);

      if (!user) {
        setToast({
          type: "error",
          message: "Please login before placing an order",
        });
        return;
      }

      if (!addressData) {
        setToast({
          type: "error",
          message: "Please enter address",
        });
        return;
      }

      if (!cart || cart.length === 0) {
        setToast({
          type: "error",
          message: "Your cart is empty",
        });
        return;
      }

      if (cart.some((item) => !item.variantId)) {
        setToast({
          type: "error",
          message:
            "Product variant information is missing. Please refresh your cart.",
        });
        return;
      }

      const position = await getLocation();

      const coordinates = position
        ? [
          position.coords.longitude,
          position.coords.latitude,
        ]
        : Array.isArray(addressData?.coordinates) &&
            addressData.coordinates.length === 2
        ? addressData.coordinates
        : [];

      const addressPayload = {
        fullName: `${addressData?.firstName || ""} ${addressData?.lastName || ""
          }`.trim(),
        mobile: addressData.phone,
        altPhone: addressData.alternateMobile || "",
        street: addressData.address,
        landmark: addressData.landmark || "",
        city: addressData.city,
        state: addressData.state,
        pincode: addressData.zip,
        country: "India",
        coordinates,
      };

      if (
        !addressPayload.fullName ||
        !addressPayload.mobile ||
        !addressPayload.street ||
        !addressPayload.city ||
        !addressPayload.state ||
        !addressPayload.pincode
      ) {
        setToast({
          type: "error",
          message: "Please fill all required address details",
        });
        return;
      }

      // Save address if checkbox is selected
      if (addressData?.saveAddress) {
        try {
          await api.post("/address", addressPayload);
        } catch (error) {
          console.error("Address save error:", error);
        }
      }

      const items = cart.map((item) => ({
        variant: item.variantId,
        quantity: Number(item.qty),
      }));

      const methodMap = {
        card: "CARD",
        upi: "UPI",
        netbanking: "NETBANKING",
        wallet: "WALLET",
        cod: "COD",
        COD: "COD",
      };

      const selectedPaymentMethod =
        methodMap[paymentData?.method] || paymentData?.method || "UPI";

      const payload = {
        items,
        shippingAddress: addressPayload,
        paymentMethod: selectedPaymentMethod,
        deliveryMethod: deliveryData?.method || "standard",
        coinUsed: usedCoins,
        walletUsed: usedWallet,

        // Backend must validate and calculate this coupon
        // again before creating the order.
        couponCode: couponApplied
          ? appliedCoupon?.code || coupon
          : null,
      };

      const response = await api.post("/order", payload);

      if (!response.data?.order) {
        throw new Error(
          response.data?.message || "Order creation failed"
        );
      }

      if (response.data.paymentRequired && selectedPaymentMethod !== "COD") {
        const redirectUrl =
          response.data.redirectUrl ||
          response.data.paymentUrl ||
          response.data.paymentOptions?.redirectUrl;
        if (redirectUrl && !response.data.paymentOptions?.fields) {
          window.location.href = redirectUrl;
          return;
        }
        submitZaakpayForm(response.data.paymentOptions);
        return;
      }

      if (isBuyNow) {
        sessionStorage.removeItem("buyNowItem");
      } else {
        window.dispatchEvent(new Event("cartUpdated"));
      }

      navigate(`/order-success?orderId=${encodeURIComponent(response.data.order._id)}`, {
        state: {
          orderId: response.data.order._id,
          orderData: response.data.order,
        },
      });
    } catch (error) {
      console.error("Order error:", error);

      setToast({
        type: "error",
        message:
          error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  const isLoading =
    Boolean(user) &&
    !isBuyNow &&
    (status === "loading" ||
      (status === "idle" && cart.length === 0));

  // Empty cart
  if ((!cart || cart.length === 0) && !isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">
            Your cart is empty
          </p>

          <button
            onClick={() => navigate("/productlist")}
            className="bg-[#0B2868] hover:bg-[#081F54] text-white px-6 py-2 rounded-md transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  // Render
  return (
    <>
      {toast && (
        <div
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full text-sm shadow-2xl flex items-center gap-2 ${toast.type === "error"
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

      {showLottie && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/20">
          <iframe
            src="https://lottie.host/embed/c0ba5fdc-793b-4076-9f17-01b91cd310d5/tFXMU37AOa.lottie"
            className="w-64 h-64"
            allowFullScreen
            title="Coupon applied animation"
          />
        </div>
      )}

      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto px-4 sm:px-6 lg:px-20">

          {/* Progress steps */}
          <div className="flex items-center justify-center gap-8 mb-12 text-sm font-medium">
            <span className="text-gray-400">
              {isBuyNow ? "1. Product" : "1. Bag"}
            </span>

            <div className="w-16 h-px bg-gray-200" />

            <span className="text-[#0B2868] font-semibold">
              2. Address
            </span>

            <div className="w-16 h-px bg-gray-200" />

            <span className="text-gray-400">
              3. Payment
            </span>
          </div>

          {/* Buy Now banner */}
          {isBuyNow && (
            <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-[#0B2868] flex items-center gap-2">
              <span className="font-semibold">Buy Now</span>
              {" "}— you're checking out with a single item directly.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Main section */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 lg:p-8 border border-gray-200">
                <Address onAddressChange={setAddressData} />
              </div>

              <div className="bg-white p-6 lg:p-8 border border-gray-200">
                <Delivery onDeliveryChange={setDeliveryData} />
              </div>

              <div className="bg-white p-6 lg:p-8 border border-gray-200">
                <Payment onPaymentChange={setPaymentData} />
              </div>
            </div>

            {/* Cart summary */}
            <div className="lg:col-span-1 lg:sticky lg:top-24">
              <div className="bg-white border border-gray-200 p-6 lg:p-8">

                <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {isBuyNow
                      ? "Your Item"
                      : `Your Bag (${cart.length} items)`}
                  </h3>
                </div>

                {/* Cart items */}
                <div className="space-y-4 mb-6 max-h-72 overflow-y-auto">
                  {isLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0B2868] mx-auto" />
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 p-3 hover:bg-gray-50 transition-colors"
                      >
                        <img
                          src={resolveCheckoutImageUrl(item.image)}
                          onError={(event) => {
                            event.currentTarget.src =
                              "/images/placeholder.png";
                          }}
                          alt={item.name}
                          className="w-14 h-16 object-cover"
                        />

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 mb-1 leading-tight">
                            {item.name}
                          </p>

                          <p className="text-xs text-gray-500 mb-2">
                            Size: {item.size} | {item.color}
                          </p>

                          <div className="flex items-center justify-between">
                            {isBuyNow ? (
                              <span className="text-xs text-gray-500">
                                Qty: {item.qty}
                              </span>
                            ) : (
                              <div className="flex items-center gap-2 p-1.5 border border-gray-200 rounded-sm">
                                <button
                                  onClick={() =>
                                    decreaseQty(
                                      item.productId,
                                      item.variantId
                                    )
                                  }
                                  disabled={isLoading || loading}
                                  className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 text-gray-600 disabled:opacity-50"
                                >
                                  −
                                </button>

                                <span className="w-6 text-center text-sm font-medium text-gray-900">
                                  {item.qty}
                                </span>

                                <button
                                  onClick={() =>
                                    increaseQty(
                                      item.productId,
                                      item.variantId
                                    )
                                  }
                                  disabled={isLoading || loading}
                                  className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 text-gray-600 disabled:opacity-50"
                                >
                                  +
                                </button>
                              </div>
                            )}

                            {!isBuyNow && (
                              <button
                                onClick={() =>
                                  removeItem(
                                    item.productId,
                                    item.variantId
                                  )
                                }
                                disabled={isLoading || loading}
                                className="text-xs text-red-500 hover:text-red-600 font-medium ml-2 disabled:opacity-50"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="text-right font-semibold text-sm text-gray-900">
                          ₹
                          {(
                            Number(item.price || 0) *
                            Number(item.qty || 0)
                          ).toLocaleString("en-IN")}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Coupon section */}
                <div className="mb-6 pb-4 border-b border-gray-100">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Have a Promo Code?
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={coupon}
                      onChange={(event) =>
                        setCoupon(event.target.value.toUpperCase())
                      }
                      placeholder="Enter coupon code"
                      disabled={couponApplied || couponLoading}
                      className="flex-1 min-w-0 px-3 py-2.5 border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#0B2868] disabled:bg-gray-100"
                    />

                    {couponApplied ? (
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="px-4 py-2.5 border border-red-500 text-red-500 text-sm font-medium hover:bg-red-500 hover:text-white"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={applyCoupon}
                        disabled={
                          couponLoading ||
                          !coupon.trim() ||
                          !cart.length
                        }
                        className="px-4 py-2.5 border border-[#0B2868] text-[#0B2868] text-sm font-medium hover:bg-[#0B2868] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {couponLoading ? "Applying..." : "Apply"}
                      </button>
                    )}
                  </div>

                  {couponApplied && (
                    <p className="text-xs text-green-600 mt-2">
                      <FiCheck className="inline mr-1" />
                      {appliedCoupon?.code || coupon} applied successfully!
                    </p>
                  )}
                </div>

                {/* Order summary */}
                <div className="space-y-2 mb-6 text-sm">

                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span>Subtotal</span>
                    <span>
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span>Delivery</span>

                    <span
                      className={
                        Number(deliveryData.price) === 0
                          ? "text-green-600 font-medium"
                          : ""
                      }
                    >
                      {Number(deliveryData.price) === 0
                        ? "FREE"
                        : `₹${Number(deliveryData.price).toLocaleString("en-IN")}`}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between py-2 text-green-600 font-medium border-b border-gray-100">
                      <span>
                        Coupon Discount
                        {appliedCoupon?.code
                          ? ` (${appliedCoupon.code})`
                          : ""}
                      </span>

                      <span>
                        -₹{discount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}

                  {wallet1?.availableBalance > 0 && (
                    <div className="flex justify-between items-center py-2 border-b">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={useWallet}
                          onChange={() => {
                            setUseWallet((previous) => !previous);
                            setUseCoins(false);
                          }}
                        />

                        <span>Wallet</span>

                        <span className="text-sm text-gray-500">
                          (₹{wallet1.availableBalance})
                        </span>
                      </div>
                    </div>
                  )}

                  {wallet1?.superCoinBalance > 0 && (
                    <div className="flex justify-between items-center py-2 border-b">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={useCoins}
                          onChange={() => {
                            setUseCoins((previous) => !previous);
                            setUseWallet(false);
                          }}
                        />

                        <span>Coins</span>

                        <span className="text-sm text-gray-500">
                          (₹{wallet1.superCoinBalance})
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Wallet used */}
                {usedWallet > 0 && (
                  <div className="flex justify-between py-2 text-green-600 text-sm">
                    <span>Wallet Used</span>
                    <span>
                      -₹{usedWallet.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {/* Coins used */}
                {usedCoins > 0 && (
                  <div className="flex justify-between py-2 text-green-600 text-sm">
                    <span>Coins Used</span>
                    <span>
                      -₹{usedCoins.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {/* Final total */}
                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between items-baseline">
                    <span className="text-lg font-semibold text-gray-900">
                      Total
                    </span>

                    <span className="text-2xl font-semibold text-[#0B2868]">
                      ₹{finalTotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 mt-1">
                    Incl. taxes
                  </p>
                </div>

                {/* Place order */}
                <button
                  onClick={handlePlaceOrder}
                  disabled={loading || isLoading || !cart.length}
                  className="w-full bg-[#0B2868] text-white py-3 px-4 text-sm font-semibold hover:bg-[#081F54] transition-colors border border-[#0B2868] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Loading..." : "Place Order"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
