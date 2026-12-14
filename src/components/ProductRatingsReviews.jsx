
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FiCamera,
  FiChevronDown,
  FiImage,
  FiStar,
  FiThumbsUp,
  FiThumbsDown,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "./service/axios";
import { resolveImageUrl } from "../utils/resolveImage";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function getPhotoUrl(photo) {
  if (typeof photo === "string") return resolveImageUrl(photo);
  if (photo?.url) return resolveImageUrl(photo.url);
  if (photo?.path) return resolveImageUrl(photo.path);
  return "";
}

function normalizeReview(review) {
  return {
    id: review._id,
    rating: Number(review.rating || 0),
    title: review.title || "",
    description: review.comment || review.description || "",
    name: review.user?.name || "Customer",
    date: review.createdAt || new Date().toISOString(),
    photos: (review.rvImages || []).map((photo, index) => ({
      id: `${review._id}-photo-${index}`,
      src: getPhotoUrl(photo),
    })).filter((photo) => photo.src),
    likes: Number(review.likes || 0),
    dislikes: Number(review.dislikes || 0),
    isLiked: Boolean(review.isLiked),
    isDisliked: Boolean(review.isDisliked),
  };
}

function RatingStars({ rating, size = 16 }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar
          key={star}
          size={size}
          className={
            star <= Math.round(rating)
              ? "fill-[#08266B] text-[#08266B]"
              : "text-neutral-300"
          }
        />
      ))}
    </span>
  );
}

function PhotoThumbnail({ photo, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View ${label}`}
      className="h-16 w-16 shrink-0 overflow-hidden border border-neutral-200 bg-neutral-100 hover:border-[#08266B] sm:h-20 sm:w-20"
    >
      <img
        src={photo.src}
        alt={label}
        className="h-full w-full object-cover"
      />
    </button>
  );
}

function PhotoViewer({ photo, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-white p-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center bg-white text-neutral-800"
          aria-label="Close photo"
        >
          <FiX size={19} />
        </button>

        <img
          src={photo.src}
          alt={photo.label}
          className="mx-auto max-h-[72vh] w-full object-contain"
        />

        <p className="pt-3 text-center text-xs text-neutral-600">
          {photo.label}
        </p>
      </div>
    </div>
  );
}

function ReviewForm({ onClose, onSubmit, loading }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState("");
  const previewUrls = useRef(new Set());

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, loading]);

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handlePhotoChange = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (photos.length + files.length > 5) {
      setError("You can add up to 5 photos.");
      return;
    }

    if (files.some((file) => !file.type.startsWith("image/"))) {
      setError("Please choose image files only.");
      return;
    }

    const added = files.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrls.current.add(preview);
      return { file, preview };
    });

    setPhotos((current) => [...current, ...added]);
    setError("");
  };

  const removePhoto = (preview) => {
    URL.revokeObjectURL(preview);
    previewUrls.current.delete(preview);
    setPhotos((current) =>
      current.filter((photo) => photo.preview !== preview)
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!rating) {
      setError("Please select a star rating.");
      return;
    }

    if (!title.trim() || !description.trim()) {
      setError("Please add both a review title and description.");
      return;
    }

    onSubmit({
      rating,
      title: title.trim(),
      description: description.trim(),
      photos: photos.map(({ file }) => file),
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose();
      }}
    >
      <section className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-neutral-200 bg-white shadow-2xl">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-4">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#08266B]">
              Wearaah feedback
            </p>
            <h2 className="font-serif text-xl text-neutral-900">
              Write a Review
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex h-9 w-9 items-center justify-center text-neutral-500 hover:bg-neutral-100"
          >
            <FiX size={19} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
              Your rating *
            </label>

            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  disabled={loading}
                  aria-label={`Rate ${star} out of 5`}
                  className="p-1"
                >
                  <FiStar
                    size={27}
                    className={
                      star <= rating
                        ? "fill-[#08266B] text-[#08266B]"
                        : "text-neutral-300"
                    }
                  />
                </button>
              ))}

              <span className="ml-2 text-xs text-neutral-500">
                {rating ? `${rating} out of 5` : "Select a rating"}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="review-title" className="mb-1.5 block text-xs font-semibold uppercase">
              Review title *
            </label>
            <input
              id="review-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={90}
              required
              placeholder="Sum up your experience"
              className="min-h-11 w-full border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-[#08266B]"
            />
          </div>

          <div>
            <label htmlFor="review-description" className="mb-1.5 block text-xs font-semibold uppercase">
              Your review *
            </label>
            <textarea
              id="review-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1200}
              required
              rows={4}
              placeholder="Share details about the fit, fabric, and feel..."
              className="w-full resize-y border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-[#08266B]"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase">
                Add photos (optional, up to 5)
              </label>
              <span className="text-[11px] text-neutral-500">
                {photos.length}/5
              </span>
            </div>

            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-neutral-300 px-3 text-xs font-semibold hover:border-[#08266B]">
              <FiCamera size={15} />
              Choose photos
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
                disabled={loading}
                className="sr-only"
              />
            </label>

            {photos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {photos.map((photo) => (
                  <div key={photo.preview} className="relative h-20 w-20">
                    <img
                      src={photo.preview}
                      alt={photo.file.name}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.preview)}
                      disabled={loading}
                      className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#08266B] text-white"
                    >
                      <FiX size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <p className="text-[11px] leading-relaxed text-neutral-500">
            Your review will be submitted to Wearaah for review.
          </p>

          <div className="flex flex-col-reverse gap-3 border-t border-neutral-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="min-h-11 border border-neutral-300 px-5 text-xs font-semibold uppercase"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="min-h-11 bg-[#08266B] px-6 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function ProductRatingsReviews({ variantId }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeRating, setActiveRating] = useState(null);
  const [withPhotos, setWithPhotos] = useState(false);
  const [sortOrder, setSortOrder] = useState("recent");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reactionLoading, setReactionLoading] = useState({});
  const [loadError, setLoadError] = useState("");

  const loadReviews = useCallback(async () => {
    if (!variantId) {
      setReviews([]);
      return;
    }

    setLoading(true);
    setLoadError("");

    try {
      const response = await api.get("/review/", {
        params: { variantId },
      });

      const reviewData = response.data?.reviews || [];
      setReviews(reviewData.map(normalizeReview));
    } catch (error) {
      console.error("Fetch reviews error:", error);
      setLoadError(
        error.response?.data?.message || "Unable to load reviews."
      );
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [variantId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const ratingCounts = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    reviews.forEach((review) => {
      if (counts[review.rating] !== undefined) {
        counts[review.rating] += 1;
      }
    });

    return counts;
  }, [reviews]);

  const totalRatings = reviews.length;

  const averageRating =
    totalRatings > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) /
      totalRatings
      : 0;

  const customerPhotos = useMemo(
    () =>
      reviews.flatMap((review) =>
        review.photos.map((photo) => ({
          ...photo,
          id: `${review.id}-${photo.id}`,
          label: `Customer photo · ${review.title}`,
        }))
      ),
    [reviews]
  );

  const visibleReviews = useMemo(() => {
    const filtered = reviews.filter((review) => {
      if (activeRating && review.rating !== activeRating) return false;
      return !withPhotos || review.photos.length > 0;
    });

    return [...filtered].sort((first, second) => {
      if (sortOrder === "highest") return second.rating - first.rating;
      if (sortOrder === "lowest") return first.rating - second.rating;

      return new Date(second.date).getTime() -
        new Date(first.date).getTime();
    });
  }, [activeRating, reviews, sortOrder, withPhotos]);

  const submitReview = async ({ rating, title, description, photos }) => {
    if (!variantId) {
      toast.error("Selected product variant is not available.");
      return;
    }

    const formData = new FormData();
    formData.append("variantId", variantId);
    formData.append("rating", String(rating));
    formData.append("title", title);
    formData.append("comment", description);

    photos.forEach((photo) => {
      formData.append("rvImages", photo);
    });

    setSubmitting(true);

    try {
      await api.post("/review/", formData);

      toast.success("Review submitted successfully!");
      setIsFormOpen(false);
      setActiveRating(null);
      setWithPhotos(false);
      setSortOrder("recent");

      await loadReviews();
      setIsExpanded(true);
    } catch (error) {
      console.error("Submit review error:", error);

      toast.error(
        error.response?.data?.message ||
        "Unable to submit review. Please sign in and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReaction = async (reviewId, action) => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.info("Please sign in to like or dislike a review.");
      return;
    }

    setReactionLoading((current) => ({
      ...current,
      [reviewId]: true,
    }));

    try {
      const response = await api.post(`/review/like/${reviewId}`, {
        action,
      });

      const result = response.data;

      setReviews((current) =>
        current.map((review) =>
          review.id === reviewId
            ? {
              ...review,
              likes: Number(result.likes ?? review.likes),
              dislikes: Number(result.dislikes ?? review.dislikes),
              isLiked: Boolean(result.isLiked),
              isDisliked: Boolean(result.isDisliked),
            }
            : review
        )
      );
    } catch (error) {
      console.error("Review reaction error:", error);

      toast.error(
        error.response?.data?.message ||
        "Unable to update your reaction."
      );
    } finally {
      setReactionLoading((current) => ({
        ...current,
        [reviewId]: false,
      }));
    }
  };

  const maxRatingCount = Math.max(
    ...Object.values(ratingCounts),
    1
  );

  return (
    <section
      aria-label="Product ratings and reviews"
      className="mt-10 border-y border-neutral-200 sm:mt-12"
    >
      <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:gap-5 sm:py-4">
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => {
            setIsExpanded((current) => !current);
            setActivePhoto(null);
          }}
          className="group flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg font-normal text-neutral-900 sm:text-xl">
              Ratings &amp; Reviews
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-neutral-600 sm:text-sm">
              <span className="font-semibold text-neutral-900">
                {averageRating.toFixed(1)}
              </span>
              <FiStar size={13} className="fill-[#08266B] text-[#08266B]" />
              <span>/ 5</span>
              <span>·</span>
              <span>{totalRatings} reviews</span>
            </div>
          </div>

          <FiChevronDown
            size={19}
            className={`shrink-0 text-[#08266B] transition-transform ${isExpanded ? "rotate-180" : ""
              }`}
          />
        </button>

        <button
          type="button"
          onClick={() => {
            if (!variantId) {
              toast.error("Product variant is not available.");
              return;
            }
            setIsFormOpen(true);
          }}
          className="min-h-10 shrink-0 border border-[#08266B] bg-[#08266B] px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#061C4F]"
        >
          Write a Review
        </button>
      </div>

      <div
        hidden={!isExpanded}
        className="border-t border-neutral-200 pb-5 pt-4 sm:pb-6 sm:pt-5"
      >
        {!variantId && (
          <p className="mb-4 text-xs text-red-600">
            Product variant ID is missing. Reviews cannot be loaded.
          </p>
        )}

        {loading && (
          <p className="py-5 text-center text-xs text-neutral-500">
            Loading reviews...
          </p>
        )}

        {!loading && loadError && (
          <p className="mb-4 text-xs text-red-600">{loadError}</p>
        )}

        <div className="grid gap-4 border border-neutral-200 bg-white p-3 sm:grid-cols-[minmax(150px,0.75fr)_minmax(0,1.8fr)] sm:gap-6 sm:p-4">
          <div className="border-b border-neutral-200 pb-3 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-5">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-4xl leading-none text-neutral-900">
                {averageRating.toFixed(1)}
              </span>
              <FiStar size={20} className="fill-[#08266B] text-[#08266B]" />
            </div>

            <div className="mt-1.5">
              <RatingStars rating={averageRating} size={13} />
            </div>

            <p className="mt-1.5 text-[11px] text-neutral-600">
              {totalRatings} reviews
            </p>
          </div>

          <div className="space-y-1.5 self-center">
            {[5, 4, 3, 2, 1].map((rating) => (
              <div
                key={rating}
                className="grid grid-cols-[36px_minmax(0,1fr)_24px] items-center gap-2 text-[11px] text-neutral-600"
              >
                <span className="flex items-center gap-1">
                  {rating}
                  <FiStar size={10} className="fill-neutral-400 text-neutral-400" />
                </span>

                <div className="h-1.5 overflow-hidden bg-neutral-100">
                  <div
                    className="h-full bg-[#08266B]"
                    style={{
                      width: `${(ratingCounts[rating] / maxRatingCount) * 100}%`,
                    }}
                  />
                </div>

                <span className="text-right">{ratingCounts[rating]}</span>
              </div>
            ))}
          </div>
        </div>

        <section className="mt-5 border-b border-neutral-200 pb-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-serif text-lg text-neutral-900 sm:text-xl">
              Customer Photos
            </h3>
            <span className="text-[11px] text-neutral-500">
              {customerPhotos.length} photos
            </span>
          </div>

          {customerPhotos.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {customerPhotos.map((photo) => (
                <PhotoThumbnail
                  key={photo.id}
                  photo={photo}
                  label={photo.label}
                  onClick={() => setActivePhoto(photo)}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              No customer photos have been added yet.
            </p>
          )}
        </section>

        <section className="mt-4">
          <div className="mb-3">
            <h3 className="font-serif text-lg text-neutral-900 sm:text-xl">
              Customer Reviews ({reviews.length})
            </h3>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              {totalRatings} reviews
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                aria-pressed={activeRating === null}
                onClick={() => setActiveRating(null)}
                className={`shrink-0 border px-2.5 py-1.5 text-[11px] ${activeRating === null
                    ? "border-[#08266B] bg-[#08266B] text-white"
                    : "border-neutral-300 text-neutral-700"
                  }`}
              >
                All Reviews
              </button>

              {[5, 4, 3, 2, 1].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  aria-pressed={activeRating === rating}
                  onClick={() =>
                    setActiveRating((current) =>
                      current === rating ? null : rating
                    )
                  }
                  className={`flex shrink-0 items-center gap-1 border px-2.5 py-1.5 text-[11px] ${activeRating === rating
                      ? "border-[#08266B] bg-[#08266B] text-white"
                      : "border-neutral-300 text-neutral-700"
                    }`}
                >
                  {rating} <FiStar size={10} /> Stars
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 border-b border-neutral-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                aria-pressed={withPhotos}
                onClick={() => setWithPhotos((current) => !current)}
                className={`inline-flex min-h-9 w-fit items-center gap-1.5 border px-2.5 text-[11px] ${withPhotos
                    ? "border-[#08266B] bg-[#08266B] text-white"
                    : "border-neutral-300 text-neutral-700"
                  }`}
              >
                <FiCamera size={13} />
                With Photos
              </button>

              <label className="flex items-center gap-2 text-[11px] text-neutral-600">
                Sort by
                <select
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  className="min-h-9 border border-neutral-300 bg-white px-2.5 text-[11px]"
                >
                  <option value="recent">Most Recent</option>
                  <option value="highest">Highest Rated</option>
                  <option value="lowest">Lowest Rated</option>
                </select>
              </label>
            </div>

            {visibleReviews.length > 0 ? (
              <div className="divide-y divide-neutral-200">
                {visibleReviews.map((review) => (
                  <article key={review.id} className="py-3.5 sm:py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-[#08266B] px-2 py-1 text-[10px] font-semibold text-white">
                        {review.rating}
                        <FiStar size={10} className="fill-white text-white" />
                      </span>

                      <h4 className="min-w-0 flex-1 text-sm font-semibold text-neutral-900">
                        {review.title}
                      </h4>
                    </div>

                    <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-neutral-700">
                      {review.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2 text-[11px] text-neutral-500">
                      <span className="font-medium text-neutral-700">
                        {review.name}
                      </span>
                      <span>·</span>
                      <time dateTime={review.date}>
                        {Number.isNaN(new Date(review.date).getTime())
                          ? ""
                          : dateFormatter.format(new Date(review.date))}
                      </time>
                    </div>

                    {review.photos.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {review.photos.map((photo) => {
                          const label = `Customer photo · ${review.title}`;

                          return (
                            <PhotoThumbnail
                              key={photo.id}
                              photo={photo}
                              label={label}
                              onClick={() =>
                                setActivePhoto({ ...photo, label })
                              }
                            />
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-3 flex items-center gap-4">
                      <button
                        type="button"
                        disabled={Boolean(reactionLoading[review.id])}
                        onClick={() => handleReaction(review.id, "like")}
                        className={`inline-flex items-center gap-1.5 text-xs transition-colors disabled:opacity-50 ${review.isLiked
                            ? "font-semibold text-[#08266B]"
                            : "text-neutral-600 hover:text-[#08266B]"
                          }`}
                      >
                        <FiThumbsUp size={15} />
                        Helpful ({review.likes})
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(reactionLoading[review.id])}
                        onClick={() => handleReaction(review.id, "dislike")}
                        className={`inline-flex items-center gap-1.5 text-xs transition-colors disabled:opacity-50 ${review.isDisliked
                            ? "font-semibold text-[#08266B]"
                            : "text-neutral-600 hover:text-[#08266B]"
                          }`}
                      >
                        <FiThumbsDown size={15} />
                        ({review.dislikes})
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              !loading && (
                <p className="border border-dashed border-neutral-300 px-4 py-6 text-center text-xs text-neutral-500">
                  {reviews.length === 0
                    ? "No reviews yet. Be the first to write a review!"
                    : "No reviews match these filters."}
                </p>
              )
            )}
          </div>
        </section>
      </div>

      {isFormOpen && (
        <ReviewForm
          onClose={() => setIsFormOpen(false)}
          onSubmit={submitReview}
          loading={submitting}
        />
      )}

      {activePhoto && (
        <PhotoViewer
          photo={activePhoto}
          onClose={() => setActivePhoto(null)}
        />
      )}
    </section>
  );
}
