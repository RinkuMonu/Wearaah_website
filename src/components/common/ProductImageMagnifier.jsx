import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";

const DESKTOP_ZOOM = 1.55;
const TOUCH_ZOOM = 2.5;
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
  previewSlot,
  children,
}) {
  const frameRef = useRef(null);
  const mainImgRef = useRef(null);
  const mobileFrameRef = useRef(null);
  const lensRef = useRef(null);
  const previewWrapperRef = useRef(null);
  const previewBoxRef = useRef(null);
  const previewImageRef = useRef(null);
  const pendingFrameRef = useRef(null);
  const latestPointRef = useRef(null);
  const imageSizeRef = useRef({ width: 0, height: 0 });
  const activePointerRef = useRef(null);
  const touchStartRef = useRef(null);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [mobileFrame, setMobileFrame] = useState(null);
  const [desktopHovering, setDesktopHovering] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobilePoint, setMobilePoint] = useState({ x: 0.5, y: 0.5 });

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
    if (!mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const updateFrame = () => {
      const rect = mobileFrameRef.current?.getBoundingClientRect();
      if (rect) setMobileFrame({ width: rect.width, height: rect.height });
    };

    updateFrame();
    window.addEventListener("resize", updateFrame);
    return () => window.removeEventListener("resize", updateFrame);
  }, [mobileOpen]);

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

  const handlePanPointerDown = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    activePointerRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = {
      x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
    };
    touchStartRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      point,
    };
    setMobilePoint(point);
    setMobileFrame({
      width: rect.width,
      height: rect.height,
    });
  };

  const handlePanPointerMove = (event) => {
    if (activePointerRef.current !== event.pointerId) return;
    const frame = mobileFrameRef.current?.getBoundingClientRect();
    const start = touchStartRef.current;
    if (!frame || !start) return;

    setMobilePoint({
      x: clamp(start.point.x - (event.clientX - start.clientX) / (frame.width * TOUCH_ZOOM), 0, 1),
      y: clamp(start.point.y - (event.clientY - start.clientY) / (frame.height * TOUCH_ZOOM), 0, 1),
    });
  };

  const mobileMetrics = mobileFrame && getImageMetrics(imageSize, mobileFrame, "contain");
  const mobilePointer = mobilePoint && mobileMetrics
    ? pointOnImage(mobilePoint, mobileFrame, mobileMetrics)
    : null;
  const mobileTransform = mobilePointer
    ? (() => {
        const left = clamp(
          mobileFrame.width / 2 -
            (mobileMetrics.offsetX + mobilePointer.x) * TOUCH_ZOOM,
          mobileFrame.width - (mobileMetrics.offsetX + mobileMetrics.width) * TOUCH_ZOOM,
          -mobileMetrics.offsetX * TOUCH_ZOOM
        );
        const top = clamp(
          mobileFrame.height / 2 -
            (mobileMetrics.offsetY + mobilePointer.y) * TOUCH_ZOOM,
          mobileFrame.height - (mobileMetrics.offsetY + mobileMetrics.height) * TOUCH_ZOOM,
          -mobileMetrics.offsetY * TOUCH_ZOOM
        );

        return `translate3d(${left}px, ${top}px, 0) scale(${TOUCH_ZOOM})`;
      })()
    : `scale(${TOUCH_ZOOM})`;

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
          onClick={() => {
            setMobileFrame({ width: window.innerWidth, height: window.innerHeight });
            setMobileOpen(true);
          }}
          aria-label={`Zoom ${alt}`}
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

      {mobileOpen && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed image of ${alt}`}
          data-product-zoom-dialog
          className="fixed inset-0 z-[70] bg-black"
        >
          <div
            className="absolute inset-0 bg-black/95"
            onClick={() => setMobileOpen(false)}
          />
          <div
            ref={mobileFrameRef}
            onPointerDown={handlePanPointerDown}
            onPointerMove={handlePanPointerMove}
            onPointerUp={() => {
              activePointerRef.current = null;
              touchStartRef.current = null;
            }}
            onPointerCancel={() => {
              activePointerRef.current = null;
              touchStartRef.current = null;
            }}
            className="relative z-10 h-full w-full overflow-hidden touch-none"
          >
            <img
              src={src}
              alt={alt}
              draggable="false"
              className="h-full w-full select-none object-contain object-center origin-top-left will-change-transform"
              style={{ transform: mobileTransform }}
            />
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close zoom"
            className="fixed right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-lg transition-colors hover:bg-white cursor-pointer"
          >
            <FiX size={20} />
          </button>
        </div>,
        document.body
      )}
    </>
  );
}
