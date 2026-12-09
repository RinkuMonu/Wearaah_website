import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { useAuth } from "../components/service/AuthContext";
import { fetchWishlist } from "../features/Wishlist/wishlistSlice";
import { syncLocalWishlistToAPI } from "../utils/wishlistSync";

export default function GoogleCallback() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { setUser, settoken, syncCartAfterLogin } = useAuth();

  useEffect(() => {
    let active = true;

    async function completeGoogleAuth() {
      const hashParams = new URLSearchParams(
        window.location.hash.replace(/^#/, "")
      );
      const searchParams = new URLSearchParams(window.location.search);
      const getParam = (key) => hashParams.get(key) || searchParams.get(key) || "";

      const error = getParam("error");
      const token = getParam("token");
      const rawUser = getParam("user");
      const requiresMobile = getParam("requiresMobile");
      const credential = getParam("credential");
      const email = getParam("email");
      const name = getParam("name");
      const rawRedirect = getParam("redirect");
      const safeRedirect =
        rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
          ? rawRedirect
          : "/";

      if (error) {
        toast.error(error);
        navigate("/login", { replace: true });
        return;
      }

      if (requiresMobile === "1" && credential) {
        sessionStorage.setItem(
          "wearaah_pending_google",
          JSON.stringify({
            credential,
            email,
            name,
            redirect: safeRedirect,
          })
        );
        navigate(
          `/login?googleStep=phone&redirect=${encodeURIComponent(safeRedirect)}`,
          { replace: true }
        );
        return;
      }

      if (token && rawUser) {
        try {
          const parsedUser = JSON.parse(rawUser);
          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(parsedUser));
          settoken(token);
          setUser(parsedUser);

          await syncCartAfterLogin(token);
          await syncLocalWishlistToAPI();
          dispatch(fetchWishlist());

          if (active) {
            toast.success("Signed in with Google");
            navigate(safeRedirect, { replace: true });
          }
          return;
        } catch {
          toast.error("Unable to complete Google sign-in.");
          navigate("/login", { replace: true });
          return;
        }
      }

      toast.error("Google sign-in response was incomplete.");
      navigate("/login", { replace: true });
    }

    completeGoogleAuth();

    return () => {
      active = false;
    };
  }, [dispatch, navigate, setUser, settoken, syncCartAfterLogin]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-white px-4">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-[#08266B] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-xs uppercase tracking-wider text-neutral-600">
          Completing Google Sign-In...
        </p>
      </div>
    </div>
  );
}
