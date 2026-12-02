import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiCamera,
  FiChevronDown,
  FiImage,
  FiStar,
  FiX,
} from "react-icons/fi";

const SAMPLE_RATING_COUNTS = {
  5: 18,
  4: 5,
  3: 3,
  2: 0,
  1: 1,
};

const SAMPLE_REVIEWS = [
  {
    id: "sample-1",
    name: "Sample Customer 01",
    rating: 5,
    title: "A considered fit for everyday wear",
    description:
      "Sample review text for layout preview. Customer feedback will appear here when reviews are available.",
    date: "2026-11-18",
    photos: [{ id: "sample-photo-1", tone: "bg-[#F3F4F6]" }],
  },
  {
    id: "sample-2",
    name: "Sample Customer 02",
    rating: 4,
    title: "Comfortable through the day",
    description:
      "This placeholder shows how a short review and its rating will be presented on the product page.",
    date: "2026-10-27",
    photos: [],
  },
  {
    id: "sample-3",
    name: "Sample Customer 03",
    rating: 5,
    title: "Thoughtful details and finish",
    description:
      "Illustrative content only. This is not a genuine customer review or a verified purchase.",
    date: "2026-10-08",
    photos: [
      { id: "sample-photo-2", tone: "bg-[#E5E7EB]" },
      { id: "sample-photo-3", tone: "bg-[#F8FAFC]" },
    ],
  },
  {
    id: "sample-4",
    name: "Sample Customer 04",
    rating: 3,
    title: "A simple wardrobe staple",
    description:
      "A sample review description used to demonstrate the review card layout and responsive spacing.",
    date: "2026-09-21",
    photos: [],
  },
  {
    id: "sample-5",
    name: "Sample Customer 05",
    rating: 4,
    title: "Looks just like the product photos",
    description:
      "Demo content only. Shoppers will be able to add their own feedback using the review form.",
    date: "2026-08-16",
    photos: [{ id: "sample-photo-4", tone: "bg-[#D1D5DB]" }],
  },
];

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function RatingStars({ rating, size = 16 }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar
          key={star}
          size={size}
          aria-hidden="true"
          className={
            star <= rating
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
      className="group relative h-16 w-16 shrink-0 overflow-hidden border border-neutral-200 bg-white transition-colors hover:border-[#08266B] focus-visible:outline-[#08266B] sm:h-20 sm:w-20"
    >
      {photo.src ? (
        <img
          src={photo.src}
          alt={label}
          className="h-full w-full object-cover"
        />
      ) : (
        <span
          className={`flex h-full w-full flex-col items-center justify-center gap-1 text-neutral-500 ${photo.tone}`}
        >
          <FiImage size={17} aria-hidden="true" />
          <span className="text-[8px] font-semibold uppercase tracking-wide">
            Sample
          </span>
        </span>
      )}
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
      <div
        role="dialog"
        aria-modal="true"
        aria-label={photo.label}
        className="relative w-full max-w-lg border border-neutral-200 bg-white p-3 shadow-2xl sm:p-5"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center bg-white/90 text-neutral-800 hover:bg-white focus-visible:outline-[#08266B]"
        >
          <FiX size={19} />
        </button>
        {photo.src ? (
          <img
            src={photo.src}
            alt={photo.label}
            className="mx-auto max-h-[72vh] w-full object-contain"
          />
        ) : (
          <div
            className={`mx-auto flex aspect-square max-h-[72vh] w-full max-w-md flex-col items-center justify-center gap-3 text-neutral-600 ${photo.tone}`}
          >
            <FiImage size={42} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Sample photo placeholder
            </span>
          </div>
        )}
        <p className="pt-3 text-center text-xs text-neutral-600">{photo.label}</p>
      </div>
    </div>
  );
}

function ReviewForm({ onClose, onSubmit }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState("");
  const previewUrls = useRef(new Set());

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const urls = previewUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const handlePhotoChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";

    if (photos.length + selectedFiles.length > 5) {
      setError("You can add up to 5 photos.");
      return;
    }

    if (selectedFiles.some((file) => !file.type.startsWith("image/"))) {
      setError("Please choose image files only.");
      return;
    }

    const addedPhotos = selectedFiles.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrls.current.add(preview);
      return { file, preview };
    });

    setPhotos((current) => [...current, ...addedPhotos]);
    setError("");
  };

  const removePhoto = (previewToRemove) => {
    URL.revokeObjectURL(previewToRemove);
    previewUrls.current.delete(previewToRemove);
    setPhotos((current) =>
      current.filter((photo) => photo.preview !== previewToRemove),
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
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="write-review-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-neutral-200 bg-white shadow-2xl"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#08266B]">
              Wearaah feedback
            </p>
            <h2
              id="write-review-title"
              className="font-serif text-xl text-neutral-900"
            >
              Write a Review
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-[#08266B]"
            aria-label="Close review form"
          >
            <FiX size={19} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5 sm:px-7">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
              Your rating <span className="text-red-600">*</span>
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5 stars`}
                  aria-pressed={rating === star}
                  className="p-1 transition-transform hover:scale-110 focus-visible:outline-[#08266B]"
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
            <label
              htmlFor="review-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700"
            >
              Review title <span className="text-red-600">*</span>
            </label>
            <input
              id="review-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={90}
              required
              placeholder="Sum up your experience"
              className="min-h-11 w-full border border-neutral-300 px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-[#08266B]"
            />
          </div>

          <div>
            <label
              htmlFor="review-description"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700"
            >
              Your review <span className="text-red-600">*</span>
            </label>
            <textarea
              id="review-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1200}
              required
              rows={4}
              placeholder="Share details about the fit, fabric, and feel..."
              className="w-full resize-y border border-neutral-300 px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-[#08266B]"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Add photos <span className="font-normal normal-case text-neutral-500">(optional, up to 5)</span>
              </label>
              <span className="text-[11px] text-neutral-500">
                {photos.length}/5
              </span>
            </div>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-neutral-300 px-3 text-xs font-semibold text-neutral-700 transition-colors hover:border-[#08266B] hover:text-[#08266B] focus-within:outline focus-within:outline-2 focus-within:outline-[#08266B]">
              <FiCamera size={15} aria-hidden="true" />
              Choose photos
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
                className="sr-only"
                aria-label="Choose up to 5 review photos"
              />
            </label>

            {photos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {photos.map((photo) => (
                  <div
                    key={photo.preview}
                    className="relative h-20 w-20 border border-neutral-200"
                  >
                    <img
                      src={photo.preview}
                      alt={`Selected photo: ${photo.file.name}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.preview)}
                      aria-label={`Remove ${photo.file.name}`}
                      className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#08266B] text-white focus-visible:outline-[#08266B]"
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
            This is a local preview only. Your review is not sent to Wearaah or
            saved to an account.
          </p>

          <div className="flex flex-col-reverse gap-3 border-t border-neutral-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 border border-neutral-300 px-5 text-xs font-semibold uppercase tracking-wider text-neutral-700 transition-colors hover:border-[#08266B] hover:text-[#08266B] focus-visible:outline-[#08266B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 bg-[#08266B] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#061C4F]"
            >
              Submit Review
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function ProductRatingsReviews() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);
  const [submittedReviews, setSubmittedReviews] = useState([]);
  const [activeRating, setActiveRating] = useState(null);
  const [withPhotos, setWithPhotos] = useState(false);
  const [sortOrder, setSortOrder] = useState("recent");
  const uploadedPhotoUrls = useRef(new Set());

  useEffect(
    () => () => {
      uploadedPhotoUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  const ratingCounts = useMemo(() => {
    const counts = { ...SAMPLE_RATING_COUNTS };
    submittedReviews.forEach((review) => {
      counts[review.rating] += 1;
    });
    return counts;
  }, [submittedReviews]);

  const totalRatings = Object.values(ratingCounts).reduce(
    (total, count) => total + count,
    0,
  );
  const averageRating =
    Object.entries(ratingCounts).reduce(
      (total, [rating, count]) => total + Number(rating) * count,
      0,
    ) / totalRatings;
  const allReviews = useMemo(
    () => [...submittedReviews, ...SAMPLE_REVIEWS],
    [submittedReviews],
  );
  const customerPhotos = useMemo(
    () =>
      allReviews.flatMap((review) =>
        review.photos.map((photo) => ({
          ...photo,
          id: `${review.id}-${photo.id}`,
          label: review.isLocalPreview
            ? "Your photo · Local preview"
            : "Sample photo · Demo",
        })),
      ),
    [allReviews],
  );

  const visibleReviews = useMemo(() => {
    const filtered = allReviews.filter((review) => {
      if (activeRating && review.rating !== activeRating) return false;
      return !withPhotos || review.photos.length > 0;
    });

    return filtered.sort((first, second) => {
      if (sortOrder === "highest") return second.rating - first.rating;
      if (sortOrder === "lowest") return first.rating - second.rating;
      return new Date(second.date).getTime() - new Date(first.date).getTime();
    });
  }, [activeRating, allReviews, sortOrder, withPhotos]);

  const submitReview = ({ rating, title, description, photos }) => {
    const reviewPhotos = photos.map((file) => {
      const src = URL.createObjectURL(file);
      uploadedPhotoUrls.current.add(src);
      return { id: src, src, name: file.name };
    });

    setSubmittedReviews((current) => [
      {
        id: `local-${Date.now()}`,
        name: "You",
        rating,
        title,
        description,
        date: new Date().toISOString().slice(0, 10),
        photos: reviewPhotos,
        isLocalPreview: true,
      },
      ...current,
    ]);
    setActiveRating(null);
    setWithPhotos(false);
    setSortOrder("recent");
    setIsExpanded(true);
    setIsFormOpen(false);
  };

  const reviewCount = allReviews.length;
  const maxRatingCount = Math.max(...Object.values(ratingCounts), 1);
  const sampleRatingCount = Object.values(SAMPLE_RATING_COUNTS).reduce(
    (total, count) => total + count,
    0,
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
          aria-controls="product-ratings-panel"
          aria-label={`${isExpanded ? "Collapse" : "Expand"} ratings and reviews`}
          onClick={() => {
            setIsExpanded((current) => !current);
            setActivePhoto(null);
          }}
          className="group flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-[#08266B]"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-lg font-normal text-neutral-900 sm:text-xl">
                Ratings &amp; Reviews
              </h2>
              <span className="bg-[#EEF2FA] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#08266B]">
                Demo
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-neutral-600 sm:text-sm">
              <span className="font-semibold tabular-nums text-neutral-900">
                {averageRating.toFixed(1)}
              </span>
              <FiStar
                size={13}
                className="fill-[#08266B] text-[#08266B]"
                aria-hidden="true"
              />
              <span>/ 5</span>
              <span aria-hidden="true" className="px-0.5 text-neutral-400">
                ·
              </span>
              <span>{totalRatings} ratings</span>
              <span aria-hidden="true" className="text-neutral-400">
                ·
              </span>
              <span>{reviewCount} reviews</span>
            </div>
          </div>
          <FiChevronDown
            size={19}
            aria-hidden="true"
            className={`shrink-0 text-[#08266B] transition-transform duration-200 ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => setIsFormOpen(true)}
          className="min-h-10 shrink-0 border border-[#08266B] bg-[#08266B] px-4 text-[10px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#061C4F] focus-visible:outline-[#08266B] sm:text-xs"
        >
          Write a Review
        </button>
      </div>

      <div
        id="product-ratings-panel"
        hidden={!isExpanded}
        className="border-t border-neutral-200 pb-5 pt-4 sm:pb-6 sm:pt-5"
      >
        <p className="mb-4 border-l-2 border-[#08266B] bg-[#EEF2FA] px-3 py-2 text-[11px] leading-relaxed text-neutral-700 sm:px-4">
          Demo data only. Sample ratings and reviews are illustrative, not
          genuine customer feedback. Reviews submitted here remain a temporary
          local preview and are not published.
        </p>

        <div className="grid gap-4 border border-neutral-200 bg-white p-3 sm:grid-cols-[minmax(150px,0.75fr)_minmax(0,1.8fr)] sm:gap-6 sm:p-4">
          <div className="flex items-center gap-3 border-b border-neutral-200 pb-3 sm:items-start sm:border-b-0 sm:border-r sm:pb-0 sm:pr-5">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif text-4xl leading-none text-neutral-900">
                  {averageRating.toFixed(1)}
                </span>
                <FiStar
                  size={20}
                  className="fill-[#08266B] text-[#08266B]"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-1.5">
                <RatingStars rating={averageRating} size={13} />
              </div>
              <p className="mt-1.5 text-[11px] text-neutral-600">
                {totalRatings} ratings · {reviewCount} reviews
              </p>
            </div>
          </div>

          <div className="space-y-1.5 self-center">
            {[5, 4, 3, 2, 1].map((rating) => (
              <div
                key={rating}
                className="grid grid-cols-[36px_minmax(0,1fr)_24px] items-center gap-2 text-[11px] text-neutral-600 sm:gap-3"
              >
                <span className="flex items-center gap-1">
                  {rating}
                  <FiStar
                    size={10}
                    className="fill-neutral-400 text-neutral-400"
                    aria-hidden="true"
                  />
                </span>
                <div
                  className="h-1.5 overflow-hidden bg-neutral-100"
                  role="img"
                  aria-label={`${rating} star: ${ratingCounts[rating]} ratings`}
                >
                  <div
                    className="h-full bg-[#08266B] transition-[width]"
                    style={{
                      width: `${(ratingCounts[rating] / maxRatingCount) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-right tabular-nums">
                  {ratingCounts[rating]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <section className="mt-5 border-b border-neutral-200 pb-4">
          <div className="mb-3 flex items-center justify-between gap-3">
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
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg text-neutral-900 sm:text-xl">
                Customer Reviews ({reviewCount})
              </h3>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                {sampleRatingCount} sample ratings · {SAMPLE_REVIEWS.length} sample reviews
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div
              className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
              aria-label="Filter reviews by rating"
            >
              <button
                type="button"
                aria-pressed={activeRating === null}
                onClick={() => setActiveRating(null)}
                className={`shrink-0 border px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-[#08266B] ${
                  activeRating === null
                    ? "border-[#08266B] bg-[#08266B] text-white"
                    : "border-neutral-300 text-neutral-700 hover:border-[#08266B]"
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
                      current === rating ? null : rating,
                    )
                  }
                  className={`flex shrink-0 items-center gap-1 border px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-[#08266B] ${
                    activeRating === rating
                      ? "border-[#08266B] bg-[#08266B] text-white"
                      : "border-neutral-300 text-neutral-700 hover:border-[#08266B]"
                  }`}
                >
                  {rating} <FiStar size={10} aria-hidden="true" /> Stars
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 border-b border-neutral-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                aria-pressed={withPhotos}
                onClick={() => setWithPhotos((current) => !current)}
                className={`inline-flex min-h-9 w-fit items-center gap-1.5 border px-2.5 text-[11px] font-medium transition-colors focus-visible:outline-[#08266B] ${
                  withPhotos
                    ? "border-[#08266B] bg-[#08266B] text-white"
                    : "border-neutral-300 text-neutral-700 hover:border-[#08266B]"
                }`}
              >
                <FiCamera size={13} aria-hidden="true" />
                With Photos
              </button>

              <label className="flex items-center gap-2 text-[11px] text-neutral-600">
                Sort by
                <select
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  aria-label="Sort reviews"
                  className="min-h-9 border border-neutral-300 bg-white px-2.5 text-[11px] text-neutral-800 outline-none focus:border-[#08266B] focus-visible:outline-[#08266B]"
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
                        <FiStar
                          size={10}
                          className="fill-white text-white"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="bg-[#EEF2FA] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#08266B]">
                        {review.isLocalPreview ? "Local preview" : "Sample"}
                      </span>
                      <h4 className="min-w-0 flex-1 text-sm font-semibold text-neutral-900">
                        {review.title}
                      </h4>
                    </div>
                    <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-neutral-700">
                      {review.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-neutral-500">
                      <span className="font-medium text-neutral-700">
                        {review.name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={review.date}>
                        {dateFormatter.format(new Date(review.date))}
                      </time>
                    </div>

                    {review.photos.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {review.photos.map((photo) => {
                          const label = review.isLocalPreview
                            ? `Your photo · ${review.title}`
                            : `Sample photo · ${review.title}`;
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
                  </article>
                ))}
              </div>
            ) : (
              <p className="border border-dashed border-neutral-300 px-4 py-6 text-center text-xs text-neutral-500">
                No reviews match these filters.
              </p>
            )}
          </div>
        </section>
      </div>

      {isFormOpen && (
        <ReviewForm
          onClose={() => setIsFormOpen(false)}
          onSubmit={submitReview}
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
