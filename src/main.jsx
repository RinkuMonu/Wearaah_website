
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./components/service/AuthContext.jsx";
import { store } from "./store.js";
import { Provider } from "react-redux";
import "react-toastify/dist/ReactToastify.css";

const googleClientId = (
  import.meta.env.VITE_GOOGLE_CLIENT_ID || ""
).trim();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          <GoogleOAuthProvider clientId={googleClientId}>
            <App />
          </GoogleOAuthProvider>
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  </StrictMode>
);
