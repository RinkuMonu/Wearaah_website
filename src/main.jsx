import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./components/service/AuthContext.jsx";
import api from "./components/service/axios.js";
import { store } from "./store.js";
import { Provider } from "react-redux";
import "react-toastify/dist/ReactToastify.css";

const ENV_GOOGLE_CLIENT_ID = (
  import.meta.env.VITE_GOOGLE_CLIENT_ID || ""
).trim();

function RootProviders() {
  const [googleClientId, setGoogleClientId] = useState(ENV_GOOGLE_CLIENT_ID);

  useEffect(() => {
    let active = true;
    api
      .get("/auth/google/config")
      .then((res) => {
        const backendClientId = String(res?.data?.clientId || "").trim();
        if (active && res?.data?.configured && backendClientId) {
          setGoogleClientId(backendClientId);
        }
      })
      .catch(() => {
        // Keep ENV_GOOGLE_CLIENT_ID fallback
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          <GoogleOAuthProvider key={googleClientId || "no-google"} clientId={googleClientId}>
            <App />
          </GoogleOAuthProvider>
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RootProviders />
  </StrictMode>
);
