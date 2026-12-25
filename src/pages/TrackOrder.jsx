import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  FiAlertCircle,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiExternalLink,
  FiPackage,
  FiSearch,
  FiTruck,
} from "react-icons/fi";
import api from "../components/service/axios";
import { useAuth } from "../components/service/AuthContext";
import { getProductByIdOrSlug } from "../data/allProducts";
import {
  resolveImageUrl,
  handleImageFallback,
  DEFAULT_PLACEHOLDER_LOGO,
  isPlaceholderLogo,
} from "../utils/resolveImage";
import AccountSidebar from "../components/Account/AccountSidebar";

const TIMELINE_STAGES = [
  { id: "placed", label: "Order Placed" },
  { id: "confirmed", label: "Order Confirmed" },
  { id: "processing", label: "Processing" },
  { id: "shipped", label: "Shipped" },
  { id: "out_for_delivery", label: "Out for Delivery" },
  { id: "delivered", label: "Delivered" },
];

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function getStageIndex(orderStatus) {
  const status = String(orderStatus || "").toLowerCase();
  if (status === "pending" || status === "placed") return 0;
  if (status === "accepted_by_seller" || status === "confirmed") return 1;
  if (
    status === "packed" ||
    status === "ready_for_pickup" ||
    status === "assigned_to_rider" ||
    status === "processing"
  ) {
    return 2;
  }
  if (status === "picked" || status === "shipped") return 3;
  if (status === "out_for_delivery") return 4;
  if (status === "delivered" || status === "returned") return 5;
  return 0;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getItemImage(item, reduxProductsState) {
  const cvImg = item?.productId?.colorVariants?.[0]?.images?.[0];
  const raw =
    item?.image ||
    (Array.isArray(item?.images) && item.images[0]) ||
    item?.variantImages?.[0] ||
    item?.productImage?.[0] ||
    item?.variant?.variantImages?.[0] ||
    item?.productId?.productImage?.[0] ||
    (typeof cvImg === "string" ? cvImg : cvImg?.url);
  if (raw) {
    return resolveImageUrl(
      typeof raw === "string" ? raw : raw?.url || "",
      DEFAULT_PLACEHOLDER_LOGO
    );
  }

  const pid =
    typeof item?.productId === "object" ? item?.productId?._id : item?.productId;
  const catalogMatch = getProductByIdOrSlug(
    pid,
    item?.productName || "",
    reduxProductsState
  );
  if (catalogMatch?.front) {
    return resolveImageUrl(catalogMatch.front, DEFAULT_PLACEHOLDER_LOGO);
  }
  return DEFAULT_PLACEHOLDER_LOGO;
}

export default function TrackOrder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const reduxProductsState = useSelector((state) => state.products?.products || {});
  const isAuthenticated = Boolean(user?.user || user);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedOrderIds, setExpandedOrderIds] = useState({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate(
        `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`,
        { replace: true }
      );
    }
  }, [authLoading, isAuthenticated, navigate, location.pathname, location.search]);

  const loadOrders = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/order/my?page=1&limit=25");
      const fetched = Array.isArray(res.data?.orders) ? res.data.orders : [];
      setOrders(fetched);
      const targetOrderId = new URLSearchParams(location.search).get("orderId");
      if (targetOrderId) {
        const matched = fetched.find(
          (o) =>
            String(o._id) === targetOrderId ||
            String(o.orderNumber || "") === targetOrderId
        );
        if (matched?._id) {
          setExpandedOrderIds((prev) => ({ ...prev, [matched._id]: true }));
        }
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load your order tracking details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, location.search]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadOrders();
    }
  }, [authLoading, isAuthenticated, loadOrders]);

  const toggleTrackingTimeline = (orderId) => {
    setExpandedOrderIds((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const filteredOrders = orders.filter((order) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const orderNum = String(order.orderNumber || order._id || "").toLowerCase();
    const hasMatchingItem = (order.items || []).some((it) =>
      String(it.productName || "").toLowerCase().includes(q)
    );
    return orderNum.includes(q) || hasMatchingItem;
  });

  if (authLoading || (!isAuthenticated && loading)) {
    return (
      <div className="min-h-[65vh] bg-[#F7F6F2] flex items-center justify-center">
        <div className="h-10 w-10 border-4 border-[#102A55] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#F7F6F2] text-[#242424] font-sans">
      {/* ─── EDITORIAL HEADER BAND ─── */}
      <section className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] mb-5 flex items-center gap-2"
          >
            <Link to="/" className="hover:text-[#102A55] transition-colors">
              Home
            </Link>
            <span className="text-[#CBD5E1]">/</span>
            <Link
              to="/userprofile"
              className="hover:text-[#102A55] transition-colors"
            >
              My Account
            </Link>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#102A55] font-semibold">
              Track Your Order
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Order Logistics
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#1E1E1E] tracking-tight leading-[1.08]">
                Track Your Order.
              </h1>
              <p className="text-sm sm:text-base text-[#5A5A5A] font-light leading-relaxed">
                View live order progress, delivery updates, and shipment details.
              </p>
            </div>

            {orders.length > 0 && (
              <div className="relative w-full lg:w-80">
                <FiSearch
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5A5A]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Order ID or product..."
                  className="w-full pl-10 pr-3.5 py-2.5 min-h-[44px] bg-white text-[#1E1E1E] placeholder:text-[#8A8A8A] border border-neutral-300 text-xs focus:border-[#102A55] outline-none transition-colors"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── MAIN CONTENT ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
          <AccountSidebar activeId="track-order" />

          <div className="flex-1 min-w-0">
            {/* Loading / Error / Empty / Orders */}
            {loading ? (
              <div className="border border-[#EAEAEA] bg-white py-16 text-center">
                <div className="h-10 w-10 border-4 border-[#102A55] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-[#5A5A5A]">
                  Loading your orders...
                </p>
              </div>
            ) : error ? (
              <div className="border border-red-200 bg-white p-8 text-center">
                <FiAlertCircle className="mx-auto text-red-600 mb-3" size={24} />
                <p className="text-sm text-red-800">{error}</p>
                <button
                  type="button"
                  onClick={loadOrders}
                  className="mt-5 px-6 py-3 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : orders.length === 0 ? (
              <div className="border border-[#EAEAEA] bg-white p-10 sm:p-14 text-center">
                <div className="w-12 h-12 bg-[#F7F6F2] border border-[#EAEAEA] text-[#102A55] flex items-center justify-center mx-auto mb-4">
                  <FiPackage size={20} />
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E]">
                  No Orders Found
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#5A5A5A] font-light max-w-md mx-auto leading-relaxed">
                  You have not placed any orders yet. Once you place an order,
                  live delivery stages and tracking updates will appear here.
                </p>
                <Link
                  to="/mens"
                  className="mt-6 inline-block bg-[#102A55] hover:bg-[#0A1D3D] text-white px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  Start Shopping
                </Link>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="border border-[#EAEAEA] bg-white p-10 text-center text-sm text-[#5A5A5A] font-light">
                No orders match &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="space-y-6">
                {filteredOrders.map((order) => {
                  const rawStatus = String(order.orderStatus || "pending").toLowerCase();
                  const isCancelled = rawStatus === "cancelled";
                  const isReturned = rawStatus === "returned";
                  const activeStageIdx = getStageIndex(rawStatus);
                  const totalAmount =
                    order.finalAmoutAfterCoinDeliverycharges ?? order.totalAmount ?? 0;

                  const hasCourierTracking = Boolean(
                    order.trackingUrl || order.trackingNumber || order.courierName
                  );
                  const isShippedOrLater = activeStageIdx >= 3;
                  const isExpanded = Boolean(expandedOrderIds[order._id]);

                  return (
                    <article
                      key={order._id}
                      className="border border-[#EAEAEA] bg-white overflow-hidden transition-colors hover:border-[#102A55]/40"
                    >
                      {/* Order Summary Header */}
                      <div className="bg-[#F7F6F2]/70 px-4 sm:px-6 py-4 border-b border-[#EAEAEA] grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs items-center">
                        <div className="min-w-0">
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] block mb-1">
                            Order ID
                          </span>
                          <span className="font-semibold text-[#1E1E1E] break-all">
                            {order.orderNumber || order._id}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] block mb-1">
                            Order Date
                          </span>
                          <span className="font-medium text-[#1E1E1E]">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] block mb-1">
                            Order Amount
                          </span>
                          <span className="font-semibold text-[#1E1E1E]">
                            ₹{CURRENCY_FORMATTER.format(Number(totalAmount))}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] block mb-1">
                            {order.estimatedDeliveryDate
                              ? "Estimated Delivery"
                              : "Payment Status"}
                          </span>
                          <span className="font-medium text-[#1E1E1E] capitalize">
                            {order.estimatedDeliveryDate
                              ? formatDate(order.estimatedDeliveryDate)
                              : `${order.paymentStatus || "pending"} (${order.paymentMethod || "UPI"})`}
                          </span>
                        </div>
                        <div className="sm:text-right">
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] block mb-1">
                            Order Status
                          </span>
                          <span
                            className={`inline-flex items-center px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] border ${
                              isCancelled
                                ? "bg-red-50 text-red-700 border-red-200"
                                : "bg-white text-[#102A55] border-[#EAEAEA]"
                            }`}
                          >
                            {rawStatus.replace(/_/g, " ")}
                          </span>
                        </div>
                      </div>

                      {/* Product Details & TRACK ORDER Action */}
                      <div className="divide-y divide-[#EAEAEA]">
                        {(order.items || []).map((item, idx) => (
                          <div
                            key={`${order._id}-${item.variantId || idx}`}
                            className="group p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F6F2]/40 transition-colors duration-200"
                          >
                            <div className="flex items-start gap-4 sm:gap-5 min-w-0">
                              {(() => {
                                const itemImg = getItemImage(item, reduxProductsState);
                                const isLogo = isPlaceholderLogo(itemImg);
                                return (
                                  <img
                                    src={itemImg}
                                    alt={item.productName}
                                    onError={(e) => handleImageFallback(e, DEFAULT_PLACEHOLDER_LOGO)}
                                    className={
                                      isLogo
                                        ? "w-20 h-24 sm:w-24 sm:h-28 object-contain p-3 opacity-35 bg-[#F7F6F2] border border-[#EAEAEA] shrink-0"
                                        : "w-20 h-24 sm:w-24 sm:h-28 object-cover object-top bg-[#F7F6F2] border border-[#EAEAEA] shrink-0"
                                    }
                                  />
                                );
                              })()}
                              <div className="min-w-0 flex-1">
                                <h3 className="font-serif text-base sm:text-lg font-normal text-[#1E1E1E] leading-snug">
                                  {item.productName}
                                </h3>
                                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[#5A5A5A]">
                                  {item.size && (
                                    <span className="px-2.5 py-0.5 bg-[#F7F6F2] border border-[#EAEAEA]">
                                      Size: <strong className="text-[#1E1E1E] font-medium">{item.size}</strong>
                                    </span>
                                  )}
                                  {item.color && (
                                    <span className="px-2.5 py-0.5 bg-[#F7F6F2] border border-[#EAEAEA]">
                                      Colour: <strong className="text-[#1E1E1E] font-medium">{item.color}</strong>
                                    </span>
                                  )}
                                  <span className="px-2.5 py-0.5 bg-[#F7F6F2] border border-[#EAEAEA]">
                                    Qty: <strong className="text-[#1E1E1E] font-medium">{item.quantity}</strong>
                                  </span>
                                </div>
                                <p className="mt-3 text-sm font-semibold text-[#1E1E1E]">
                                  ₹
                                  {CURRENCY_FORMATTER.format(
                                    Number(item.totalAmountofqty ?? item.sellingPrice ?? 0)
                                  )}
                                </p>
                              </div>
                            </div>

                            {idx === 0 && (
                              <div className="shrink-0 sm:pl-4">
                                <button
                                  type="button"
                                  onClick={() => toggleTrackingTimeline(order._id)}
                                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                                >
                                  <FiTruck size={14} />
                                  <span>{isExpanded ? "Hide Tracking" : "Track Order"}</span>
                                  {isExpanded ? (
                                    <FiChevronUp size={14} />
                                  ) : (
                                    <FiChevronDown size={14} />
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Expanded Tracking Timeline & Courier Info */}
                      {isExpanded && (
                        <div className="border-t border-[#EAEAEA] bg-[#F7F6F2]/50 px-4 sm:px-6 py-5 sm:py-6 space-y-5">
                          {!isCancelled ? (
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <p className="font-serif text-base sm:text-lg font-normal text-[#1E1E1E]">
                                  Order Tracking Timeline
                                </p>
                                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55]">
                                  {Math.round(((activeStageIdx + 1) / TIMELINE_STAGES.length) * 100)}% Complete
                                </span>
                              </div>
                              <div className="w-full h-1 bg-[#EAEAEA] overflow-hidden mb-5">
                                <div
                                  className="h-full bg-[#102A55] transition-all duration-500 ease-out"
                                  style={{
                                    width: `${Math.round(((activeStageIdx + 1) / TIMELINE_STAGES.length) * 100)}%`,
                                  }}
                                />
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
                                {TIMELINE_STAGES.map((stage, idx) => {
                                  const isCompleted =
                                    idx < activeStageIdx ||
                                    (idx === 5 && activeStageIdx === 5);
                                  const isActive = idx === activeStageIdx && !isCompleted;
                                  return (
                                    <div
                                      key={stage.id}
                                      className="flex items-center gap-2.5 sm:flex-col sm:items-start bg-white border border-[#EAEAEA] p-3.5"
                                    >
                                      <div
                                        className={`w-7 h-7 flex items-center justify-center text-xs font-semibold shrink-0 border ${
                                          isCompleted
                                            ? "bg-emerald-700 text-white border-emerald-700"
                                            : isActive
                                              ? "bg-[#102A55] text-white border-[#102A55]"
                                              : "bg-[#F7F6F2] text-[#8A8A8A] border-[#EAEAEA]"
                                        }`}
                                      >
                                        {isCompleted ? <FiCheck size={13} /> : idx + 1}
                                      </div>
                                      <div>
                                        <p
                                          className={`text-xs font-medium ${
                                            isCompleted || isActive
                                              ? "text-[#1E1E1E]"
                                              : "text-[#8A8A8A]"
                                          }`}
                                        >
                                          {stage.label}
                                        </p>
                                        <span
                                          className={`text-[10px] uppercase tracking-[0.14em] ${
                                            isCompleted
                                              ? "text-emerald-700 font-semibold"
                                              : isActive
                                                ? "text-[#102A55] font-semibold"
                                                : "text-[#8A8A8A]"
                                          }`}
                                        >
                                          {isCompleted
                                            ? "Completed"
                                            : isActive
                                              ? "Current"
                                              : "Pending"}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              {isReturned && (
                                <p className="mt-3 text-xs font-medium text-[#102A55]">
                                  Status: Order Returned
                                </p>
                              )}
                            </div>
                          ) : (
                            <p className="text-xs font-medium text-red-700">
                              This order was cancelled.
                            </p>
                          )}

                          <div className="pt-4 border-t border-[#EAEAEA] flex flex-wrap items-center justify-between gap-4 text-xs">
                            <div className="space-y-1">
                              {order.estimatedDeliveryDate && (
                                <p className="text-[#1E1E1E]">
                                  <span className="font-semibold">Estimated Delivery:</span>{" "}
                                  {formatDate(order.estimatedDeliveryDate)}
                                </p>
                              )}
                              {hasCourierTracking ? (
                                <p className="text-[#1E1E1E]">
                                  {order.courierName && (
                                    <span>
                                      <span className="font-semibold">Courier:</span>{" "}
                                      {order.courierName}{" "}
                                    </span>
                                  )}
                                  {order.trackingNumber && (
                                    <span>
                                      · <span className="font-semibold">Tracking ID:</span>{" "}
                                      <span className="font-mono">{order.trackingNumber}</span>
                                    </span>
                                  )}
                                </p>
                              ) : (
                                !isCancelled && (
                                  <p className="text-[#5A5A5A] font-light flex items-center gap-2">
                                    <FiTruck size={14} className="shrink-0 text-[#102A55]" />
                                    <span>
                                      {isShippedOrLater
                                        ? "Courier tracking details are not yet available for this shipment."
                                        : "Order has not shipped yet. Tracking details will appear once dispatched."}
                                    </span>
                                  </p>
                                )
                              )}
                            </div>

                            {order.trackingUrl && (
                              <a
                                href={order.trackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors"
                              >
                                <span>Track With Courier</span>
                                <FiExternalLink size={13} />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
