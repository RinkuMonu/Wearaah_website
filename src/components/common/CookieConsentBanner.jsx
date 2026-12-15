import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck, FiLock, FiSliders, FiX } from "react-icons/fi";
import {
  DEFAULT_COOKIE_PREFERENCES,
  OPEN_COOKIE_SETTINGS_EVENT,
  getCookieConsent,
  saveCookieConsent,
} from "../../utils/cookieConsent";

const CookieIcon = ({ className = "w-5 h-5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
    <circle cx="8.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="13.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const COOKIE_CATEGORIES = [
  {
    key: "necessary",
    title: "Strictly Necessary Cookies",
    description:
      "Essential for core website features such as login authentication, shopping bag, and secure checkout. These cannot be disabled.",
    locked: true,
  },
  {
    key: "functional",
    title: "Functional Cookies",
    description:
      "Remember your user preferences, display choices, and personalized settings across visits.",
    locked: false,
  },
  {
    key: "analytics",
    title: "Analytics Cookies",
    description:
      "Help us understand website usage, page performance, and how visitors interact with our store.",
    locked: false,
  },
  {
    key: "marketing",
    title: "Marketing Cookies",
    description:
      "Used to deliver relevant promotional content and measure the effectiveness of our campaigns.",
    locked: false,
  },
];

export default function CookieConsentBanner() {
  const [showBanner, setShowBanner] = useState(() => !getCookieConsent());
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState(() => {
    const saved = getCookieConsent();
    return saved || DEFAULT_COOKIE_PREFERENCES;
  });

  useEffect(() => {
    const saved = getCookieConsent();
    if (saved) {
      window.__wearaahConsent = saved;
    }

    const handleOpenSettings = () => {
      const current = getCookieConsent();
      setPreferences(current || DEFAULT_COOKIE_PREFERENCES);
      setShowSettings(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    };
  }, []);

  useEffect(() => {
    if (!showSettings) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowSettings(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSettings]);

  const handleAcceptAll = () => {
    const allEnabled = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    saveCookieConsent(allEnabled);
    setPreferences(allEnabled);
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleRejectAll = () => {
    const essentialOnly = {
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false,
    };
    saveCookieConsent(essentialOnly);
    setPreferences(essentialOnly);
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleSavePreferences = () => {
    const next = {
      necessary: true,
      functional: Boolean(preferences.functional),
      analytics: Boolean(preferences.analytics),
      marketing: Boolean(preferences.marketing),
    };
    saveCookieConsent(next);
    setPreferences(next);
    setShowBanner(false);
    setShowSettings(false);
  };

  const toggleCategory = (key) => {
    if (key === "necessary") return;
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <>
      {/* ─── 1. COMPACT COOKIE CONSENT POPUP ─── */}
      <AnimatePresence>
        {showBanner && !showSettings && (
          <motion.aside
            role="dialog"
            aria-label="Cookie Consent"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-lg z-50 bg-white border border-neutral-200 rounded-2xl shadow-2xl p-5 sm:p-6 text-neutral-900"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F0F5FC] border border-[#0B2868]/15 text-[#0B2868] flex items-center justify-center shrink-0">
                <CookieIcon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base sm:text-lg font-semibold text-[#0B2868]">
                  We Value Your Privacy
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  We use cookies to improve your browsing experience, personalize
                  content, analyze website traffic and enhance our services. You can
                  manage your preferences at any time.{" "}
                  <Link
                    to="/privacy"
                    className="font-semibold text-[#0B2868] underline underline-offset-2 hover:opacity-80"
                  >
                    Privacy Policy
                  </Link>
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#0B2868] hover:bg-[#082054] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={handleRejectAll}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white hover:bg-[#F0F5FC] text-[#0B2868] border border-[#0B2868] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Reject All
              </button>
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="w-full sm:w-auto sm:ml-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F0F5FC] text-[#0B2868] border border-neutral-300 hover:border-[#0B2868] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <FiSliders size={13} />
                <span>Cookie Settings</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ─── 2. COOKIE SETTINGS MODAL ─── */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Cookie Preferences"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-xl bg-white rounded-t-2xl sm:rounded-2xl border border-neutral-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="px-5 sm:px-6 py-4 bg-[#0B2868] text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CookieIcon className="w-5 h-5 text-white shrink-0" />
                  <div>
                    <h2 className="text-base sm:text-lg font-semibold">
                      Cookie Settings
                    </h2>
                    <p className="text-[11px] text-blue-100">
                      Manage your privacy preferences for Wearaah
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  aria-label="Close Cookie Settings"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <FiX size={17} />
                </button>
              </div>

              {/* Categories */}
              <div className="p-5 sm:p-6 space-y-3.5 overflow-y-auto">
                {COOKIE_CATEGORIES.map((cat) => {
                  const enabled = cat.locked ? true : Boolean(preferences[cat.key]);
                  return (
                    <div
                      key={cat.key}
                      className="p-4 rounded-xl border border-neutral-200 bg-[#F8FAFC] flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-semibold text-neutral-900">
                            {cat.title}
                          </h3>
                          {cat.locked && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0B2868]/10 text-[#0B2868] text-[10px] font-bold uppercase tracking-wider">
                              <FiLock size={10} />
                              <span>Always Active</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          {cat.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={cat.title}
                        disabled={cat.locked}
                        onClick={() => toggleCategory(cat.key)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          enabled ? "bg-[#0B2868]" : "bg-neutral-300"
                        } ${cat.locked ? "opacity-75 cursor-not-allowed" : "cursor-pointer"}`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            enabled ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Footer Actions */}
              <div className="px-5 sm:px-6 py-4 border-t border-neutral-200 bg-white flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-white hover:bg-[#F0F5FC] text-[#0B2868] border border-[#0B2868] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <FiCheck size={14} />
                  <span>Save My Preferences</span>
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0B2868] hover:bg-[#082054] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Accept All
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
