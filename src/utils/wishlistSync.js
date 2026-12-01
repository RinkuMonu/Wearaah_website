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

    let existingVariantIds = new Set();
    try {
      const existingRes = await api.get("/wishlist", { params: { limit: 100 } });
      const existingList = existingRes.data?.wishlist || existingRes.data?.items || [];
      existingVariantIds = new Set(
        existingList
          .map((w) => w?.variant?._id || w?.variantId || w?._id)
          .filter(Boolean)
          .map(String)
      );
    } catch {
      // If pre-check fails, skip blindly toggling to avoid removing saved items
      return { success: false, synced: 0 };
    }

    let syncedCount = 0;
    for (const item of localWishlist) {
      try {
        const variantId = item.variantId || item.id || item._id;
        if (
          variantId &&
          /^[0-9a-fA-F]{24}$/.test(String(variantId)) &&
          !existingVariantIds.has(String(variantId))
        ) {
          await api.post("/wishlist", { variantId });
          existingVariantIds.add(String(variantId));
          syncedCount++;
        }
      } catch (err) {
        console.warn("Could not sync wishlist item to API:", err);
      }
    }

    localStorage.removeItem(WISHLIST_KEY);
    if (syncedCount > 0) {
      window.dispatchEvent(new CustomEvent(WISHLIST_UPDATED_EVENT, { detail: { items: [] } }));
    }

    return { success: true, synced: syncedCount };
  } catch (err) {
    console.error("Error in syncLocalWishlistToAPI:", err);
    return { success: false, error: err };
  }
};
