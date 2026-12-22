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
    <section className="min-h-screen bg-[#F7F6F2] px-3 py-6 sm:px-6 lg:px-8 font-sans text-[#102A55]">
      <div className="max-w-7xl mx-auto flex flex-col gap-6 lg:flex-row lg:gap-8">
        <AccountSidebar activeId="track-order" />

        <div className="flex-1 min-w-0">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-[#475569] mb-3 flex items-center gap-1.5"
          >
            <Link to="/" className="hover:text-[#102A55] transition-colors">
              Home
            </Link>
            <span className="text-neutral-300">/</span>
            <Link to="/userprofile" className="hover:text-[#102A55] transition-colors">
              My Account
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="text-[#102A55] font-medium">Track Your Order</span>
          </nav>

          {/* Page Heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#EAEAEA] flex items-center justify-center text-[#102A55] shrink-0 mt-0.5 shadow-xs">
              <FiTruck size={18} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#102A55]">
                Track Your Order
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#475569]">
                View live order progress, delivery updates, and shipment details
              </p>
            </div>
          </div>

          {orders.length > 0 && (
            <div className="relative w-full sm:w-72">
              <FiSearch
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Order ID or product..."
                className="w-full rounded-xl pl-10 pr-3.5 py-2.5 bg-white text-[#102A55] placeholder:text-neutral-500 border border-[#EAEAEA] text-xs focus:border-[#102A55] outline-none transition-colors shadow-xs"
              />
            </div>
          )}
        </div>

        {/* Loading / Error / Empty / Orders */}
        {loading ? (
          <div className="py-16 text-center">
            <div className="h-10 w-10 border-4 border-[#102A55] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="mt-4 text-xs uppercase tracking-wider text-[#475569]">
              Loading your orders...
            </p>
          </div>
        ) : error ? (
          <div className="border border-red-200 bg-red-50 p-6 text-center">
            <FiAlertCircle className="mx-auto text-red-600 mb-2" size={24} />
            <p className="text-sm text-red-800">{error}</p>
            <button
              type="button"
              onClick={loadOrders}
              className="mt-4 px-5 py-2 bg-black text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#102A55] transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-10 sm:p-14 text-center">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#102A55] flex items-center justify-center mx-auto mb-3">
              <FiPackage size={22} />
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-neutral-900">
              No Orders Found
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-neutral-500 max-w-md mx-auto">
              You have not placed any orders yet. Once you place an order, live
              delivery stages and tracking updates will appear here.
            </p>
            <Link
              to="/mens"
              className="mt-6 inline-block rounded-xl bg-[#102A55] text-white px-6 py-2.5 text-xs font-medium hover:bg-[#0A1D3D] transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#EAEAEA] bg-white p-8 text-center text-sm text-[#475569]">
            No orders match "{searchQuery}".
          </div>
        ) : (
          <div className="space-y-5">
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
                  className="rounded-2xl border border-neutral-200 bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-[#102A55]/30"
                >
                  {/* Order Summary Header */}
                  <div className="bg-neutral-50/70 px-5 sm:px-6 py-4 border-b border-neutral-200/80 grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs items-center">
                    <div>
                      <span className="text-[11px] text-neutral-400 block">
                        Order ID
                      </span>
                      <span className="font-semibold text-neutral-900">
                        {order.orderNumber || order._id}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-neutral-400 block">
                        Order Date
                      </span>
                      <span className="font-medium text-neutral-800">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-neutral-400 block">
                        Order Amount
                      </span>
                      <span className="font-semibold text-neutral-900">
                        ₹{CURRENCY_FORMATTER.format(Number(totalAmount))}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-neutral-400 block">
                        {order.estimatedDeliveryDate
                          ? "Estimated Delivery"
                          : "Payment Status"}
                      </span>
                      <span className="font-medium text-neutral-800 capitalize">
                        {order.estimatedDeliveryDate
                          ? formatDate(order.estimatedDeliveryDate)
                          : `${order.paymentStatus || "pending"} (${order.paymentMethod || "UPI"})`}
                      </span>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-[11px] text-neutral-400 block mb-1">
                        Order Status
                      </span>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium capitalize ${
                          isCancelled
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-blue-50 text-[#102A55] border border-blue-200/70"
                        }`}
                      >
                        {rawStatus.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>

                  {/* Product Details & TRACK ORDER Action */}
                  <div className="divide-y divide-neutral-100">
                    {(order.items || []).map((item, idx) => (
                      <div
                        key={`${order._id}-${item.variantId || idx}`}
                        className="group p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/70 transition-colors duration-200"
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
                                    ? "w-20 h-24 sm:w-24 sm:h-28 rounded-xl object-contain p-3 opacity-35 bg-neutral-100 border border-neutral-200 shrink-0"
                                    : "w-20 h-24 sm:w-24 sm:h-28 rounded-xl object-cover object-top bg-neutral-100 border border-neutral-200 shrink-0 transition-transform duration-300 group-hover:scale-105"
                                }
                              />
                            );
                          })()}
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm sm:text-base font-semibold text-neutral-900 leading-snug">
                              {item.productName}
                            </h3>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-neutral-600">
                              {item.size && (
                                <span className="px-2.5 py-0.5 rounded-lg bg-neutral-50 border border-neutral-200">
                                  Size: <strong className="text-neutral-900">{item.size}</strong>
                                </span>
                              )}
                              {item.color && (
                                <span className="px-2.5 py-0.5 rounded-lg bg-neutral-50 border border-neutral-200">
                                  Colour: <strong className="text-neutral-900">{item.color}</strong>
                                </span>
                              )}
                              <span className="px-2.5 py-0.5 rounded-lg bg-neutral-50 border border-neutral-200">
                                Qty: <strong className="text-neutral-900">{item.quantity}</strong>
                              </span>
                            </div>
                            <p className="mt-2.5 text-sm font-semibold text-neutral-900">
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
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 bg-[#102A55] hover:bg-black hover:-translate-y-0.5 hover:shadow-md text-white text-xs font-medium tracking-wide transition-all duration-200 cursor-pointer"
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
                    <div className="border-t border-neutral-200/80 bg-neutral-50/50 px-5 sm:px-6 py-5 space-y-5">
                      {!isCancelled ? (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs font-semibold text-neutral-700">
                              Order Tracking Timeline
                            </p>
                            <span className="text-[11px] font-semibold text-[#102A55]">
                              {Math.round(((activeStageIdx + 1) / TIMELINE_STAGES.length) * 100)}% Complete
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-neutral-200/80 rounded-full overflow-hidden mb-4">
                            <div
                              className="h-full bg-[#102A55] rounded-full transition-all duration-500 ease-out"
                              style={{
                                width: `${Math.round(((activeStageIdx + 1) / TIMELINE_STAGES.length) * 100)}%`,
                              }}
                            />
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                            {TIMELINE_STAGES.map((stage, idx) => {
                              const isCompleted =
                                idx < activeStageIdx ||
                                (idx === 5 && activeStageIdx === 5);
                              const isActive = idx === activeStageIdx && !isCompleted;
                              return (
                                <div
                                  key={stage.id}
                                  className="flex items-center gap-2.5 sm:flex-col sm:items-start rounded-xl bg-white border border-neutral-200/80 p-3"
                                >
                                  <div
                                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 border ${
                                      isCompleted
                                        ? "bg-emerald-600 text-white border-emerald-600"
                                        : isActive
                                          ? "bg-[#102A55] text-white border-[#102A55] ring-4 ring-blue-100"
                                          : "bg-neutral-50 text-neutral-400 border-neutral-200"
                                    }`}
                                  >
                                    {isCompleted ? <FiCheck size={13} /> : idx + 1}
                                  </div>
                                  <div>
                                    <p
                                      className={`text-xs font-medium ${
                                        isCompleted || isActive
                                          ? "text-neutral-900"
                                          : "text-neutral-400"
                                      }`}
                                    >
                                      {stage.label}
                                    </p>
                                    <span
                                      className={`text-[11px] ${
                                        isCompleted
                                          ? "text-emerald-600 font-medium"
                                          : isActive
                                            ? "text-[#102A55] font-medium"
                                            : "text-neutral-400"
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

                      <div className="pt-4 border-t border-neutral-200/80 flex flex-wrap items-center justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          {order.estimatedDeliveryDate && (
                            <p className="text-neutral-700">
                              <span className="font-semibold">Estimated Delivery:</span>{" "}
                              {formatDate(order.estimatedDeliveryDate)}
                            </p>
                          )}
                          {hasCourierTracking ? (
                            <p className="text-neutral-700">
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
                              <p className="text-neutral-500 flex items-center gap-1.5">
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
                            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 bg-[#102A55] hover:bg-black text-white text-xs font-medium transition-colors"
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
  );
}
