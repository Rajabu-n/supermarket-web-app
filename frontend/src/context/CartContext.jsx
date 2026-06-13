import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { API_URL } from "../config";

const CartContext = createContext();

export function CartProvider({ children }) {

  const { user } = useAuth();

  const [cart, setCart] = useState([]);

  /* ================= LOAD CART ================= */

  const fetchCart = async () => {

    if (!user || !user.token) {
      setCart([]);
      return;
    }

    try {

      const res = await fetch(
        `${API_URL}/api/cart`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      const data = await res.json();

      console.log("FETCHED CART:", data);

      setCart(data);

    } catch (err) {
      console.error("Cart fetch error:", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  /* ================= ADD TO CART ================= */

  const addToCart = async (product) => {

    if (!user || !user.token) {
      alert("Please login first");
      return;
    }

    try {

      const res = await fetch(
        `${API_URL}/api/cart/add`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },

          body: JSON.stringify({
            productId: product.id,
          }),
        }
      );

      const data = await res.json();

      console.log("ADD RESPONSE:", data);

      /* RELOAD CART AFTER INSERT */
      fetchCart();

    } catch (err) {
      console.error("Add to cart error:", err);
    }
  };

  /* ================= REMOVE ================= */

  const removeFromCart = async (cartId) => {

  try {

    await fetch(
      `${API_URL}/api/cart/${cartId}`,
      {
        method: "DELETE",

        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    // Refresh cart after delete
    fetchCart();

  } catch (err) {

    console.error("Remove error:", err);
  }
};
/* ================= INCREASE ================= */

const increaseQty = async (cartId) => {

  try {

    await fetch(
      `${API_URL}/api/cart/increase/${cartId}`,
      {
        method: "PUT",

        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    fetchCart();

  } catch (err) {

    console.error("Increase error:", err);
  }
};


/* ================= DECREASE ================= */

const decreaseQty = async (cartId) => {

  try {

    await fetch(
      `${API_URL}/api/cart/decrease/${cartId}`,
      {
        method: "PUT",

        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    fetchCart();

  } catch (err) {

    console.error("Decrease error:", err);
  }
};
  /* ================= CLEAR ================= */

  const clearCart = async () => {

  try {

    await fetch(
      `${API_URL}/api/cart/clear/all`,
      {
        method: "DELETE",

        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    setCart([]);

  } catch (err) {

    console.error("Clear cart error:", err);
  }
};
  const placeOrder = async (orderData) => {
    if (!user || !user.token) {
      alert("Please login first");
      return { success: false, error: "Not logged in" };
    }

    try {
      const res = await fetch(
        `${API_URL}/api/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify(orderData),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setCart([]); // Clear cart locally on success
        return { success: true, orderId: data.orderId };
      } else {
        return { success: false, error: data.error || "Order checkout failed" };
      }
    } catch (err) {
      console.error("Place order error:", err);
      return { success: false, error: "Server connection error" };
    }
  };

  const cartItemsCount = Array.isArray(cart)
    ? cart.reduce((total, item) => total + item.quantity, 0)
    : 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItemsCount,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
        placeOrder
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}