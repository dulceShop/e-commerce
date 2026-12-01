import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "dulceshop_cart";

function readInitialCart() {
  try {
    return JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart);

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(product, options = {}) {
    const selectedSize = options.size || product.sizes?.[0] || "Unique";
    const selectedColor = options.color || product.colors?.[0]?.name || "Standard";
    const key = `${product.id}-${selectedSize}-${selectedColor}`;

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.key === key);

      if (existingItem) {
        return currentItems.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(item.quantity + (options.quantity || 1), product.stock) }
            : item,
        );
      }

      return [
        ...currentItems,
        {
          key,
          product,
          quantity: options.quantity || 1,
          size: selectedSize,
          color: selectedColor,
        },
      ];
    });
  }

  function updateQuantity(key, quantity) {
    setItems((currentItems) =>
      currentItems
        .map((item) => ({
          ...item,
          quantity: Math.max(1, Math.min(Number(quantity), item.product.stock)),
        }))
        .filter((item) => item.key !== key || quantity > 0),
    );
  }

  function removeItem(key) {
    setItems((currentItems) => currentItems.filter((item) => item.key !== key));
  }

  function clearCart() {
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
    [items, itemCount, subtotal],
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