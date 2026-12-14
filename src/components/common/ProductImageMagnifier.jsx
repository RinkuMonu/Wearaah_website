import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";

const DESKTOP_ZOOM = 1.55;
const PREVIEW_SIZE = 360;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export function getImageMetrics(imageSize, frame, fit = "cover") {
  if (!imageSize.width || !imageSize.height || !frame.width || !frame.height) {
    return null;
  }

  const scaleMethod = fit === "contain" ? Math.min : Math.max;
  const scale = scaleMethod(frame.width / imageSize.width, frame.height / imageSize.height);
  const width = imageSize.width * scale;
  const height = imageSize.height * scale;

  return {
    width,
    height,
    offsetX: (frame.width - width) / 2,
    offsetY: fit === "contain" ? (frame.height - height) / 2 : 0,
  };
}

function pointOnImage(point, frame, metrics) {
  return {
    x: clamp(point.x * frame.width - metrics.offsetX, 0, metrics.width),
    y: clamp(point.y * frame.height - metrics.offsetY, 0, metrics.height),
  };
}

export default function ProductImageMagnifier({
  src,
  alt,
  images = [],
  previewSlot,
  children,
}) {
  const frameRef = useRef(null);
  const mainImgRef = useRef(null);
  const lensRef = useRef(null);
  const previewWrapperRef = useRef(null);
  const previewBoxRef = useRef(null);
  const previewImageRef = useRef(null);
  const pendingFrameRef = useRef(null);
  const latestPointRef = useRef(null);
  const imageSizeRef = useRef({ width: 0, height: 0 });
  const swipeStartXRef = useRef(null);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [desktopHovering, setDesktopHovering] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const galleryList = useMemo(() => {
    const clean = (Array.isArray(images) ? images : []).filter(Boolean);
    if (src && !clean.includes(src)) return [src, ...clean];
    if (clean.length > 0) return clean;
    return src ? [src] : [];
  }, [images, src]);

  // Preload image and read cached dimensions immediately so hover zoom has zero delay
  useEffect(() => {
    if (!src) return undefined;
    let active = true;

    const imgEl = mainImgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      const dims = { width: imgEl.naturalWidth, height: imgEl.naturalHeight };
      imageSizeRef.current = dims;
      setImageSize(dims);
    }

    const preloader = new Image();
    preloader.onload = () => {
      if (!active || !preloader.naturalWidth) return;
      const dims = { width: preloader.naturalWidth, height: preloader.naturalHeight };
      imageSizeRef.current = dims;
      setImageSize(dims);
    };
    preloader.src = src;

    return () => {
      active = false;
    };
  }, [src]);

  useEffect(
    () => () => {
      if (pendingFrameRef.current !== null) {
        cancelAnimationFrame(pendingFrameRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (!lightboxOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxOpen(false);
      } else if (event.key === "ArrowLeft" && galleryList.length > 1) {
        setLightboxIndex((prev) => (prev - 1 + galleryList.length) % galleryList.length);
      } else if (event.key === "ArrowRight" && galleryList.length > 1) {
        setLightboxIndex((prev) => (prev + 1) % galleryList.length);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, galleryList.length]);

  const applyDesktopPosition = () => {
    const point = latestPointRef.current;
    const lens = lensRef.current;
    const previewImage = previewImageRef.current;
    const previewBox = previewBoxRef.current;
    if (!point || !lens || !previewImage) return;

    const frame = { width: point.width, height: point.height };
    let dimensions = imageSizeRef.current;
    if ((!dimensions.width || !dimensions.height) && mainImgRef.current?.naturalWidth) {
      dimensions = {
        width: mainImgRef.current.naturalWidth,
        height: mainImgRef.current.naturalHeight,
      };
      imageSizeRef.current = dimensions;
    }

    const metrics =
      getImageMetrics(dimensions, frame) || {
        width: frame.width,
        height: frame.height,
        offsetX: 0,
        offsetY: 0,
      };

    const previewSize = previewBox?.getBoundingClientRect().width || PREVIEW_SIZE;
    const lensSize = clamp(
      previewSize / DESKTOP_ZOOM,
      80,
      Math.min(frame.width * 0.72, frame.height * 0.72)
    );
    const effectiveZoom = previewSize / lensSize;

    const left = clamp(point.x - lensSize / 2, 0, Math.max(0, frame.width - lensSize));
    const top = clamp(point.y - lensSize / 2, 0, Math.max(0, frame.height - lensSize));

    lens.style.width = `${lensSize}px`;
    lens.style.height = `${lensSize}px`;
    lens.style.transform = `translate3d(${left}px, ${top}px, 0)`;

    previewImage.style.width = `${metrics.width * effectiveZoom}px`;
    previewImage.style.height = `${metrics.height * effectiveZoom}px`;
    previewImage.style.transform = `translate3d(${-(left - metrics.offsetX) * effectiveZoom}px, ${-(top - metrics.offsetY) * effectiveZoom}px, 0)`;

    const previewWrapper = previewWrapperRef.current;
    const frameEl = frameRef.current;
    if (previewWrapper && frameEl && previewSlot) {
      const frameRect = frameEl.getBoundingClientRect();
      const slotRect = previewSlot.getBoundingClientRect();
      const containerRect = (previewSlot.parentElement || previewSlot).getBoundingClientRect();
      const previewHeight = previewBox?.getBoundingClientRect().height || previewSize;

      const maxLensTop = Math.max(0, frame.height - lensSize);
      const verticalRatio = maxLensTop > 0 ? top / maxLensTop : 0;
      const travelRange = Math.max(0, frameRect.height - previewHeight);
      const desiredViewportTop = frameRect.top + verticalRatio * travelRange;

      const minViewportTop = containerRect.top;
      const maxViewportTop = Math.max(minViewportTop, containerRect.bottom - previewHeight);
      const clampedViewportTop = clamp(desiredViewportTop, minViewportTop, maxViewportTop);
      const offsetY = clampedViewportTop - slotRect.top;

      previewWrapper.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    }
  };

  // Position lens and preview synchronously before paint as soon as hover mounts them
  useLayoutEffect(() => {
    if (desktopHovering) {
      applyDesktopPosition();
    }
  }, [desktopHovering, imageSize, src]);

  const scheduleDesktopPosition = () => {
    if (pendingFrameRef.current !== null) return;
    pendingFrameRef.current = requestAnimationFrame(() => {
      pendingFrameRef.current = null;
      applyDesktopPosition();
    });
  };

  const updateDesktopPoint = (event, immediate = false) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;

    latestPointRef.current = {
      x: clamp(event.clientX - rect.left, 0, rect.width),
      y: clamp(event.clientY - rect.top, 0, rect.height),
      width: rect.width,
      height: rect.height,
    };

    if (immediate) {
      applyDesktopPosition();
    } else {
      scheduleDesktopPosition();
    }
  };

  const handleMouseEnter = (event) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    updateDesktopPoint(event, true);
    setDesktopHovering(true);
  };

  const handleMouseLeave = () => {
    if (pendingFrameRef.current !== null) {
      cancelAnimationFrame(pendingFrameRef.current);
      pendingFrameRef.current = null;
    }
    latestPointRef.current = null;
    setDesktopHovering(false);
  };

  const openLightbox = () => {
    const idx = galleryList.indexOf(src);
    setLightboxIndex(idx >= 0 ? idx : 0);
    setLightboxOpen(true);
  };

  const goPrev = () => {
    if (galleryList.length <= 1) return;
    setLightboxIndex((prev) => (prev - 1 + galleryList.length) % galleryList.length);
  };

  const goNext = () => {
    if (galleryList.length <= 1) return;
    setLightboxIndex((prev) => (prev + 1) % galleryList.length);
  };

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length > 0) {
      swipeStartXRef.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e) => {
    if (swipeStartXRef.current === null || !e.changedTouches?.length) return;
    const deltaX = e.changedTouches[0].clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) goNext();
      else goPrev();
    }
  };

  const activeLightboxSrc = galleryList[lightboxIndex] || src;

  return (
    <>
      <div
        ref={frameRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={(e) => updateDesktopPoint(e, false)}
        onMouseLeave={handleMouseLeave}
        className="relative aspect-[3/4] w-full flex-1 overflow-hidden bg-neutral-100"
      >
        <button
          type="button"
          onClick={openLightbox}
          aria-label={`Open gallery for ${alt}`}
          className="absolute inset-0 z-0 h-full w-full cursor-zoom-in p-0 focus-visible:z-20"
        >
          <img
            ref={mainImgRef}
            src={src}
            alt={alt}
            draggable="false"
            onLoad={(event) => {
              const dimensions = {
                width: event.currentTarget.naturalWidth,
                height: event.currentTarget.naturalHeight,
              };
              imageSizeRef.current = dimensions;
              setImageSize(dimensions);
              if (latestPointRef.current) scheduleDesktopPosition();
            }}
            className="h-full w-full select-none object-cover object-top"
          />
        </button>
        {desktopHovering && (
          <div
            ref={lensRef}
            aria-hidden="true"
            data-product-zoom-lens
            className="pointer-events-none absolute left-0 top-0 z-[5] border border-neutral-500/80 bg-white/20 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)] will-change-transform"
          />
        )}
        {children}
      </div>

      {previewSlot && desktopHovering &&
        createPortal(
          <div className="relative w-full">
            <div
              ref={previewWrapperRef}
              className="pointer-events-none absolute left-0 top-0 z-30 w-full max-w-[360px] will-change-transform"
              data-product-zoom-preview
            >
              <div
                ref={previewBoxRef}
                className="relative aspect-square w-full overflow-hidden bg-neutral-100 shadow-lg ring-1 ring-neutral-200"
              >
                <img
                  ref={previewImageRef}
                  src={src}
                  alt=""
                  draggable="false"
                  className="absolute left-0 top-0 max-w-none will-change-transform"
                />
              </div>
            </div>
          </div>,
          previewSlot
        )}

      {lightboxOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Image gallery for ${alt}`}
            data-product-zoom-dialog
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-black/92 backdrop-blur-xs touch-none"
          >
            {/* Top Bar: Counter & Close Button */}
            <div className="flex items-center justify-between px-4 sm:px-6 pt-4 pb-2 z-20">
              <div className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium tracking-wider text-white">
                {lightboxIndex + 1} / {galleryList.length}
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close gallery"
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow-lg transition-all hover:bg-white hover:scale-105 cursor-pointer"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Center Image Stage (click outside image closes gallery) */}
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setLightboxOpen(false);
              }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative flex-1 flex items-center justify-center px-4 sm:px-16 py-2 overflow-hidden"
            >
              {galleryList.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous image"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-lg transition-all hover:bg-white hover:scale-105 cursor-pointer"
                >
                  <FiChevronLeft size={22} />
                </button>
              )}

              <img
                src={activeLightboxSrc}
                alt={`${alt} - view ${lightboxIndex + 1}`}
                draggable="false"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[72vh] sm:max-h-[78vh] max-w-[92vw] sm:max-w-[82vw] w-auto h-auto object-contain select-none rounded-lg shadow-2xl"
              />

              {galleryList.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next image"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-lg transition-all hover:bg-white hover:scale-105 cursor-pointer"
                >
                  <FiChevronRight size={22} />
                </button>
              )}
            </div>

            {/* Bottom Thumbnail Strip */}
            {galleryList.length > 1 ? (
              <div className="px-4 pb-5 pt-2 flex items-center justify-center gap-2.5 overflow-x-auto no-scrollbar z-20">
                {galleryList.map((imgUrl, idx) => {
                  const isActive = idx === lightboxIndex;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`shrink-0 w-14 h-16 sm:w-16 sm:h-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        isActive
                          ? "border-white scale-105 shadow-md opacity-100"
                          : "border-white/30 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="h-5" />
            )}
          </div>,
          document.body
        )}
    </>
  );
}
