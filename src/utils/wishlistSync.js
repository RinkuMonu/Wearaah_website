// src/utils/wishlistSync.js
import api from "../components/service/axios";
import { WISHLIST_KEY, WISHLIST_UPDATED_EVENT } from "./wishlistStorage";

export const syncLocalWishlistToAPI = async () => {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    if (!raw) return { success: true, synced: 0 };

    const localWishlist = JSON.parse(raw || "[]");
    if (!Array.isArray(localWishlist) || localWishlist.length === 0) {
      return { success: true, synced: 0 };
    }

    let syncedCount = 0;
    for (const item of localWishlist) {
      try {
        const variantId = item.variantId || item.id || item._id;
        if (variantId) {
          await api.post("/wishlist", { variantId });
          syncedCount++;
        }
      } catch (err) {
        console.warn("Could not sync wishlist item to API:", err);
      }
    }

    if (syncedCount > 0) {
      localStorage.removeItem(WISHLIST_KEY);
      window.dispatchEvent(new CustomEvent(WISHLIST_UPDATED_EVENT, { detail: { items: [] } }));
    }

    return { success: true, synced: syncedCount };
  } catch (err) {
    console.error("Error in syncLocalWishlistToAPI:", err);
    return { success: false, error: err };
  }
};
