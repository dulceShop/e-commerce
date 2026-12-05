import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  addCartItem,
  clearServerCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from "../api/cartApi";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "dulceshop_cart";

function readLocalCart() {
  try {
    return JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function writeLocalCart(items) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // stockage indisponible : le panier ne sera pas conservé
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  // Seul un client connecté a un panier côté serveur ; les autres gardent un panier local.
  const isServerCart = user?.role === "client";
  const [items, setItems] = useState(readLocalCart);

  useEffect(() => {
    let cancelled = false;

    async function syncCart() {
      if (!isServerCart) {
        setItems(readLocalCart());
        return;
      }

      // Les articles ajoutés avant la connexion sont transférés dans le panier du compte.
      const localItems = readLocalCart();

      for (const item of localItems) {
        try {
          await addCartItem(item.product.id, item.quantity);
        } catch {
          // article indisponible ou stock insuffisant : on l'ignore
        }
      }

      if (localItems.length > 0) writeLocalCart([]);

      try {
        const serverItems = await fetchCart();
        if (!cancelled) setItems(serverItems);
      } catch {
        if (!cancelled) setItems([]);
      }
    }

    syncCart();

    return () => {
      cancelled = true;
    };
  }, [isServerCart, user?.email]);

  useEffect(() => {
    if (!isServerCart) writeLocalCart(items);
  }, [items, isServerCart]);

  async function addItem(product, options = {}) {
    const quantity = options.quantity || 1;

    if (isServerCart) {
      setItems(await addCartItem(product.id, quantity));
      return;
    }

    const selectedSize = options.size || product.sizes?.[0] || "Unique";
    const selectedColor = options.color || product.colors?.[0]?.name || "Standard";
    const key = `${product.id}-${selectedSize}-${selectedColor}`;

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.key === key);

      if (existingItem) {
        return currentItems.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item,
        );
      }

      return [
        ...currentItems,
        { key, product, quantity, size: selectedSize, color: selectedColor },
      ];
    });
  }

  async function updateQuantity(key, quantity) {
    const nextQuantity = Number(quantity);

    if (isServerCart) {
      setItems(await updateCartItem(key, nextQuantity));
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.max(1, Math.min(nextQuantity, item.product.stock)) }
          : item,
      ),
    );
  }

  async function removeItem(key) {
    if (isServerCart) {
      setItems(await removeCartItem(key));
      return;
    }

    setItems((currentItems) => currentItems.filter((item) => item.key !== key));
  }

  async function clearCart() {
    if (isServerCart) {
      await clearServerCart();
    }

    setItems([]);
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, itemCount, subtotal, isServerCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart doit être utilisé dans CartProvider.");
  }

  return context;
}
