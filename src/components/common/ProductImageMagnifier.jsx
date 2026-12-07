import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";
import { handleImageFallback } from "../../utils/resolveImage";

const DESKTOP_ZOOM = 1.7;
const TOUCH_ZOOM = 2.5;
const PREVIEW_SIZE = 320;
const LENS_SIZE = PREVIEW_SIZE / DESKTOP_ZOOM;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function getImageMetrics(imageSize, frame, fit = "cover") {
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
  const mobileFrameRef = useRef(null);
  const lensRef = useRef(null);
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
    const dimensions = imageSizeRef.current;
    if (!point || !lens || !previewImage || !dimensions.width || !dimensions.height) return;

    const frame = { width: point.width, height: point.height };
    const metrics = getImageMetrics(dimensions, frame);
    if (!metrics) return;

    const left = clamp(point.x - LENS_SIZE / 2, 0, frame.width - LENS_SIZE);
    const top = clamp(point.y - LENS_SIZE / 2, 0, frame.height - LENS_SIZE);

    lens.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    lens.style.visibility = "visible";
    previewImage.style.width = `${metrics.width * DESKTOP_ZOOM}px`;
    previewImage.style.height = `${metrics.height * DESKTOP_ZOOM}px`;
    previewImage.style.transform = `translate3d(${-(left - metrics.offsetX) * DESKTOP_ZOOM}px, ${-(top - metrics.offsetY) * DESKTOP_ZOOM}px, 0)`;
    previewImage.style.visibility = "visible";
  };

  const scheduleDesktopPosition = () => {
    if (pendingFrameRef.current !== null) return;
    pendingFrameRef.current = requestAnimationFrame(() => {
      pendingFrameRef.current = null;
      applyDesktopPosition();
    });
  };

  const updateDesktopPoint = (event) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;

    latestPointRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
    scheduleDesktopPosition();
  };

  const handleMouseEnter = (event) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setDesktopHovering(true);
    updateDesktopPoint(event);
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
        onMouseMove={updateDesktopPoint}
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
            src={src}
            alt={alt}
            draggable="false"
            onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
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
            className="pointer-events-none absolute left-0 top-0 z-[5] border border-neutral-500/80 bg-white/15 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)] will-change-transform"
            style={{
              width: LENS_SIZE,
              height: LENS_SIZE,
              visibility: "hidden",
            }}
          />
        )}
        {children}
      </div>

      {previewSlot && desktopHovering &&
        createPortal(
          <div className="mb-6 w-full max-w-[320px]" data-product-zoom-preview>
            <div className="relative aspect-square w-full overflow-hidden bg-neutral-100 shadow-sm ring-1 ring-neutral-200">
              <img
                ref={previewImageRef}
                src={src}
                alt=""
                draggable="false"
                onError={(e) => handleImageFallback(e, "/images/placeholder.png")}
                className="absolute left-0 top-0 max-w-none will-change-transform"
                style={{ visibility: "hidden" }}
              />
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
            className="absolute inset-0 touch-none overflow-hidden"
          >
            <img
              src={src}
              alt={alt}
              draggable="false"
              className="absolute inset-0 h-full w-full max-w-none object-contain transition-transform duration-100 ease-out"
              style={{
                transform: mobileTransform,
                transformOrigin: "top left",
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close zoomed image"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white"
          >
            <FiX size={22} />
          </button>
        </div>,
        document.body
      )}
    </>
  );
}
