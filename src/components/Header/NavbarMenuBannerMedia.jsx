import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

/**
 * Renders dynamic Admin-uploaded image or video media inside a navbar mega-menu dropdown.
 * Falls back gracefully to `fallback` when no active media exists or if loading/playback fails.
 */
export default function NavbarMenuBannerMedia({
  banner,
  defaultTo,
  alt,
  onClick,
  fallback = null,
  className = "w-64 sm:w-72 shrink-0",
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [banner?.mediaUrl, banner?.mediaType]);

  if (!banner || !banner.mediaUrl || hasError) {
    return fallback;
  }

  const targetTo = banner.link || defaultTo;
  const isVideo = banner.mediaType === "video";

  return (
    <Link
      to={targetTo}
      onClick={onClick}
      className={`relative overflow-hidden bg-transparent block group rounded-sm ${className}`}
    >
      {isVideo ? (
        <video
          key={banner.mediaUrl}
          src={banner.mediaUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          onError={() => setHasError(true)}
          className="w-full h-auto max-h-[360px] object-contain mx-auto block transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <img
          key={banner.mediaUrl}
          src={banner.mediaUrl}
          alt={banner.title || alt}
          onError={() => setHasError(true)}
          className="w-full h-auto max-h-[360px] object-contain mx-auto block transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      )}
    </Link>
  );
}
