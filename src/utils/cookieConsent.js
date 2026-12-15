export const COOKIE_CONSENT_STORAGE_KEY = "wearaah_cookie_consent_v1";
export const COOKIE_CONSENT_VERSION = 1;
export const COOKIE_CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000; // 180 days
export const OPEN_COOKIE_SETTINGS_EVENT = "wearaah-open-cookie-settings";
export const COOKIE_CONSENT_UPDATED_EVENT = "wearaah-cookie-consent-updated";

export const DEFAULT_COOKIE_PREFERENCES = {
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
};

export function getCookieConsent() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      parsed.version !== COOKIE_CONSENT_VERSION ||
      typeof parsed.updatedAt !== "number"
    ) {
      return null;
    }
    if (Date.now() - parsed.updatedAt > COOKIE_CONSENT_MAX_AGE_MS) {
      return null;
    }
    return {
      necessary: true,
      functional: Boolean(parsed.functional),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

export function saveCookieConsent(preferences) {
  if (typeof window === "undefined") return null;
  const payload = {
    version: COOKIE_CONSENT_VERSION,
    necessary: true,
    functional: Boolean(preferences?.functional),
    analytics: Boolean(preferences?.analytics),
    marketing: Boolean(preferences?.marketing),
    updatedAt: Date.now(),
  };
  try {
    window.localStorage.setItem(
      COOKIE_CONSENT_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  window.__wearaahConsent = payload;
  window.dispatchEvent(
    new CustomEvent(COOKIE_CONSENT_UPDATED_EVENT, { detail: payload })
  );
  return payload;
}

export function hasConsentCategory(category) {
  if (category === "necessary") return true;
  const consent = getCookieConsent();
  if (!consent) return false;
  return Boolean(consent[category]);
}

export function openCookieSettings() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}
