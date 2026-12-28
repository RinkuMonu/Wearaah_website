import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiClock } from "react-icons/fi";
import api from "../service/axios";
import { resolveImageUrl } from "../../utils/resolveImage";

const DEFAULT_OFFER = {
  badgeText: "FLASH DEAL ENDS SOON",
  title: "BLACK FRIDAY",
  description:
    "Don't miss an additional 10% off your order when you spend ₹500 or more",
  ctaText: "Shop Black Friday Deals",
  ctaLink: "/productlist?category=sale",
  accentColor: "#ED1C24",
  backgroundColor: "#102A55",
  backgroundImage: "/images/31.webp",
  endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  isActive: true,
};

function computeTimeLeft(endDate) {
  const target = new Date(endDate).getTime();
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function CountdownBanner({ offer: propOffer }) {
  const [offer, setOffer] = useState(propOffer || DEFAULT_OFFER);
  const [hidden, setHidden] = useState(propOffer === null);
  const [timeLeft, setTimeLeft] = useState(() =>
    computeTimeLeft((propOffer || DEFAULT_OFFER).endDate)
  );

  useEffect(() => {
    if (propOffer === undefined) return;
    if (propOffer === null || propOffer?.isActive === false) {
      setHidden(true);
      return;
    }
    setHidden(false);
    setOffer({
      badgeText: propOffer.badgeText ?? DEFAULT_OFFER.badgeText,
      title: propOffer.title || DEFAULT_OFFER.title,
      description: propOffer.description ?? DEFAULT_OFFER.description,
      ctaText: propOffer.ctaText || DEFAULT_OFFER.ctaText,
      ctaLink: propOffer.ctaLink || DEFAULT_OFFER.ctaLink,
      accentColor: propOffer.accentColor || DEFAULT_OFFER.accentColor,
      backgroundColor: propOffer.backgroundColor || DEFAULT_OFFER.backgroundColor,
      backgroundImage:
        propOffer.backgroundImage !== undefined
          ? propOffer.backgroundImage
          : DEFAULT_OFFER.backgroundImage,
      endDate: propOffer.endDate || DEFAULT_OFFER.endDate,
      isActive: propOffer.isActive ?? true,
    });
  }, [propOffer]);

  useEffect(() => {
    if (propOffer !== undefined) return;
    let cancelled = false;
    api
      .get("/festival-offer")
      .then((res) => {
        if (cancelled) return;
        const remote = res?.data?.offer;
        if (remote === null) {
          setHidden(true);
          return;
        }
        if (remote) {
          setHidden(remote.isActive === false);
          setOffer({
            badgeText: remote.badgeText ?? DEFAULT_OFFER.badgeText,
            title: remote.title || DEFAULT_OFFER.title,
            description: remote.description ?? DEFAULT_OFFER.description,
            ctaText: remote.ctaText || DEFAULT_OFFER.ctaText,
            ctaLink: remote.ctaLink || DEFAULT_OFFER.ctaLink,
            accentColor: remote.accentColor || DEFAULT_OFFER.accentColor,
            backgroundColor:
              remote.backgroundColor || DEFAULT_OFFER.backgroundColor,
            backgroundImage:
              remote.backgroundImage !== undefined
                ? remote.backgroundImage
                : DEFAULT_OFFER.backgroundImage,
            endDate: remote.endDate || DEFAULT_OFFER.endDate,
            isActive: remote.isActive ?? true,
          });
        }
      })
      .catch(() => {
        // Keep default offer if network fails
      });
    return () => {
      cancelled = true;
    };
  }, [propOffer]);

  useEffect(() => {
    setTimeLeft(computeTimeLeft(offer.endDate));
    const timer = setInterval(() => {
      setTimeLeft(computeTimeLeft(offer.endDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [offer.endDate]);

  if (hidden) return null;

  const accent = offer.accentColor || "#ED1C24";
  const isLightHex = (color) => {
    const clean = String(color || "").trim().replace("#", "");
    const full =
      clean.length === 3
        ? clean
            .split("")
            .map((c) => c + c)
            .join("")
        : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return false;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.65;
  };
  const accentTextColor = isLightHex(accent) ? "#102A55" : "#FFFFFF";
  const rawBg = offer.backgroundColor || "#000000";
  const isNoBgColor = rawBg === "none" || rawBg === "transparent";
  const bg = isNoBgColor ? "transparent" : rawBg;
  const bgImg = offer.backgroundImage
    ? resolveImageUrl(offer.backgroundImage, "")
    : "";

  return (
    <section
      className="relative w-full overflow-hidden text-white border-y border-white/15"
      style={{ backgroundColor: bg, borderColor: accent }}
    >
      {/* Background image (clean when Background = None, tinted otherwise) */}
      {bgImg && (
        <div
          className={
            isNoBgColor
              ? "absolute inset-0 bg-cover bg-center"
              : "absolute inset-0 bg-cover bg-center opacity-30 mix-blend-luminosity scale-105 transition-transform duration-1000"
          }
          style={{
            backgroundImage: `url("${bgImg}")`,
          }}
        />
      )}
      {isNoBgColor ? (
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-black/20" />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to right, ${bg}, ${bg}D9, ${bg}E6)`,
          }}
        />
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
        {/* Left: Brand Announcement */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left w-full lg:w-auto lg:max-w-lg">
          {offer.badgeText && (
            <div
              className="inline-flex items-center gap-2 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] mb-3 shadow-xs"
              style={{ backgroundColor: accent, color: accentTextColor }}
            >
              <FiClock size={12} />
              <span>{offer.badgeText}</span>
            </div>
          )}
          <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-normal tracking-[0.12em] sm:tracking-[0.14em] text-white mb-2 uppercase">
            {offer.title}
          </h2>
          {offer.description && (
            <p className="text-xs sm:text-sm text-neutral-300 font-light tracking-wider uppercase">
              {offer.description}
            </p>
          )}
        </div>

        {/* Center: Countdown Timer */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-3 md:gap-4 max-w-full">
          {[
            { label: "Days", value: timeLeft.days },
            { label: "Hours", value: timeLeft.hours },
            { label: "Mins", value: timeLeft.minutes },
            { label: "Secs", value: timeLeft.seconds },
          ].map((unit, idx) => (
            <div key={unit.label} className="flex items-center gap-1.5 sm:gap-3 md:gap-4">
              {idx > 0 && (
                <span className="text-base sm:text-2xl text-neutral-600">:</span>
              )}
              <div className="flex flex-col items-center bg-neutral-900 border border-neutral-800 px-2.5 py-2.5 sm:p-4 min-w-[52px] sm:min-w-[72px]">
                <span
                  className="text-xl sm:text-3xl md:text-4xl font-normal tabular-nums"
                  style={{ color: accent }}
                >
                  {unit.value.toString().padStart(2, "0")}
                </span>
                <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-neutral-400 mt-1 font-normal">
                  {unit.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right: CTA */}
        <div className="w-full sm:w-auto">
          <Link
            to={offer.ctaLink || "/productlist?category=sale"}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 font-semibold text-xs uppercase tracking-[0.14em] sm:tracking-[0.16em] transition-all text-center hover:opacity-90 shadow-sm"
            style={{ backgroundColor: accent, color: accentTextColor }}
          >
            <span>{offer.ctaText || "Shop Now"} &rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
