import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiStar, FiEdit3, FiTrash2, FiThumbsUp, FiX,
  FiChevronLeft, FiChevronRight, FiPackage, FiAlertCircle,
  FiCheck, FiLoader
} from "react-icons/fi";
import api from "../components/service/axios";
import { useAuth } from "./service/AuthContext";

/* ─── Star picker ─────────────────────────────────────────── */
const StarPicker = ({ value, onChange, size = 24 }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((s) => (
      <button
        key={s}
        type="button"
        onClick={() => onChange(s)}
        className="transition-transform hover:scale-110 focus:outline-none"
      >
        <FiStar
          size={size}
          className={`transition-colors ${
            s <= value
              ? "fill-amber-400 text-amber-400"
              : "text-gray-300 hover:text-amber-300"
          }`}
        />
      </button>
    ))}
  </div>
);

/* ─── Static star display ─────────────────────────────────── */
const Stars = ({ rating, size = 14 }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <FiStar
        key={s}
        size={size}
        className={s <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-gray-200 fill-gray-200"}
      />
    ))}
  </div>
);

/* ─── Toast ───────────────────────────────────────────────── */
const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <div className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-full shadow-xl text-sm font-medium transition-all
      ${toast.type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}>
      {toast.type === "success" ? <FiCheck size={14} /> : <FiAlertCircle size={14} />}
      {toast.message}
    </div>
  );
};

/* ─── Breakdown sub-rating row ────────────────────────────── */
const BreakdownRow = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between gap-4">
    <span className="text-xs font-medium text-gray-500 w-28 shrink-0">{label}</span>
    <StarPicker value={value} onChange={onChange} size={18} />
  </div>
);

/* ═══════════════════════════════════════════════════════════
   REVIEW FORM MODAL
═══════════════════════════════════════════════════════════ */
const ReviewModal = ({ item, existingReview, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    rating: existingReview?.rating || 0,
    title: existingReview?.title || "",
    comment: existingReview?.comment || "",
    ratingBreakdown: {
      fit: existingReview?.ratingBreakdown?.fit || 0,
      quality: existingReview?.ratingBreakdown?.quality || 0,
      valueForMoney: existingReview?.ratingBreakdown?.valueForMoney || 0,
    },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isEdit = Boolean(existingReview);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const setBreakdown = (key, val) =>
    setForm((f) => ({ ...f, ratingBreakdown: { ...f.ratingBreakdown, [key]: val } }));

  const handleSubmit = async () => {
    if (!form.rating) { setError("Please select an overall rating."); return; }
    if (!form.comment.trim()) { setError("Please write a comment."); return; }
    setError("");
    setLoading(true);
    try {
      const payload = {
        variantId: item.variantId,
        rating: form.rating,
        title: form.title,
        comment: form.comment,
        ratingBreakdown: form.ratingBreakdown,
      };
      if (isEdit) {
        await api.put(`/review/update/${existingReview._id}`, payload);
        onSuccess("Review updated successfully!");
      } else {
        await api.post("/review", payload);
        onSuccess("Review submitted successfully!");
      }
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-2xl">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {isEdit ? "Edit Review" : "Write a Review"}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{item.productName} · {item.size} · {item.color}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
            <FiX size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Overall rating */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Overall Rating *</label>
            <StarPicker value={form.rating} onChange={(v) => set("rating", v)} size={28} />
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Review Title</label>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Summarise your experience..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#927f68]/30 focus:border-[#927f68] transition-all"
            />
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Your Review *</label>
            <textarea
              value={form.comment}
              onChange={(e) => set("comment", e.target.value)}
              placeholder="Tell us about the fit, quality, and your overall experience..."
              rows={4}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#927f68]/30 focus:border-[#927f68] transition-all resize-none"
            />
          </div>

          {/* Breakdown */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Detailed Ratings</label>
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <BreakdownRow label="Fit" value={form.ratingBreakdown.fit} onChange={(v) => setBreakdown("fit", v)} />
              <BreakdownRow label="Quality" value={form.ratingBreakdown.quality} onChange={(v) => setBreakdown("quality", v)} />
              <BreakdownRow label="Value for Money" value={form.ratingBreakdown.valueForMoney} onChange={(v) => setBreakdown("valueForMoney", v)} />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 text-sm">
              <FiAlertCircle size={14} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-[#927f68] hover:bg-[#7a6650] text-white text-sm font-semibold transition-all hover:shadow-lg hover:shadow-[#927f68]/25 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <FiLoader size={14} className="animate-spin" />}
              {isEdit ? "Update Review" : "Submit Review"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   REVIEW CARD (existing review display)
═══════════════════════════════════════════════════════════ */
const ReviewCard = ({ review, onEdit, onDelete, onLike }) => {
  const [likeLoading, setLikeLoading] = useState(false);

  const handleLike = async () => {
    setLikeLoading(true);
    await onLike(review._id, review.isLiked ? "unlike" : "like");
    setLikeLoading(false);
  };

  const bd = review.ratingBreakdown || {};

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-[#927f68] flex items-center justify-center text-white text-sm font-bold shrink-0">
            {review.title?.[0]?.toUpperCase() || "R"}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 leading-tight">{review.title || "Review"}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {new Date(review.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shrink-0">
          {review.rating} <FiStar size={10} className="fill-white" />
        </div>
      </div>

      <Stars rating={review.rating} />

      <p className="text-sm text-gray-600 leading-relaxed mt-2.5 mb-3">{review.comment}</p>

      {/* Breakdown pills */}
      {(bd.fit || bd.quality || bd.valueForMoney) ? (
        <div className="flex flex-wrap gap-2 mb-3">
          {bd.fit > 0 && <span className="text-[11px] bg-amber-50 border border-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">Fit: {bd.fit}/5</span>}
          {bd.quality > 0 && <span className="text-[11px] bg-amber-50 border border-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">Quality: {bd.quality}/5</span>}
          {bd.valueForMoney > 0 && <span className="text-[11px] bg-amber-50 border border-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">Value: {bd.valueForMoney}/5</span>}
        </div>
      ) : null}

      {/* Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-50">
        <button
          onClick={handleLike}
          disabled={likeLoading}
          className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all
            ${review.isLiked
              ? "bg-[#927f68] text-white"
              : "bg-gray-100 text-gray-500 hover:bg-[#927f68]/10 hover:text-[#927f68]"
            } disabled:opacity-50`}
        >
          <FiThumbsUp size={12} />
          {review.likes || 0} Helpful
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(review)}
            className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-[#927f68] px-2 py-1.5 rounded-lg hover:bg-[#927f68]/10 transition-all"
          >
            <FiEdit3 size={12} /> Edit
          </button>
          <button
            onClick={() => onDelete(review._id)}
            className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-red-500 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-all"
          >
            <FiTrash2 size={12} /> Delete
          </button>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   ORDER ITEM ROW (pick what to review)
═══════════════════════════════════════════════════════════ */
const OrderItemRow = ({ item, order, existingReview, onWriteReview }) => (
  <div className="flex items-center justify-between gap-4 p-4 bg-gray-50 hover:bg-amber-50/50 rounded-xl border border-gray-100 hover:border-amber-200 transition-all group">
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-10 h-10 rounded-xl bg-[#927f68]/10 flex items-center justify-center shrink-0">
        <FiPackage size={16} className="text-[#927f68]" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">{item.productName}</p>
        <p className="text-xs text-gray-500 mt-0.5">
          Size: {item.size} · {item.color} · ₹{item.sellingPrice.toLocaleString()}
        </p>
        <p className="text-[10px] text-gray-400 mt-0.5">Order #{order.orderNumber}</p>
      </div>
    </div>

    {existingReview ? (
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">
          <FiCheck size={10} /> Reviewed
        </div>
        <button
          onClick={() => onWriteReview(item, order, existingReview)}
          className="text-xs text-[#927f68] hover:text-[#7a6650] font-medium px-2 py-1 rounded-lg hover:bg-[#927f68]/10 transition-all"
        >
          Edit
        </button>
      </div>
    ) : (
      <button
        onClick={() => onWriteReview(item, order, null)}
        className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-[#927f68] border border-[#927f68]/40 hover:border-[#927f68] hover:bg-[#927f68] hover:text-white px-3 py-1.5 rounded-xl transition-all group-hover:shadow-sm"
      >
        <FiEdit3 size={12} /> Write Review
      </button>
    )}
  </div>
);

/* ═══════════════════════════════════════════════════════════
   MAIN REVIEW PAGE
═══════════════════════════════════════════════════════════ */
const ReviewPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
const currentUserEmail = user?.email || user?.user?.email;
  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Reviews state — keyed by variantId
  const [reviewsByVariant, setReviewsByVariant] = useState({});
  const [reviewsLoading, setReviewsLoading] = useState({});

  // UI state
  const [activeTab, setActiveTab] = useState("pending"); // "pending" | "reviewed"
  const [modal, setModal] = useState(null); // { item, order, existingReview }
  const [deleteConfirm, setDeleteConfirm] = useState(null); // reviewId
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  /* ── Fetch orders ── */
  const fetchOrders = useCallback(async (page = 1) => {
    setOrdersLoading(true);
    try {
      const res = await api.get(`/order/my?page=${page}&limit=10`);
      const data = res.data;
      setOrders(data.orders || []);
      setTotalPages(data.totalPages || 1);
      setCurrentPage(page);

      // Fetch reviews for all unique variantIds
      const variantIds = [
        ...new Set(
          (data.orders || []).flatMap((o) => o.items.map((i) => i.variantId))
        ),
      ];
      variantIds.forEach((vid) => fetchReviewsForVariant(vid));
    } catch (err) {
      showToast("Failed to load orders.", "error");
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  /* ── Fetch reviews for a variant ── */
  const fetchReviewsForVariant = useCallback(async (variantId) => {
    if (!variantId) return;
    setReviewsLoading((prev) => ({ ...prev, [variantId]: true }));
    try {
      const res = await api.get(`/review?variantId=${variantId}`);
      const reviews = res.data?.reviews || res.data || [];
      setReviewsByVariant((prev) => ({ ...prev, [variantId]: reviews }));
    } catch {
      setReviewsByVariant((prev) => ({ ...prev, [variantId]: [] }));
    } finally {
      setReviewsLoading((prev) => ({ ...prev, [variantId]: false }));
    }
  }, []);

  useEffect(() => { fetchOrders(1); }, [fetchOrders]);

  /* ── Flat list of all order items with review status ── */
const allItems = orders.flatMap((order) =>
  order.items.map((item) => {
    const variantReviews = reviewsByVariant[item.variantId] || [];
    const myReview = variantReviews.find(
      (r) => currentUserEmail && r.user?.email === currentUserEmail
    );
    return {
      item,
      order,
      review: myReview || null,
    };
  })
);

  const pendingItems   = allItems.filter((x) => !x.review);
  const reviewedItems  = allItems.filter((x) => x.review);

  /* ── Like / Unlike ── */
  const handleLike = async (reviewId, action) => {
    try {
      await api.post(`/review/like/${reviewId}`, { action });
      // Re-fetch reviews for all variants to sync likes
      const variantIds = Object.keys(reviewsByVariant);
      variantIds.forEach((vid) => fetchReviewsForVariant(vid));
    } catch {
      showToast("Failed to update like.", "error");
    }
  };

  /* ── Delete ── */
  const handleDelete = async (reviewId) => {
    try {
      await api.delete(`/review/delete/${reviewId}`);
      showToast("Review deleted.");
      setDeleteConfirm(null);
      const variantIds = Object.keys(reviewsByVariant);
      variantIds.forEach((vid) => fetchReviewsForVariant(vid));
    } catch {
      showToast("Failed to delete review.", "error");
    }
  };

  /* ── After submit / edit ── */
  const handleReviewSuccess = (message) => {
    showToast(message);
    const variantIds = Object.keys(reviewsByVariant);
    variantIds.forEach((vid) => fetchReviewsForVariant(vid));
  };

  /* ── Derived counts ── */
  const totalReviews = reviewedItems.length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');
        .tab-active   { color: #927f68; border-bottom: 2px solid #927f68; }
        .tab-inactive { color: #9ca3af; border-bottom: 2px solid transparent; }
      `}</style>

      <Toast toast={toast} />

      {/* Delete confirm dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-base font-bold text-gray-900 mb-2">Delete Review?</h3>
            <p className="text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Review form modal */}
      {modal && (
        <ReviewModal
          item={modal.item}
          existingReview={modal.existingReview}
          onClose={() => setModal(null)}
          onSuccess={handleReviewSuccess}
        />
      )}

      <div className="min-h-screen bg-gray-50">
        {/* ── Header ── */}
        <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
          <div className="w-full mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-500 transition-colors">
                <FiChevronLeft size={18} />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900" style={{ fontFamily: "'Playfair Display', serif" }}>
                  My Reviews
                </h1>
                <p className="text-xs text-gray-500">{totalReviews} review{totalReviews !== 1 ? "s" : ""} written</p>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
          <style>{`
            @keyframes reviewFadeUp {
              from {
                opacity: 0;
                transform: translateY(14px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            .review-fade-up {
              animation: reviewFadeUp 0.5s ease-out both;
            }
            .review-fade-up-delay {
              animation: reviewFadeUp 0.55s ease-out 0.1s both;
            }
          `}</style>

          {/* ── Summary cards ── */}
          <div className="grid grid-cols-3 gap-3 review-fade-up">
            {[
              { label: "Total Orders", value: orders.length + (currentPage > 1 ? "+" : "") },
              { label: "Reviewed",     value: totalReviews,           accent: true },
              { label: "Pending",      value: pendingItems.length },
            ].map(({ label, value, accent }) => (
              <div key={label} className={`rounded-2xl p-4 text-center border transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${accent ? "bg-[#927f68] border-[#927f68] text-white" : "bg-white border-gray-100 hover:border-[#927f68]/40"}`}>
                <p className={`text-2xl font-bold ${accent ? "text-white" : "text-gray-900"}`}>{value}</p>
                <p className={`text-xs mt-0.5 ${accent ? "text-white/80" : "text-gray-500"}`}>{label}</p>
              </div>
            ))}
          </div>

          {/* ── Tabs ── */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs review-fade-up-delay">
            <div className="flex border-b border-gray-100">
              {[
                { id: "pending",  label: "Pending Reviews", count: pendingItems.length },
                { id: "reviewed", label: "My Reviews",       count: totalReviews },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-3.5 text-sm font-semibold transition-all flex items-center justify-center gap-2
                    ${activeTab === tab.id ? "tab-active bg-amber-50/50" : "tab-inactive hover:text-gray-600"}`}
                >
                  {tab.label}
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold
                    ${activeTab === tab.id ? "bg-[#927f68] text-white" : "bg-gray-100 text-gray-500"}`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5">
              {ordersLoading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <div className="w-8 h-8 border-2 border-[#927f68] border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-gray-400">Loading orders...</p>
                </div>
              ) : (

                /* ── PENDING TAB ── */
                activeTab === "pending" ? (
                  pendingItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                      <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
                        <FiCheck size={24} className="text-emerald-500" />
                      </div>
                      <p className="text-sm font-semibold text-gray-700">All caught up!</p>
                      <p className="text-xs text-gray-400">You've reviewed all your purchases.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pendingItems.map(({ item, order }) => (
                        <OrderItemRow
                          key={`${order._id}-${item.variantId}`}
                          item={item}
                          order={order}
                          existingReview={null}
                          onWriteReview={(i, o, er) => setModal({ item: i, order: o, existingReview: er })}
                        />
                      ))}
                    </div>
                  )
                ) : (

                  /* ── REVIEWED TAB ── */
                  reviewedItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                      <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center">
                        <FiStar size={24} className="text-amber-400" />
                      </div>
                      <p className="text-sm font-semibold text-gray-700">No reviews yet</p>
                      <p className="text-xs text-gray-400">Your submitted reviews will appear here.</p>
                      <button
                        onClick={() => setActiveTab("pending")}
                        className="mt-2 text-xs font-semibold text-[#927f68] border border-[#927f68]/40 px-4 py-2 rounded-xl hover:bg-[#927f68] hover:text-white transition-all"
                      >
                        Write your first review →
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {reviewedItems.map(({ item, order, review }) => (
                        <div key={review._id} className="space-y-2">
                          {/* Item label */}
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <FiPackage size={11} />
                            <span className="font-medium text-gray-500 truncate">{item.productName}</span>
                            <span>·</span>
                            <span>{item.size} / {item.color}</span>
                            <span>·</span>
                            <span>{order.orderNumber}</span>
                          </div>
                          <ReviewCard
                            review={review}
                            onEdit={(r) => setModal({ item, order, existingReview: r })}
                            onDelete={(id) => setDeleteConfirm(id)}
                            onLike={handleLike}
                          />
                        </div>
                      ))}
                    </div>
                  )
                )
              )}
            </div>
          </div>

          {/* ── Pagination ── */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 px-5 py-3">
              <button
                onClick={() => fetchOrders(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-[#927f68] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronLeft size={16} /> Previous
              </button>
              <span className="text-sm text-gray-500 font-medium">
                Page <span className="text-gray-900 font-bold">{currentPage}</span> of {totalPages}
              </span>
              <button
                onClick={() => fetchOrders(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-[#927f68] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next <FiChevronRight size={16} />
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default ReviewPage;