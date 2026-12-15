import axios from "axios";

const LIVE_API_URL = "https://api.wearaah.com/api";
const LOCAL_API_URL = "http://localhost:5001/api";

// Determine the API base URL dynamically from environment variables and host

export const getBaseURL = () => {
  const isBrowser = typeof window !== "undefined";

  const isLocalHost =
    isBrowser &&
    /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname || "");

  // Local website always uses local backend
  if (isLocalHost) {
    return "http://localhost:5001/api";
  }

  // Deployed website uses production backend
  const envUrl = (import.meta.env.VITE_BASE_URL || "").trim().replace(/\/+$/, "");

  if (envUrl && !/localhost|127\.0\.0\.1/i.test(envUrl)) {
    return envUrl.endsWith("/api") ? envUrl : `${envUrl}/api`;
  }

  return "https://api.wearaah.com/api";
};


export const getApiOrigin = () =>
  getBaseURL().replace(/\/api\/?$/, "").replace(/\/+$/, "");

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
});

console.log("CURRENT API BASE URL:", api.defaults.baseURL);
console.log("VITE BASE URL:", import.meta.env.VITE_BASE_URL);
console.log("CURRENT HOST:", window.location.hostname);
/* =====================
   REQUEST INTERCEPTOR
===================== */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  } else {
    config.headers["Content-Type"] = "application/json";
  }
  return config;
});

/* =====================
   RESPONSE INTERCEPTOR
===================== */
const PUBLIC_OR_NON_SESSION_PATHS = [
  "/auth/login",
  "/auth/send-otp",
  "/auth/verify-otp",
  "/auth/google",
  "/admin/video/public",
  "/product/web/videos",
  "/product",
  "/banner",
  "/category",
  "/subcategory",
  "/faq",
  "/festival-offer",
  "/combo",
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || "").toLowerCase();
    const hadAuthHeader = Boolean(
      error?.config?.headers?.Authorization || error?.config?.headers?.authorization
    );
    const hasStoredToken = Boolean(localStorage.getItem("token"));

    const isNonSessionRoute = PUBLIC_OR_NON_SESSION_PATHS.some((prefix) =>
      requestUrl.includes(prefix)
    );

    // Only invalidate session when an authenticated user request receives 401
    // from a user/session endpoint (never on 403 or public/unauthenticated calls).
    if (status === 401 && hadAuthHeader && hasStoredToken && !isNonSessionRoute) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("force-logout"));
    }

    return Promise.reject(error);
  }
);

export default api;
