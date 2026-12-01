import { createContext, useContext, useEffect, useMemo, useState } from "react";

const WishlistContext = createContext(null);
const WISHLIST_STORAGE_KEY = "dulceshop_wishlist";

function readInitialWishlist() {
  try {
    return JSON.parse(window.localStorage.getItem(WISHLIST_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [productIds, setProductIds] = useState(readInitialWishlist);

  useEffect(() => {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(productIds));
  }, [productIds]);

  function toggleWishlist(productId) {
    const normalizedId = String(productId);

    setProductIds((currentIds) =>
      currentIds.includes(normalizedId)
        ? currentIds.filter((id) => id !== normalizedId)
        : [...currentIds, normalizedId],
    );
  }

  function isWishlisted(productId) {
    return productIds.includes(String(productId));
  }

  const value = useMemo(
    () => ({
      productIds,
      count: productIds.length,
      toggleWishlist,
      isWishlisted,
    }),
    [productIds],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist doit être utilisé dans WishlistProvider.");
  }

  return context;
}