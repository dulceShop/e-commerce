import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { addToWishlist, getWishlist, removeFromWishlist } from "../api/wishlistApi";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);
const WISHLIST_STORAGE_KEY = "dulceshop_wishlist";

function readLocalWishlist() {
  try {
    return JSON.parse(window.localStorage.getItem(WISHLIST_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function writeLocalWishlist(ids) {
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // stockage indisponible : les favoris ne seront pas conservés
  }
}

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  // Seul un client connecté a des favoris côté serveur ; les autres les gardent dans le navigateur.
  const isServerMode = user?.role === "client";
  const [localIds, setLocalIds] = useState(readLocalWishlist);
  const [serverProducts, setServerProducts] = useState([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function syncWishlist() {
      if (!isServerMode) {
        setServerProducts([]);
        setIsReady(true);
        return;
      }

      setIsReady(false);

      // Les favoris ajoutés avant la connexion sont transférés dans le compte.
      const pendingIds = readLocalWishlist();

      for (const id of pendingIds) {
        try {
          await addToWishlist(id);
        } catch {
          // produit supprimé ou indisponible : on l'ignore
        }
      }

      if (pendingIds.length > 0) {
        writeLocalWishlist([]);
        setLocalIds([]);
      }

      try {
        const products = await getWishlist();
        if (!cancelled) setServerProducts(products);
      } catch {
        if (!cancelled) setServerProducts([]);
      } finally {
        if (!cancelled) setIsReady(true);
      }
    }

    syncWishlist();

    return () => {
      cancelled = true;
    };
  }, [isServerMode, user?.email]);

  useEffect(() => {
    if (!isServerMode) writeLocalWishlist(localIds);
  }, [localIds, isServerMode]);

  const productIds = isServerMode ? serverProducts.map((product) => product.id) : localIds;

  async function toggleWishlist(productId) {
    const normalizedId = String(productId);
    const isFavorite = productIds.includes(normalizedId);

    if (!isServerMode) {
      setLocalIds((currentIds) =>
        isFavorite ? currentIds.filter((id) => id !== normalizedId) : [...currentIds, normalizedId],
      );
      return;
    }

    try {
      if (isFavorite) {
        setServerProducts((current) => current.filter((product) => product.id !== normalizedId));
        await removeFromWishlist(normalizedId);
      } else {
        await addToWishlist(normalizedId);
        setServerProducts(await getWishlist());
      }
    } catch {
      // échec réseau ou produit indisponible : on recharge l'état réel du serveur
      try {
        setServerProducts(await getWishlist());
      } catch {
        // rien de plus à faire
      }
    }
  }

  function isWishlisted(productId) {
    return productIds.includes(String(productId));
  }

  const value = useMemo(
    () => ({
      productIds,
      count: productIds.length,
      isServerMode,
      serverProducts,
      isReady,
      toggleWishlist,
      isWishlisted,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [productIds, isServerMode, serverProducts, isReady],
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
