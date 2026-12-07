import axios from "axios";

const LIVE_API_URL = "https://api.wearaah.com/api";
const LOCAL_API_URL = "http://localhost:5001/api";

// Determine the API base URL dynamically from environment variables and host
export const getBaseURL = () => {
  const isBrowser = typeof window !== "undefined";
  const isLocalHost =
    isBrowser &&
    /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname || "");

  const envUrl = (import.meta.env.VITE_BASE_URL || "").trim().replace(/\/+$/, "");
  const normalizedEnv = envUrl
    ? envUrl.endsWith("/api")
      ? envUrl
      : `${envUrl}/api`
    : "";

  // On a live/deployed domain, never fall back to localhost
  if (isBrowser && !isLocalHost) {
    if (normalizedEnv && !/localhost|127\.0\.0\.1/i.test(normalizedEnv)) {
      return normalizedEnv;
    }
    return LIVE_API_URL;
  }

  if (normalizedEnv) return normalizedEnv;
  return import.meta.env.PROD ? LIVE_API_URL : LOCAL_API_URL;
};

export const getApiOrigin = () =>
  getBaseURL().replace(/\/api\/?$/, "").replace(/\/+$/, "");

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
});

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
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401 || status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.dispatchEvent(new Event("force-logout"));
    }

    return Promise.reject(error);
  }
);

export default api;
