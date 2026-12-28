import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiPackage,
  FiRefreshCw,
  FiUpload,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../components/service/axios";
import { useAuth } from "../components/service/AuthContext";
import { useSelector } from "react-redux";
import { getProductByIdOrSlug } from "../data/allProducts";
import {
  resolveImageUrl,
  handleImageFallback,
  DEFAULT_PLACEHOLDER_LOGO,
  isPlaceholderLogo,
} from "../utils/resolveImage";
import AccountSidebar from "../components/Account/AccountSidebar";

const RETURN_REASONS = [
  "Size Issue",
  "Wrong Product Received",
  "Damaged Product",
  "Quality Issue",
  "Product Not as Expected",
  "Other",
];

const RETURN_STATUS_STEPS = [
  "Requested",
  "Approved",
  "Pickup Scheduled",
  "Picked Up",
  "Received",
  "Refund Processing",
  "Refunded",
];

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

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

function getReturnEligibility(order) {
  const status = String(order?.orderStatus || "").toLowerCase();
  if (status === "returned") {
    return { eligible: false, reason: "Order already returned" };
  }
  if (status === "cancelled") {
    return { eligible: false, reason: "Cancelled orders cannot be returned" };
  }
  if (status !== "delivered") {
    return {
      eligible: false,
      reason: "Eligible once order is delivered",
    };
  }

  const now = Date.now();
  if (order?.returnEligibleTill) {
    const deadline = new Date(order.returnEligibleTill).getTime();
    if (!Number.isNaN(deadline) && now > deadline) {
      return {
        eligible: false,
        reason: "7-day return window expired",
      };
    }
    return { eligible: true, reason: `Eligible until ${formatDate(order.returnEligibleTill)}` };
  }

  const deliveredDate = order?.deliveredAt || order?.updatedAt || order?.createdAt;
  if (deliveredDate) {
    const msDiff = now - new Date(deliveredDate).getTime();
    const days = msDiff / (1000 * 60 * 60 * 24);
    if (days > 7) {
      return { eligible: false, reason: "7-day return window expired" };
    }
  }

  return { eligible: true, reason: "Eligible within 7-day return policy" };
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

export default function ReturnOrder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const reduxProductsState = useSelector((state) => state.products?.products || {});
  const isAuthenticated = Boolean(user?.user || user);

  const [orders, setOrders] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Active return form state
  const [selectedTarget, setSelectedTarget] = useState(null); // { order, item, maxQty }
  const [returnQty, setReturnQty] = useState(1);
  const [returnReason, setReturnReason] = useState("");
  const [comments, setComments] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`, {
        replace: true,
      });
    }
  }, [authLoading, isAuthenticated, navigate, location.pathname]);

  const loadOrdersAndReturns = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/order/my?page=1&limit=25");
      const list = Array.isArray(res.data?.orders) ? res.data.orders : [];
      setOrders(list);

      // Optional backend return requests endpoint if available
      try {
        const retRes = await api.get("/order/returns/my");
        if (Array.isArray(retRes.data?.returns)) {
          setReturnRequests(retRes.data.returns);
        }
      } catch {
        // Backend return requests endpoint may not exist yet
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load your orders right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadOrdersAndReturns();
    }
  }, [authLoading, isAuthenticated, loadOrdersAndReturns]);

  const requestedQtyByItemKey = useMemo(() => {
    const map = new Map();
    returnRequests.forEach((req) => {
      const key = `${req.orderId}-${req.variantId || req.productId}`;
      const status = String(req.status || "").toLowerCase();
      if (status !== "rejected") {
        map.set(key, (map.get(key) || 0) + Number(req.quantity || 1));
      }
    });
    return map;
  }, [returnRequests]);

  const openReturnForm = (order, item, maxQty) => {
    setSelectedTarget({ order, item, maxQty });
    setReturnQty(1);
    setReturnReason("");
    setComments("");
    setUploadedFiles([]);
    setSubmitError("");
    setSubmittedRecord(null);
  };

  const closeReturnForm = () => {
    setSelectedTarget(null);
    setSubmitError("");
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    setUploadedFiles(files);
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    if (!selectedTarget) return;

    setSubmitError("");
    if (!returnReason) {
      setSubmitError("Please select a return reason.");
      return;
    }

    const { order, item, maxQty } = selectedTarget;
    if (returnQty < 1 || returnQty > maxQty) {
      setSubmitError(`Quantity must be between 1 and ${maxQty}.`);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("orderId", order._id);
      formData.append("orderNumber", order.orderNumber || order._id);
      formData.append(
        "productId",
        typeof item.productId === "object" ? item.productId._id : item.productId
      );
      formData.append(
        "variantId",
        typeof item.variantId === "object" ? item.variantId._id : item.variantId
      );
      formData.append("quantity", String(returnQty));
      formData.append("reason", returnReason);
      formData.append("comments", comments.trim());
      uploadedFiles.forEach((file) => formData.append("images", file));

      const res = await api.post("/order/return", formData);
      const created = res.data?.returnRequest || res.data;
      setSubmittedRecord(created);
      setReturnRequests((prev) => [created, ...prev]);
      toast.success("Return request submitted successfully.");
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404 || status === 501) {
        setSubmitError(
          "Return request submission is not yet connected to the backend API (/api/order/return). Please contact Customer Support with your Order ID to initiate a return."
        );
      } else {
        setSubmitError(
          err?.response?.data?.message ||
            "Unable to submit return request right now. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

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
              Return Your Order
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Returns &amp; Exchanges
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#1E1E1E] tracking-tight leading-[1.08]">
                Return Your Order.
              </h1>
              <p className="text-sm sm:text-base text-[#5A5A5A] font-light leading-relaxed">
                Select an eligible delivered item from your orders to initiate a
                return.{" "}
                <Link
                  to="/refund"
                  className="text-[#102A55] font-medium underline underline-offset-4 hover:text-[#0A1D3D]"
                >
                  View Return &amp; Refund Policy
                </Link>
              </p>
            </div>

            <Link
              to="/track-order"
              className="inline-flex items-center justify-center gap-2 border border-[#EAEAEA] bg-white hover:border-[#102A55] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#102A55] transition-colors shrink-0"
            >
              <FiPackage size={15} />
              <span>Track Your Order</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── MAIN CONTENT ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
          <AccountSidebar activeId="return-order" />

          <div className="flex-1 min-w-0">
            {/* Submitted Confirmation View (only shown if backend returned a real created record) */}
            {submittedRecord && (
              <div className="mb-8 border border-emerald-200 bg-white p-6">
                <div className="flex items-start gap-3">
                  <FiCheckCircle className="text-emerald-700 shrink-0 mt-0.5" size={20} />
                  <div className="flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                      Confirmation
                    </p>
                    <h2 className="font-serif text-lg font-normal text-[#1E1E1E] mt-0.5">
                      Return Request Submitted
                    </h2>
                    <p className="mt-1.5 text-xs text-[#5A5A5A]">
                      Return Request ID:{" "}
                      <strong className="font-mono text-[#1E1E1E]">
                        {submittedRecord.returnRequestId || submittedRecord._id}
                      </strong>{" "}
                      · Status:{" "}
                      <strong className="text-[#1E1E1E]">
                        {submittedRecord.status || "Requested"}
                      </strong>
                    </p>
                    {selectedTarget && (
                      <p className="mt-1 text-xs text-[#5A5A5A]">
                        Order #{selectedTarget.order.orderNumber || selectedTarget.order._id} ·{" "}
                        {selectedTarget.item.productName} (Qty: {returnQty})
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Active Return Requests Tracker (if any exist from backend) */}
            {returnRequests.length > 0 && (
              <div className="mb-8 border border-[#EAEAEA] bg-white p-5 sm:p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                  Active Requests
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] mt-1 mb-5">
                  Your Return Requests
                </h2>
                <div className="space-y-4">
                  {returnRequests.map((req) => {
                    const status = req.status || "Requested";
                    const isRejected = status.toLowerCase() === "rejected";
                    const activeIdx = RETURN_STATUS_STEPS.findIndex(
                      (s) => s.toLowerCase() === status.toLowerCase()
                    );
                    return (
                      <div
                        key={req._id || req.returnRequestId}
                        className="bg-[#F7F6F2]/50 border border-[#EAEAEA] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAEAEA]">
                          <div className="text-xs">
                            <span className="font-semibold text-[#1E1E1E]">
                              Return ID: {req.returnRequestId || req._id}
                            </span>
                            <span className="mx-2 text-[#CBD5E1]">|</span>
                            <span className="text-[#5A5A5A]">
                              Order #{req.orderNumber || req.orderId}
                            </span>
                          </div>
                          <span
                            className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] border ${
                              isRejected
                                ? "bg-red-50 text-red-700 border-red-200"
                                : "bg-white text-[#102A55] border-[#EAEAEA]"
                            }`}
                          >
                            {status}
                          </span>
                        </div>

                        {!isRejected && (
                          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                            {RETURN_STATUS_STEPS.map((step, idx) => {
                              const done = activeIdx >= idx;
                              return (
                                <div
                                  key={step}
                                  className="flex items-center gap-2 shrink-0"
                                >
                                  <span
                                    className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] border ${
                                      done
                                        ? "bg-[#102A55] text-white border-[#102A55]"
                                        : "bg-white text-[#8A8A8A] border-[#EAEAEA]"
                                    }`}
                                  >
                                    {step}
                                  </span>
                                  {idx < RETURN_STATUS_STEPS.length - 1 && (
                                    <span className="text-[#CBD5E1] text-xs">→</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Loading / Error / Empty / Orders List */}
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
                  onClick={loadOrdersAndReturns}
                  className="mt-5 px-6 py-3 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : orders.length === 0 ? (
              <div className="border border-[#EAEAEA] bg-white p-10 sm:p-14 text-center">
                <div className="w-12 h-12 bg-[#F7F6F2] border border-[#EAEAEA] text-[#102A55] flex items-center justify-center mx-auto mb-4">
                  <FiRefreshCw size={20} />
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E]">
                  No Orders Found
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#5A5A5A] font-light max-w-md mx-auto leading-relaxed">
                  You have not placed any orders yet. Delivered orders eligible
                  under our 7-day return policy will appear here.
                </p>
                <Link
                  to="/mens"
                  className="mt-6 inline-block bg-[#102A55] hover:bg-[#0A1D3D] text-white px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  Explore Collection
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => {
                  const eligibility = getReturnEligibility(order);
                  const orderTotal =
                    order.finalAmoutAfterCoinDeliverycharges ?? order.totalAmount ?? 0;

                  return (
                    <article
                      key={order._id}
                      className="border border-[#EAEAEA] bg-white overflow-hidden transition-colors hover:border-[#102A55]/40"
                    >
                      {/* Order Header */}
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
                            Delivery Date
                          </span>
                          <span className="font-medium text-[#1E1E1E]">
                            {order.deliveredAt ? formatDate(order.deliveredAt) : "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] block mb-1">
                            Order Amount
                          </span>
                          <span className="font-semibold text-[#1E1E1E]">
                            ₹{CURRENCY_FORMATTER.format(Number(orderTotal))}
                          </span>
                        </div>
                        <div className="sm:text-right">
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#5A5A5A] block mb-1">
                            Delivery Status
                          </span>
                          <span className="inline-flex items-center px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-white text-[#102A55] border border-[#EAEAEA]">
                            {String(order.orderStatus || "pending").replace(/_/g, " ")}
                          </span>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="divide-y divide-[#EAEAEA]">
                        {(order.items || []).map((item, idx) => {
                          const vid =
                            typeof item.variantId === "object"
                              ? item.variantId?._id
                              : item.variantId;
                          const pid =
                            typeof item.productId === "object"
                              ? item.productId?._id
                              : item.productId;
                          const alreadyRequested =
                            requestedQtyByItemKey.get(`${order._id}-${vid || pid}`) || 0;
                          const remainingQty = Math.max(
                            0,
                            Number(item.quantity || 1) - alreadyRequested
                          );
                          const canReturnItem = eligibility.eligible && remainingQty > 0;

                          return (
                            <div
                              key={`${order._id}-${vid || pid}-${idx}`}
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
                                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                                    <span className="text-sm font-semibold text-[#1E1E1E]">
                                      ₹
                                      {CURRENCY_FORMATTER.format(
                                        Number(item.totalAmountofqty ?? item.sellingPrice ?? 0)
                                      )}
                                    </span>
                                    <span className="text-[#5A5A5A] font-light">
                                      {alreadyRequested >= Number(item.quantity || 1)
                                        ? "Return already requested for all units"
                                        : eligibility.reason}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="shrink-0 sm:pl-4">
                                {canReturnItem ? (
                                  <button
                                    type="button"
                                    onClick={() => openReturnForm(order, item, remainingQty)}
                                    className="w-full sm:w-auto px-5 py-3 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                                  >
                                    Return Item
                                  </button>
                                ) : (
                                  <span className="inline-block w-full sm:w-auto text-center px-4 py-2.5 border border-[#EAEAEA] bg-[#F7F6F2] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A8A8A]">
                                    Not Eligible
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Return Request Modal / Drawer */}
            {selectedTarget && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Return Request Form"
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
              >
                <div className="w-full max-w-lg bg-white border border-[#EAEAEA] shadow-2xl p-4 sm:p-8 my-8">
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EAEAEA]">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                        Order #{selectedTarget.order.orderNumber || selectedTarget.order._id}
                      </span>
                      <h2 className="mt-1 font-serif text-2xl font-normal text-[#1E1E1E]">
                        Request Item Return
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={closeReturnForm}
                      aria-label="Close return form"
                      className="p-1.5 text-[#5A5A5A] hover:text-[#1E1E1E] transition-colors cursor-pointer"
                    >
                      <FiX size={18} />
                    </button>
                  </div>

                  <form onSubmit={handleSubmitReturn} className="mt-5 space-y-4">
                    <div className="flex items-center gap-3.5 bg-[#F7F6F2] p-3.5 border border-[#EAEAEA]">
                      {(() => {
                        const modalImg = getItemImage(selectedTarget.item, reduxProductsState);
                        const isLogo = isPlaceholderLogo(modalImg);
                        return (
                          <img
                            src={modalImg}
                            alt={selectedTarget.item.productName}
                            onError={(e) => handleImageFallback(e, DEFAULT_PLACEHOLDER_LOGO)}
                            className={
                              isLogo
                                ? "w-12 h-16 object-contain p-1.5 opacity-35 bg-white border border-[#EAEAEA] shrink-0"
                                : "w-12 h-16 object-cover bg-white border border-[#EAEAEA] shrink-0"
                            }
                          />
                        );
                      })()}
                      <div className="min-w-0 text-xs">
                        <p className="font-serif text-sm text-[#1E1E1E] truncate">
                          {selectedTarget.item.productName}
                        </p>
                        <p className="text-[#5A5A5A] mt-0.5 font-light">
                          Size: {selectedTarget.item.size} · Colour:{" "}
                          {selectedTarget.item.color}
                        </p>
                      </div>
                    </div>

                    {selectedTarget.maxQty > 1 && (
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                          Quantity to Return
                        </label>
                        <select
                          value={returnQty}
                          onChange={(e) => setReturnQty(Number(e.target.value))}
                          className="w-full border border-neutral-300 px-3.5 py-2.5 min-h-[44px] text-sm bg-white text-neutral-900 focus:border-[#102A55] outline-none transition-colors"
                        >
                          {Array.from(
                            { length: selectedTarget.maxQty },
                            (_, i) => i + 1
                          ).map((qty) => (
                            <option key={qty} value={qty}>
                              {qty}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                        Return Reason <span className="text-[#ED1C24]">*</span>
                      </label>
                      <select
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        required
                        className="w-full border border-neutral-300 px-3.5 py-2.5 min-h-[44px] text-sm bg-white text-neutral-900 focus:border-[#102A55] outline-none transition-colors"
                      >
                        <option value="">Select a reason</option>
                        {RETURN_REASONS.map((reason) => (
                          <option key={reason} value={reason}>
                            {reason}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                        Additional Comments
                      </label>
                      <textarea
                        rows={3}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder="Share details about the issue (optional)"
                        className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#102A55] outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                        Upload Product Images (Optional)
                      </label>
                      <label className="flex items-center justify-center gap-2 border border-dashed border-neutral-300 px-4 py-3 text-xs text-[#5A5A5A] hover:border-[#102A55] transition-colors cursor-pointer">
                        <FiUpload size={14} />
                        <span>
                          {uploadedFiles.length > 0
                            ? `${uploadedFiles.length} file(s) selected`
                            : "Choose up to 4 images"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {submitError && (
                      <div className="border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                        {submitError}
                      </div>
                    )}

                    <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                      <button
                        type="button"
                        onClick={closeReturnForm}
                        className="w-full sm:w-auto px-5 py-3 border border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5A5A5A] hover:border-[#102A55] hover:text-[#102A55] transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full sm:w-auto px-6 py-3 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {submitting ? "Submitting..." : "Submit Return Request"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="mt-8">
              <Link
                to="/userprofile"
                className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5A5A5A] hover:text-[#102A55] transition-colors"
              >
                <FiArrowLeft size={14} />
                <span>Back to My Account</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
