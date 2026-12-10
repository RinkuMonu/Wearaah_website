import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { FcGoogle } from "react-icons/fc";
import api, { getBaseURL } from "../service/axios";
import { useAuth } from "../service/AuthContext";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { fetchWishlist } from "../../features/Wishlist/wishlistSlice";
import { syncLocalWishlistToAPI } from "../../utils/wishlistSync";

const envGoogleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

export default function LoginModal(props) {
  const [googleClientId, setGoogleClientId] = useState(envGoogleClientId);

  useEffect(() => {
    let active = true;
    api
      .get("/auth/google/config")
      .then((res) => {
        const backendClientId = String(res.data?.clientId || "").trim();
        if (active && backendClientId) {
          setGoogleClientId(backendClientId);
        }
      })
      .catch(() => {
        // Keep envGoogleClientId fallback if config endpoint is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  return googleClientId ? (
    <GoogleOAuthProvider clientId={googleClientId}>
      <LoginModalContent {...props} />
    </GoogleOAuthProvider>
  ) : (
    <LoginModalContent {...props} googleUnavailable />
  );
}

function LoginModalContent({ isOpen, onClose, googleUnavailable = false }) {
  const { user, setUser, settoken, syncCartAfterLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const [step, setStep] = useState("phone"); // "phone" | "otp" | "profile" | "google-phone" | "google-otp"
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [pendingAuth, setPendingAuth] = useState(null);
  const [googleCredential, setGoogleCredential] = useState("");
  const [googleButtonWidth, setGoogleButtonWidth] = useState(320);
  const googleLoginContainerRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const rawRedirect = searchParams.get("redirect") || location.state?.from;
  const safeRedirect =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : null;

  useEffect(() => {
    if (
      isOpen &&
      location.pathname === "/login" &&
      (user?.user || user) &&
      step !== "profile" &&
      !step.startsWith("google-")
    ) {
      navigate(safeRedirect || "/", { replace: true });
    }
  }, [isOpen, location.pathname, user, step, safeRedirect, navigate]);

  useEffect(() => {
    if (searchParams.get("googleStep") === "phone") {
      try {
        const raw = sessionStorage.getItem("wearaah_pending_google");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.credential) {
            setGoogleCredential(parsed.credential);
            setStep("google-phone");
          }
        }
      } catch {
        // Ignore invalid pending google state
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const container = googleLoginContainerRef.current;
    if (!isOpen || googleUnavailable || step !== "phone" || !container) return;

    const updateWidth = () => {
      const width = Math.min(400, Math.floor(container.getBoundingClientRect().width));
      if (width > 0) setGoogleButtonWidth(width);
    };

    updateWidth();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);
    return () => observer.disconnect();
  }, [googleUnavailable, isOpen, step]);

  if (!isOpen) return null;

  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length === 1 && !/[6-9]/.test(value)) return;
    if (value.length <= 10) setPhone(value);
  };

  const isValidPhone = phone.length === 10;

  const finishLogin = async (data) => {
    if (!data?.token || !data?.user) {
      throw new Error("Authentication response was incomplete");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser({ user: data.user });
    settoken(data.token);
    await syncCartAfterLogin();
    await syncLocalWishlistToAPI();
    dispatch(fetchWishlist());
  };

  const handleGoogleSuccess = async (response) => {
    if (!response.credential) {
      setError("Google did not return an ID token. Please try again.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await api.post("/auth/google", {
        credential: response.credential,
      });

      if (res.data?.requiresMobile) {
        setGoogleCredential(response.credential);
        setStep("google-phone");
        return;
      }

      await finishLogin(res.data);
      navigate(safeRedirect || "/", { replace: true });
      if (location.pathname !== "/login") onClose?.();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Google sign-in failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = async () => {
    try {
      setLoading(true);
      setError("");
      const ress = await api.post("/otp/send", { mobile: phone });
      if (ress.data?.success) {
        setStep(googleCredential ? "google-otp" : "otp");
      } else {
        setError(ress.data?.message || "Failed to send verification code");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send verification code");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) {
      setError("Please enter the 6-digit verification code");
      return;
    }
    try {
      setLoading(true);
      setError("");
      const res = googleCredential
        ? await api.post("/auth/google/register", {
            credential: googleCredential,
            mobile: phone,
            otp,
          })
        : await api.post("/auth/register/via/otp", {
            mobile: phone,
            otp: Number(otp),
          });
      const wasGoogle = Boolean(googleCredential);
      sessionStorage.removeItem("wearaah_pending_google");
      setGoogleCredential("");
      setOtp("");

      const loggedUser = res.data?.user;
      const needsProfile =
        !wasGoogle &&
        (res.data?.isNewUser || !loggedUser?.name || !loggedUser?.email);

      if (needsProfile) {
        if (res.data?.token) {
          localStorage.setItem("token", res.data.token);
        }
        setPendingAuth(res.data);
        setFullName(loggedUser?.name || "");
        setEmail(loggedUser?.email || "");
        setStep("profile");
        return;
      }

      await finishLogin(res.data);
      setStep("phone");
      if (safeRedirect) {
        navigate(safeRedirect, { replace: true });
        if (location.pathname !== "/login") {
          onClose?.();
        }
      } else if (location.pathname === "/login") {
        navigate("/", { replace: true });
      } else {
        navigate("/");
        onClose?.();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const completeSignupProfile = async (e) => {
    e?.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!/^[a-zA-Z\s]{2,50}$/.test(trimmedName)) {
      setError("Please enter a valid full name (2-50 letters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const activeToken = pendingAuth?.token || localStorage.getItem("token") || "";
      const res = await api.put(
        "/auth/update",
        {
          name: trimmedName,
          email: trimmedEmail,
        },
        activeToken
          ? { headers: { Authorization: `Bearer ${activeToken}` } }
          : undefined
      );

      const updatedUser = res.data?.user || {
        ...(pendingAuth?.user || {}),
        name: trimmedName,
        email: trimmedEmail,
      };

      await finishLogin({
        ...(pendingAuth || {}),
        token: activeToken,
        user: updatedUser,
      });

      setPendingAuth(null);
      setStep("phone");
      toast.success("Account completed! Welcome to Wearaah.");
      if (safeRedirect) {
        navigate(safeRedirect, { replace: true });
        if (location.pathname !== "/login") {
          onClose?.();
        }
      } else if (location.pathname === "/login") {
        navigate("/", { replace: true });
      } else {
        navigate("/");
        onClose?.();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save profile details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs z-99 animate-in fade-in-0 duration-300"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-999 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl bg-white shadow-2xl border border-neutral-100 overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 min-h-[460px]">
            {/* Visual Column */}
            <div className="relative hidden md:block overflow-hidden bg-neutral-900">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-85 transition-transform duration-700 hover:scale-105"
                style={{ backgroundImage: "url('/images/9.webp')" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute inset-x-6 bottom-8 text-white">
                <span className="text-[10px] font-bold tracking-[0.25em] text-[#c5a059] uppercase block mb-1">
                  Wearaah Private Circle
                </span>
                <h4 className="text-xl font-serif font-light leading-snug">
                  Experience Personalized Luxury Fashion &amp; Bespoke Styling
                </h4>
              </div>
            </div>

            {/* Form Column */}
            <div className="p-8 sm:p-10 flex flex-col justify-center relative bg-white">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <div className="mb-6">
                <img
                  src="/logo/WEARAAH_Logo_4K_Transparent.png"
                  alt="Wearaah"
                  className="h-8 w-auto object-contain mb-3"
                  onError={(e) => {
                    e.currentTarget.src = "/logo/wearaah-transparent.png";
                  }}
                />
                <div className="text-[10px] font-bold tracking-[0.25em] text-[#c5a059] uppercase mb-1">
                  Client Portal
                </div>
                <h3 className="text-2xl font-serif font-normal text-neutral-900">
                  {step === "profile" || step.startsWith("google-")
                    ? "Complete Your Account"
                    : "Welcome to Wearaah"}
                </h3>
                <p className="text-xs text-neutral-500 mt-1 font-light">
                  {step === "phone"
                    ? "Enter your mobile number to receive a one-time passcode"
                    : step === "profile"
                      ? "Tell us your name and email to finish creating your account"
                      : step === "google-phone"
                        ? "Verify your mobile number to finish creating your account"
                        : `Enter the 6-digit code sent to +91 ${phone}`}
                </p>
              </div>

              {(step === "phone" || step === "google-phone") && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      {step === "google-phone" ? "Mobile Number (Required)" : "Mobile Number"}
                    </label>
                    <div className="flex items-center border border-neutral-300 focus-within:border-[#c5a059] transition-colors rounded-xs overflow-hidden">
                      <span className="px-3 py-3 text-xs font-semibold text-neutral-500 bg-neutral-50 border-r border-neutral-200">
                        +91
                      </span>
                      <input
                        type="tel"
                        placeholder="Enter 10-digit number"
                        value={phone}
                        onChange={handlePhoneChange}
                        maxLength={10}
                        className="w-full px-3 py-3 text-sm text-neutral-900 outline-none"
                        autoFocus
                      />
                    </div>
                    {phone.length > 0 && !isValidPhone && (
                      <p className="text-[11px] text-red-500 mt-1">
                        Please enter a valid 10-digit mobile number starting with 6–9
                      </p>
                    )}
                  </div>

                  {error && (
                    <p className="text-xs text-red-600 p-2.5 bg-red-50 border border-red-200 rounded-xs">
                      {error}
                    </p>
                  )}

                  <button
                    disabled={!isValidPhone || loading}
                    onClick={sendOtp}
                    className="w-full py-3.5 px-4 bg-[#c5a059] hover:bg-[#b38e47] text-neutral-950 font-semibold text-xs uppercase tracking-[0.2em] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                  >
                    {loading ? "Sending Passcode..." : "Send Verification Code"}
                  </button>

                  {step === "phone" && (
                    <>
                      <div className="flex items-center gap-3 pt-1" aria-hidden="true">
                        <span className="h-px flex-1 bg-neutral-200" />
                        <span className="text-[10px] font-semibold tracking-[0.2em] text-neutral-400">
                          OR
                        </span>
                        <span className="h-px flex-1 bg-neutral-200" />
                      </div>

                      {googleUnavailable ? (
                        <button
                          type="button"
                          onClick={() =>
                            setError(
                              "Google sign-in is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in the backend environment.",
                            )
                          }
                          className="w-full min-h-12 flex items-center justify-center gap-3 border border-neutral-300 bg-white text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                          <FcGoogle size={20} aria-hidden="true" />
                          Continue with Google
                        </button>
                      ) : (
                        <div className="space-y-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              const target = `${getBaseURL()}/auth/google/redirect?frontendUrl=${encodeURIComponent(
                                window.location.origin
                              )}&redirect=${encodeURIComponent(safeRedirect || "/")}`;
                              window.location.assign(target);
                            }}
                            className="w-full min-h-12 flex items-center justify-center gap-3 border border-neutral-300 bg-white text-sm font-medium text-neutral-800 hover:bg-neutral-50 hover:border-neutral-400 transition-colors cursor-pointer"
                          >
                            <FcGoogle size={20} aria-hidden="true" />
                            Continue with Google
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {step === "profile" && (
                <form onSubmit={completeSignupProfile} className="space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      maxLength={50}
                      className="w-full px-3.5 py-3 text-sm border border-neutral-300 focus:border-[#c5a059] transition-colors outline-none rounded-xs"
                      autoFocus
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-3 text-sm border border-neutral-300 focus:border-[#c5a059] transition-colors outline-none rounded-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      Verified Mobile Number
                    </label>
                    <div className="flex border border-neutral-200 bg-neutral-50 rounded-xs">
                      <span className="inline-flex items-center px-3.5 text-sm font-medium text-neutral-600 border-r border-neutral-200">
                        +91
                      </span>
                      <input
                        type="tel"
                        value={phone}
                        readOnly
                        disabled
                        className="w-full px-3.5 py-3 text-sm text-neutral-600 bg-transparent outline-none"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-xs text-red-600 p-2.5 bg-red-50 border border-red-200 rounded-xs">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !fullName.trim() || !email.trim()}
                    className="w-full py-3.5 px-4 bg-neutral-950 hover:bg-[#c5a059] hover:text-black text-white font-semibold text-xs uppercase tracking-[0.2em] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md cursor-pointer"
                  >
                    {loading ? "Saving..." : "Complete Signup"}
                  </button>
                </form>
              )}

              {(step === "otp" || step === "google-otp") && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      6-Digit Passcode
                    </label>
                    <input
                      type="text"
                      placeholder="• • • • • •"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      maxLength={6}
                      className="w-full px-4 py-3 text-center text-xl tracking-[0.4em] font-mono border border-neutral-300 focus:border-[#c5a059] transition-colors outline-none rounded-xs"
                      autoFocus
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-600 p-2.5 bg-red-50 border border-red-200 rounded-xs">
                      {error}
                    </p>
                  )}

                  <button
                    onClick={verifyOtp}
                    disabled={otp.length !== 6 || loading}
                    className="w-full py-3.5 px-4 bg-neutral-950 hover:bg-[#c5a059] hover:text-black text-white font-semibold text-xs uppercase tracking-[0.2em] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                  >
                    {loading
                      ? "Verifying..."
                      : step === "google-otp"
                        ? "Verify & Create Account"
                        : "Verify & Access Bag"}
                  </button>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => {
                        setStep(step === "google-otp" ? "google-phone" : "phone");
                        setOtp("");
                        setError("");
                      }}
                      className="text-xs text-neutral-500 hover:text-neutral-900 transition-colors underline"
                    >
                      Change Number
                    </button>
                    <button
                      onClick={sendOtp}
                      disabled={loading}
                      className="text-xs text-[#c5a059] hover:underline"
                    >
                      Resend Code
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
