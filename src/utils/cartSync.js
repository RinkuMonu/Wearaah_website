// utils/cartSync.js

import api from "../components/service/axios";

// import api from "../components/service/axios";

// Use the same cart key that you use in cartStorage.js
const CART_STORAGE_KEY = "lionies_cart_v1";

const isValidObjectId = (value) =>
  typeof value === "string" && /^[a-f\d]{24}$/i.test(value.trim());

export const syncLocalCartToAPI = async () => {
    
  try {
    // Get local cart items
    const localCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    
    if (!localCart || localCart.length === 0) {
      return { success: true, synced: 0 };
    }

    let syncedCount = 0;
    let failedItems = [];
    let errorMessages = [];

    // Sync each item with a valid backend variantId to API
    for (const item of localCart) {
      const resolvedVariantId = item?.variantId || item?.variant?._id;
      if (!isValidObjectId(resolvedVariantId)) {
        // Skip guest/catalog items without a valid backend variant ObjectId
        continue;
      }

      try {
        const cartItemData = {
          variantId: resolvedVariantId,
          quantity: Number(item.quantity || 1),
        };

        const response = await api.post("/cart/add", cartItemData);
        
        if (response.data?.success) {
          syncedCount++;
        } else {
          failedItems.push(item);
          errorMessages.push(`Failed to sync ${item.name}: ${response.data?.message || "Unknown error"}`);
        }
      } catch (error) {
        failedItems.push(item);
        errorMessages.push(`Error syncing ${item.name}: ${error.response?.data?.message || error.message}`);
      }
    }

    // Clear synced items (or stale invalid items when none failed)
    if (syncedCount > 0 || failedItems.length === 0) {
      if (failedItems.length === 0) {
        localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(failedItems));
      }
      if (syncedCount > 0) {
        window.dispatchEvent(new Event("cartUpdated"));
      }
    }

    return {
      success: syncedCount > 0 || failedItems.length === 0,
      synced: syncedCount,
      failed: failedItems.length,
      failedItems: failedItems,
      errors: errorMessages
    };

  } catch (error) {
    console.error("Error syncing cart:", error);
    return {
      success: false,
      error: error.message,
      synced: 0,
      failed: 0
    };
  }
};

// Optional: Function to merge carts instead of replacing
export const mergeLocalCartWithAPI = async () => {
  try {
    const localCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    
    if (!localCart || localCart.length === 0) {
      return { success: true, merged: 0 };
    }

    console.log(`Merging ${localCart.length} items from localStorage with API cart`);

    let mergedCount = 0;
    let updatedCount = 0;

    for (const item of localCart) {
      const resolvedVariantId = item?.variantId || item?.variant?._id;
      if (!isValidObjectId(resolvedVariantId)) {
        continue;
      }
      try {
        // First check if item already exists in API cart
        const cartResponse = await api.get("/cart");
        const existingItem = cartResponse.data?.data?.items?.find(
          apiItem => apiItem.variantId?._id === resolvedVariantId
        );

        if (existingItem) {
          // Update quantity if item exists
          const newQuantity = existingItem.quantity + Number(item.quantity || 1);
          await api.put(`/cart/updateCart`, {
            variantId: resolvedVariantId,
            quantity: newQuantity
          });
          updatedCount++;
        } else {
          // Add new item if doesn't exist
          await api.post("/cart/add", {
            variantId: resolvedVariantId,
            quantity: Number(item.quantity || 1)
          });
          mergedCount++;
        }
      } catch (error) {
        console.error(`Failed to merge item ${item.variantId}:`, error);
      }
    }

    // Clear localStorage after successful merge
    if (mergedCount > 0 || updatedCount > 0) {
      localStorage.removeItem(CART_STORAGE_KEY);
      window.dispatchEvent(new Event("cartUpdated"));
    }

    return {
      success: true,
      merged: mergedCount,
      updated: updatedCount
    };

  } catch (error) {
    console.error("Error merging carts:", error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Function to get cart count from localStorage (for guest users)
export const getLocalCartCount = () => {
  try {
    const localCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return localCart.reduce((total, item) => total + (item.quantity || 1), 0);
  } catch (error) {
    console.error("Error getting cart count:", error);
    return 0;
  }
};

// Function to check if localStorage has cart items
export const hasLocalCartItems = () => {
  try {
    const localCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return localCart.length > 0;
  } catch (error) {
    return false;
  }
};