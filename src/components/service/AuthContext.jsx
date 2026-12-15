import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import api from "./axios";
import { useDispatch } from "react-redux";
import { syncLocalCartToAPI } from "../../utils/cartSync";
import { syncLocalWishlistToAPI } from "../../utils/wishlistSync";
import { fetchCartItems } from "../../features/Cart/cartSlice";
import { fetchWishlist } from "../../features/Wishlist/wishlistSlice";
const AuthContext = createContext();

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed.user ? parsed : { user: parsed };
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, settoken] = useState(() => localStorage.getItem("token") || null);
  const [user, setUser] = useState(() =>
    localStorage.getItem("token") ? readStoredUser() : null
  );
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [loginOpen, setLoginOpen] = useState(false);
  const [pareantcategory, setPareantcategory] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [wallet1, setWallet] = useState({
    availableBalance: 0,
    superCoinBalance: 0,
  });
  const dispatch = useDispatch();
  const hasSynced = useRef(false);

  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null);
      settoken(null);
      setLoginOpen(true);
    };

    window.addEventListener("force-logout", handleForceLogout);

    return () => {
      window.removeEventListener("force-logout", handleForceLogout);
    };
  }, []);

useEffect(() => {
    // ❌ prevent first call without token
    if (!token) return;

    // ❌ prevent duplicate calls
    if (hasSynced.current) return;

    const localCart = JSON.parse(localStorage.getItem("lionies_cart_v1") || "[]");

    if (localCart.length === 0) return;

    const timer = setTimeout(() => {
      syncLocalCartToAPI(token);
      hasSynced.current = true; // ✅ only once
    }, 500);

    return () => clearTimeout(timer);
  }, [token]);

    // Function to sync cart after login
  const syncCartAfterLogin = async () => {
    try {
      setIsSyncing(true);
      
      // Check if there are items in localStorage
      const localCart = JSON.parse(localStorage.getItem("lionies_cart_v1") || "[]");
      
      if (localCart.length > 0) {
        console.log(`Found ${localCart.length} items in local cart, syncing to API...`);
        
        // Sync local cart to API
        const syncResult = await syncLocalCartToAPI(token);
        
        if (syncResult.success && syncResult.synced > 0) {
          console.log(`Successfully synced ${syncResult.synced} items to cart`);
          
          // Dispatch event to notify other components
          window.dispatchEvent(new Event("cart-synced"));
          
          // Fetch fresh cart from API
          await dispatch(fetchCartItems());
        } else if (syncResult.failed > 0) {
          console.warn(`Failed to sync ${syncResult.failed} items`);
        }
      } else {
        console.log("No local cart items to sync");
        // Still fetch cart from API
        await dispatch(fetchCartItems());
      }
    } catch (error) {
      console.error("Error syncing cart after login:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const activeToken = token || localStorage.getItem("token");
    if (!activeToken) {
      setLoading(false);
      setUser(null);
      return;
    }

    let cancelled = false;
    const fetchMe = async () => {
      setLoading(true);
      try {
        const res = await api.get("/auth/me");
        if (cancelled) return;
        const normalizedUser = res.data?.user ? res.data : { user: res.data };
        setUser(normalizedUser);
        try {
          localStorage.setItem(
            "user",
            JSON.stringify(res.data?.user || res.data)
          );
        } catch {
          // ignore storage write errors
        }

        if (res.data) {
          await syncLocalWishlistToAPI();
          dispatch(fetchWishlist());
          dispatch(fetchCartItems());
        }
      } catch (err) {
        if (cancelled) return;
        if (err?.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          settoken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchMe();
    return () => {
      cancelled = true;
    };
  }, [token, dispatch]);
  useEffect(() => {
    const parentCate = async () => {  
      try {
        const ress = await api.get("/category");
        if (ress.data.success) {
          setPareantcategory(ress?.data?.categories);
        }
      } catch (err) {
        setPareantcategory(null);
      }
    };

    parentCate();
  }, []);


const getWallet = useCallback(async () => {
    try {
      const res = await api.get("auth/get/wallet");
       setWallet({
        availableBalance: res.data.availableBalance,
        superCoinBalance: res.data.superCoinBalance,
      });
    } catch (err) {
      console.error("Failed to fetch wallet balance", err);
      return 0;
    }
  }, []);


  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        loginOpen,
        setLoginOpen,
        pareantcategory,
        settoken,
        syncCartAfterLogin,
        getWallet,
        wallet1,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
