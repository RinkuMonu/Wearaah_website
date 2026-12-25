import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiCopy,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiShoppingBag,
  FiTruck,
} from "react-icons/fi";
import api from "./service/axios";
import { resolveImageUrl } from "../utils/resolveImage";

const CONFETTI_COLORS = ["#102A55", "#1E40AF", "#64748B", "#94A3B8", "#CBD5E1"];

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function formatDisplayDate(dateInput) {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) return "—";
  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();
  return `${day} ${month}, ${year}`;
}

function getEstimatedDeliveryDate(baseDateInput) {
  const base = baseDateInput ? new Date(baseDateInput) : new Date();
  const d = Number.isNaN(base.getTime()) ? new Date() : base;
  d.setDate(d.getDate() + 7);
  const day = d.getDate();
  const month = d.toLocaleString("en-US", { month: "short" });
  const year = d.getFullYear();
  return `${day} ${month}, ${year}`;
}

function useConfetti(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const pieces = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      r: Math.random() * 6 + 2.5,
      d: Math.random() * 1.8 + 0.9,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      tilt: Math.random() * 10 - 5,
      tiltSpeed: Math.random() * 0.08 + 0.04,
      angle: 0,
      opacity: Math.random() * 0.55 + 0.25,
    }));

    let frame;
    let t = 0;
    let done = false;

    const draw = () => {
      if (done) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t++;

      pieces.forEach((p) => {
        p.y += p.d;
        p.angle += p.tiltSpeed;
        p.x += Math.sin(p.angle) * 1.1;
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r, p.r * 0.42, p.tilt, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
      });

      if (t > 220) {
        pieces.forEach((p) => {
          p.opacity = Math.max(0, p.opacity - 0.01);
        });
        if (pieces.every((p) => p.opacity <= 0)) {
          done = true;
          return;
        }
      }

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [canvasRef]);
}

const AnimatedCheck = () => (
  <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14" fill="none">
    <style>{`
      @keyframes circleIn { to { stroke-dashoffset: 0; } }
      @keyframes checkIn  { to { stroke-dashoffset: 0; } }
    `}</style>
    <circle
      cx="40"
      cy="40"
      r="36"
      stroke="#102A55"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeDasharray="226"
      strokeDashoffset="226"
      style={{ animation: "circleIn 0.6s cubic-bezier(.65,0,.45,1) 0.15s forwards" }}
    />
    <polyline
      points="24,41 35,52 56,30"
      stroke="#102A55"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="50"
      strokeDashoffset="50"
      style={{ animation: "checkIn 0.4s cubic-bezier(.65,0,.45,1) 0.75s forwards" }}
    />
  </svg>
);

const OrderItemRow = ({ item }) => {
  const imgSrc = item?.image ? resolveImageUrl(item.image) : "";
  const qty = Number(item?.quantity || 1);
  const sellingTotal = Number(item?.sellingPrice || 0) * qty;
  const mrpTotal = Number(item?.mrp || 0) * qty;

  return (
    <div className="flex items-center gap-3.5 py-3 border-b border-neutral-100 last:border-0">
      <div className="w-14 h-16 rounded-xl bg-slate-50 border border-neutral-200 overflow-hidden flex items-center justify-center shrink-0">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={item.productName || "Ordered product"}
            className="w-full h-full object-cover"
          />
        ) : (
          <FiShoppingBag className="text-[#102A55]" size={20} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-neutral-900 truncate">
          {item.productName || "Wearaah Product"}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-neutral-500">
          {item.size && <span>Size: {item.size}</span>}
          {item.color && <span>• Color: {item.color}</span>}
          <span>• Qty: {qty}</span>
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-semibold text-neutral-900">
          ₹{CURRENCY_FORMATTER.format(sellingTotal)}
        </p>
        {mrpTotal > sellingTotal && (
          <p className="text-[11px] text-neutral-400 line-through">
            ₹{CURRENCY_FORMATTER.format(mrpTotal)}
          </p>
        )}
      </div>
    </div>
  );
};

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const searchParams = new URLSearchParams(location.search);
  const orderId = location.state?.orderId || searchParams.get("orderId") || null;

  const [fetchedOrderData, setFetchedOrderData] = useState(null);
  const [loadingOrder, setLoadingOrder] = useState(() =>
    Boolean(orderId && !location.state?.orderData)
  );
  const [copied, setCopied] = useState(false);

  const orderData = location.state?.orderData || fetchedOrderData;

  useEffect(() => {
    if (!orderId || location.state?.orderData) {
      setLoadingOrder(false);
      return undefined;
    }
    let active = true;
    setLoadingOrder(true);
    api
      .get(`/order/${orderId}`)
      .then((res) => {
        if (active && res.data?.success && res.data?.order) {
          setFetchedOrderData(res.data.order);
        }
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoadingOrder(false);
      });
    return () => {
      active = false;
    };
  }, [orderId, location.state?.orderData]);

  useConfetti(canvasRef);

  const displayOrderNumber =
    orderData?.orderNumber ||
    (orderId ? `#${orderId.slice(-8).toUpperCase()}` : "—");

  const orderDateText = orderData?.createdAt
    ? formatDisplayDate(orderData.createdAt)
    : formatDisplayDate(new Date());

  const estimatedDelivery = getEstimatedDeliveryDate(orderData?.createdAt);

  const rawPaymentMethod = String(orderData?.paymentMethod || "").toUpperCase();
  const isCOD = rawPaymentMethod === "COD";
  const paymentMethodLabel = isCOD
    ? "Cash on Delivery (COD)"
    : rawPaymentMethod
      ? `Online Payment (${rawPaymentMethod})`
      : "Online Payment";

  const rawPaymentStatus = String(orderData?.paymentStatus || "").toLowerCase();
  const paymentStatusLabel = isCOD
    ? "Pending (Pay on Delivery)"
    : rawPaymentStatus === "paid"
      ? "Paid"
      : rawPaymentStatus
        ? rawPaymentStatus.charAt(0).toUpperCase() + rawPaymentStatus.slice(1)
        : "Confirmed";

  const finalAmount =
    orderData?.finalAmoutAfterCoinDeliverycharges ??
    orderData?.finalAmount ??
    orderData?.totalAmount ??
    0;

  const copyOrderId = () => {
    const textToCopy = orderData?.orderNumber || orderId;
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleTrackOrder = () => {
    const target = orderId
      ? `/track-order?orderId=${encodeURIComponent(orderId)}`
      : "/track-order";
    navigate(target);
  };

  const handleContinueShopping = () => {
    navigate("/mens");
  };

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseRing {
          0%   { transform: scale(1); opacity: 0.45; }
          100% { transform: scale(1.65); opacity: 0; }
        }
        .os-card-in { animation: fadeUp 0.45s ease 0.08s both; }
        .os-pulse-ring {
          position: absolute;
          inset: -8px;
          border-radius: 9999px;
          border: 2px solid #102A55;
          animation: pulseRing 2s ease-out 0.7s infinite;
        }
      `}</style>

      <div className="relative min-h-[85vh] bg-slate-50/70 px-4 py-10 sm:py-14 overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        />

        <div className="relative z-10 max-w-3xl mx-auto os-card-in space-y-5">
          {/* Main Confirmation Header Card */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-5 sm:p-10 text-center">
            <div className="relative inline-flex items-center justify-center mb-5">
              <div className="os-pulse-ring" />
              <div className="w-20 h-20 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
                <AnimatedCheck />
              </div>
            </div>

            <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
              Order Confirmation
            </span>

            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
              Your Order Has Been Placed!
            </h1>

            <p className="mt-2.5 text-sm text-neutral-600 max-w-lg mx-auto leading-relaxed">
              Thank you for shopping with Wearaah. Your order is confirmed and being carefully prepared for dispatch.
            </p>

            {/* Order ID Pill */}
            {orderId && (
              <div className="mt-6 max-w-full inline-flex flex-wrap items-center justify-center gap-2.5 rounded-xl bg-slate-50 border border-neutral-200 px-3 sm:px-4 py-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  Order ID
                </span>
                <span className="text-sm font-mono font-semibold text-[#102A55] break-all">
                  {displayOrderNumber}
                </span>
                <button
                  type="button"
                  onClick={copyOrderId}
                  className="inline-flex items-center gap-1 rounded-lg bg-white border border-neutral-200 px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:border-[#102A55] hover:text-[#102A55] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <FiCheck size={12} /> Copied
                    </>
                  ) : (
                    <>
                      <FiCopy size={12} /> Copy
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
              <button
                type="button"
                onClick={handleTrackOrder}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider px-5 py-3.5 transition-all shadow-sm cursor-pointer"
              >
                <FiTruck size={15} />
                <span>Track Your Order</span>
                <FiArrowRight size={14} />
              </button>

              <button
                type="button"
                onClick={handleContinueShopping}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-50 text-[#102A55] border border-[#102A55]/30 hover:border-[#102A55] text-xs sm:text-sm font-semibold uppercase tracking-wider px-5 py-3.5 transition-all cursor-pointer"
              >
                <FiShoppingBag size={15} />
                <span>Continue Shopping</span>
              </button>
            </div>
          </div>

          {/* Real Order Details Grid */}
          {loadingOrder ? (
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8 text-center">
              <div className="h-8 w-8 border-4 border-[#102A55] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="mt-3 text-xs uppercase tracking-wider text-neutral-500">
                Loading your order details...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Order & Payment Summary Card */}
              <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-4 sm:p-6">
                <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-neutral-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#102A55] flex items-center justify-center">
                    <FiCreditCard size={16} />
                  </div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-900">
                    Order & Payment Details
                  </h2>
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-neutral-500 flex items-center gap-1.5">
                      <FiCalendar size={14} className="text-neutral-400" />
                      Order Date
                    </dt>
                    <dd className="font-medium text-neutral-900">{orderDateText}</dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-neutral-500 flex items-center gap-1.5">
                      <FiPackage size={14} className="text-neutral-400" />
                      Estimated Delivery
                    </dt>
                    <dd className="font-semibold text-[#102A55]">{estimatedDelivery}</dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-neutral-500">Payment Method</dt>
                    <dd className="font-medium text-neutral-900 text-right">
                      {paymentMethodLabel}
                    </dd>
                  </div>




                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-neutral-500">Payment Status</dt>
                    <dd>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${isCOD
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                      >
                        {paymentStatusLabel}
                      </span>
                    </dd>
                  </div>

                  {orderData && (
                    <>
                      {Number(orderData.deliveryCharge) > 0 && (
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-neutral-500">Delivery Charge</dt>
                          <dd className="font-medium text-neutral-900">
                            ₹{CURRENCY_FORMATTER.format(Number(orderData.deliveryCharge))}
                          </dd>
                        </div>
                      )}

                      {Number(orderData.walletUsed) > 0 && (
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-neutral-500">Wallet Used</dt>
                          <dd className="font-medium text-emerald-600">
                            -₹{CURRENCY_FORMATTER.format(Number(orderData.walletUsed))}
                          </dd>
                        </div>
                      )}

                      {Number(orderData.coinUsed) > 0 && (
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-neutral-500">Coins Used</dt>
                          <dd className="font-medium text-emerald-600">
                            -₹{CURRENCY_FORMATTER.format(Number(orderData.coinUsed))}
                          </dd>
                        </div>
                      )}

                      <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                        <dt className="font-semibold text-neutral-900">
                          {isCOD ? "Total Payable on Delivery" : "Total Order Amount"}
                        </dt>
                        <dd className="text-lg font-bold text-[#102A55]">
                          ₹{CURRENCY_FORMATTER.format(Number(finalAmount))}
                        </dd>
                      </div>
                    </>
                  )}
                </dl>
              </div>

              {/* Ordered Items & Shipping Address Card */}
              <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-4 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-neutral-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#102A55] flex items-center justify-center">
                        <FiShoppingBag size={16} />
                      </div>
                      <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-900">
                        Order Summary
                      </h2>
                    </div>
                    {Array.isArray(orderData?.items) && (
                      <span className="text-xs text-neutral-500">
                        {orderData.items.length} item{orderData.items.length === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>

                  {Array.isArray(orderData?.items) && orderData.items.length > 0 ? (
                    <div className="max-h-60 overflow-y-auto pr-1">
                      {orderData.items.map((item, idx) => (
                        <OrderItemRow key={item._id || idx} item={item} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-500 py-4">
                      Your order details are saved in your account. Click Track Your Order to view full item and shipment details.
                    </p>
                  )}
                </div>

                {orderData?.shippingAddress && (
                  <div className="mt-4 pt-4 border-t border-neutral-100">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                      <FiMapPin size={13} className="text-[#102A55]" />
                      <span>Delivery Address</span>
                    </div>
                    <p className="text-xs text-neutral-700 leading-relaxed">
                      {orderData.shippingAddress.fullName}
                      {orderData.shippingAddress.mobile
                        ? ` • ${orderData.shippingAddress.mobile}`
                        : ""}
                      <br />
                      {[
                        orderData.shippingAddress.addressLine1,
                        orderData.shippingAddress.city,
                        orderData.shippingAddress.state,
                        orderData.shippingAddress.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default OrderSuccess;
