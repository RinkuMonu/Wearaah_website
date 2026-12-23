
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { FcGoogle } from "react-icons/fc";
import api from "../service/axios";
import { useAuth } from "../service/AuthContext";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchWishlist } from "../../features/Wishlist/wishlistSlice";
import { syncLocalWishlistToAPI } from "../../utils/wishlistSync";
import { fetchBanner } from "../../features/Banner/bannerSlice";
import { resolveImageUrl } from "../../utils/resolveImage";

const envGoogleClientId = (
  import.meta.env.VITE_GOOGLE_CLIENT_ID || ""
).trim();

export default function LoginModal(props) {
  const [googleConfigured, setGoogleConfigured] = useState(Boolean(envGoogleClientId));

  useEffect(() => {
    let active = true;
    api
      .get("/auth/google/config")
      .then((res) => {
        if (active && res?.data?.configured && res?.data?.clientId) {
          setGoogleConfigured(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <LoginModalContent
      {...props}
      googleUnavailable={!googleConfigured}
    />
  );
}

function LoginModalContent({
  isOpen,
  onClose,
  googleUnavailable = false,
}) {
  const { user, setUser, settoken, syncCartAfterLogin } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  // Login Banner from Redux
  const loginBanners = useSelector(
    (state) => state.banner?.banners?.["login-banner"] ?? []
  );

  const loginBanner = Array.isArray(loginBanners)
    ? loginBanners.find((banner) => banner?.images || banner?.image)
    : null;

  const bannerImage = loginBanner?.images || loginBanner?.image;

  const resolvedBannerImage = bannerImage
    ? resolveImageUrl(bannerImage)
    : "/images/9.webp";

  const [step, setStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [pendingAuth, setPendingAuth] = useState(null);

  const [googleButtonWidth, setGoogleButtonWidth] = useState(320);
  const googleLoginContainerRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const rawRedirect =
    searchParams.get("redirect") || location.state?.from;

  const safeRedirect =
    rawRedirect &&
      rawRedirect.startsWith("/") &&
      !rawRedirect.startsWith("//")
      ? rawRedirect
      : null;

  // Fetch Login Banner
  useEffect(() => {
    if (!isOpen) return;

    const deviceType =
      typeof window !== "undefined" && window.innerWidth < 768
        ? "mobile"
        : "desktop";

    dispatch(
      fetchBanner({
        position: "login-banner",
        deviceType,
      })
    );
  }, [isOpen, dispatch]);

  useEffect(() => {
    if (
      isOpen &&
      location.pathname === "/login" &&
      (user?.user || user) &&
      step !== "profile"
    ) {
      navigate(safeRedirect || "/", { replace: true });
    }
  }, [isOpen, location.pathname, user, step, safeRedirect, navigate]);

  useEffect(() => {
    const container = googleLoginContainerRef.current;

    if (
      !isOpen ||
      googleUnavailable ||
      step !== "phone" ||
      !container
    ) {
      return;
    }

    const updateWidth = () => {
      const width = Math.min(
        400,
        Math.floor(container.getBoundingClientRect().width)
      );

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
    const value = e.target.value.replace(/\D/g, "");

    if (value.length === 1 && !/[6-9]/.test(value)) {
      return;
    }

    if (value.length <= 10) {
      setPhone(value);
    }
  };

  const isValidPhone = /^[6-9]\d{9}$/.test(phone);

  // Common login handler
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

  // Google Login
  const handleGoogleSuccess = async (response) => {
    if (!response?.credential) {
      setError("Google did not return an ID token. Please try again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await api.post("/auth/google", {
        credential: response.credential,
      });

      if (!res.data?.success || !res.data?.token || !res.data?.user) {
        throw new Error(
          res.data?.message || "Backend returned an invalid login response."
        );
      }

      await finishLogin(res.data);

      setPhone("");
      setOtp("");
      setStep("phone");

      navigate(safeRedirect || "/", { replace: true });

      if (location.pathname !== "/login") {
        onClose?.();
      }
    } catch (error) {
      console.error("GOOGLE LOGIN ERROR:", error);
      console.error("BACKEND STATUS:", error.response?.status);
      console.error("BACKEND RESPONSE:", error.response?.data);

      setError(
        error.response?.data?.message ||
        error.message ||
        "Google login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // Google SDK Error
  const handleGoogleError = () => {
    console.error("GOOGLE SDK ERROR");

    setError(
      "Google account authentication failed. Please try again."
    );
  };

  // Send / Resend Mobile OTP
  const sendOtp = async () => {
    if (!isValidPhone) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      console.log("SEND OTP FUNCTION CALLED");
      console.log("OTP MOBILE:", phone);
      console.log("API BASE URL:", api.defaults.baseURL);
      console.log("OTP ENDPOINT:", "/auth/sendotp");

      const res = await api.post("/auth/sendotp", {
        mobile: phone,
      });

      console.log("OTP API STATUS:", res.status);
      console.log("OTP API RESPONSE:", res.data);

      if (res.data?.success) {
        setOtp("");
        setStep("otp");
        setError("");
        toast.success("Verification code sent successfully.");
      } else {
        setError(
          res.data?.message || "Failed to send verification code."
        );
      }
    } catch (err) {
      console.error("SEND OTP ERROR:", err);
      console.error("SEND OTP STATUS:", err.response?.status);
      console.error("SEND OTP RESPONSE:", err.response?.data);

      setError(
        err.response?.data?.message ||
        "Failed to send verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  // Verify Mobile OTP
  const verifyOtp = async () => {
    if (otp.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await api.post("/auth/register/via/otp", {
        mobile: phone,
        otp: Number(otp),
      });

      const loggedUser = res.data?.user;

      const needsProfile =
        res.data?.isNewUser ||
        !loggedUser?.name ||
        !loggedUser?.email;

      setOtp("");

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

      setPhone("");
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
      console.error("VERIFY OTP ERROR:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Invalid verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  // Complete New User Profile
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

      const activeToken =
        pendingAuth?.token || localStorage.getItem("token") || "";

      const res = await api.put(
        "/auth/update",
        {
          name: trimmedName,
          email: trimmedEmail,
        },
        activeToken
          ? {
            headers: {
              Authorization: `Bearer ${activeToken}`,
            },
          }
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
      setPhone("");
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
      console.error("PROFILE UPDATE ERROR:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Failed to save profile details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const bannerHeading =
    loginBanner?.heading ||
    loginBanner?.bannerName ||
    "Wearaah Private Circle";

  const bannerSubheading =
    loginBanner?.subheading ||
    loginBanner?.description ||
    "Experience Personalized Luxury Fashion & Bespoke Styling";

  const hideBannerContent = loginBanner?.hideOverlayContent === true;

  return (
    <>
      {/* Background */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs z-99 animate-in fade-in-0 duration-300"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-999 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl bg-white shadow-2xl border border-neutral-100 overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 min-h-[460px]">

            {/* Dynamic Login Banner */}
            <div className="relative hidden md:block overflow-hidden bg-neutral-900">
              <img
                src={resolvedBannerImage}
                alt={bannerHeading}
                className="absolute inset-0 w-full h-full object-cover opacity-85 transition-transform duration-700 hover:scale-105"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith("/images/9.webp")) {
                    e.currentTarget.src = "/images/9.webp";
                  }
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

              {!hideBannerContent && (
                <div className="absolute inset-x-6 bottom-8 text-white">
                  <span className="text-[10px] font-bold tracking-[0.25em] text-[#102A55] uppercase block mb-1">
                    {bannerHeading}
                  </span>

                  <h4 className="text-xl font-serif font-light leading-snug">
                    {bannerSubheading}
                  </h4>
                </div>
              )}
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

                <div className="text-[10px] font-bold tracking-[0.25em] text-[#102A55] uppercase mb-1">
                  Client Portal
                </div>

                <h3 className="text-2xl font-serif font-normal text-neutral-900">
                  {step === "profile"
                    ? "Complete Your Account"
                    : step === "otp"
                      ? "Verify Your Number"
                      : "Welcome to Wearaah"}
                </h3>

                <p className="text-xs text-neutral-500 mt-1 font-light">
                  {step === "phone"
                    ? "Enter your mobile number or continue with Google"
                    : step === "profile"
                      ? "Tell us your name and email to finish creating your account"
                      : `Enter the 6-digit code sent to +91 ${phone}`}
                </p>
              </div>

              {/* Phone Step */}
              {step === "phone" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      Mobile Number
                    </label>

                    <div className="flex items-center border border-neutral-300 focus-within:border-[#102A55] transition-colors rounded-xs overflow-hidden">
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
                      />
                    </div>

                    {phone.length > 0 && !isValidPhone && (
                      <p className="text-[11px] text-red-500 mt-1">
                        Please enter a valid 10-digit mobile number starting with 6–9.
                      </p>
                    )}
                  </div>

                  {error && (
                    <p className="text-xs text-red-600 p-2.5 bg-red-50 border border-red-200 rounded-xs break-words">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={!isValidPhone || loading}
                    onClick={sendOtp}
                    className="w-full py-3.5 px-4 bg-[#102A55] hover:bg-[#0A1D3D] text-white font-semibold text-xs uppercase tracking-[0.2em] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                  >
                    {loading ? "Sending Passcode..." : "Send Verification Code"}
                  </button>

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
                          "Google sign-in is not configured. Please check VITE_GOOGLE_CLIENT_ID and backend GOOGLE_CLIENT_ID."
                        )
                      }
                      className="w-full min-h-12 flex items-center justify-center gap-3 border border-neutral-300 bg-white text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                    >
                      <FcGoogle size={20} />
                      Continue with Google
                    </button>
                  ) : (
                    <div
                      ref={googleLoginContainerRef}
                      className="w-full flex justify-center"
                    >
                      <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={handleGoogleError}
                        useOneTap={false}
                        theme="outline"
                        size="large"
                        shape="rectangular"
                        text="continue_with"
                        width={googleButtonWidth}
                      />
                    </div>
                  )}

                  {loading && (
                    <p className="text-center text-xs text-neutral-500">
                      Please wait...
                    </p>
                  )}
                </div>
              )}

              {/* Profile Completion Step */}
              {step === "profile" && (
                <form
                  onSubmit={completeSignupProfile}
                  className="space-y-4"
                >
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
                    className="w-full py-3.5 px-4 bg-neutral-950 hover:bg-[#c5a059] hover:text-black text-white font-semibold text-xs uppercase tracking-[0.2em] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                  >
                    {loading ? "Saving..." : "Complete Signup"}
                  </button>
                </form>
              )}

              {/* OTP Step */}
              {step === "otp" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      6-Digit Passcode
                    </label>

                    <input
                      type="text"
                      placeholder="• • • • • •"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      maxLength={6}
                      className="w-full px-4 py-3 text-center text-xl tracking-[0.4em] font-mono border border-neutral-300 focus:border-[#102A55] transition-colors outline-none rounded-xs"
                      autoFocus
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-600 p-2.5 bg-red-50 border border-red-200 rounded-xs break-words">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={verifyOtp}
                    disabled={otp.length !== 6 || loading}
                    className="w-full py-3.5 px-4 bg-neutral-950 hover:bg-[#102A55] hover:text-white text-white font-semibold text-xs uppercase tracking-[0.2em] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                  >
                    {loading ? "Verifying..." : "Verify & Access Bag"}
                  </button>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("phone");
                        setOtp("");
                        setError("");
                      }}
                      className="text-xs text-neutral-500 hover:text-neutral-900 transition-colors underline"
                    >
                      Change Number
                    </button>

                    <button
                      type="button"
                      onClick={sendOtp}
                      disabled={loading}
                      className="text-xs text-[#102A55] hover:underline disabled:opacity-50"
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
