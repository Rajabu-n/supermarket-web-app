import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { Plus, Minus, Trash2, Tag, ShoppingBag, ArrowRight } from "lucide-react";

function Cart() {
  const {
    cart,
    removeFromCart,
    increaseQty,
    decreaseQty,
    clearCart
  } = useCart();

  const navigate = useNavigate();
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  /* TOTAL PRICE */
  const subtotal = Array.isArray(cart)
    ? cart.reduce(
        (total, item) => total + (parseFloat(item.price) * item.quantity),
        0
      )
    : 0;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError("");
    setPromoSuccess("");
    
    if (promoCode.trim().toUpperCase() === "FRESH20") {
      setDiscountPercent(20);
      setPromoSuccess("FRESH20 coupon applied! 20% discount has been subtracted.");
    } else if (promoCode.trim().toUpperCase() === "WELCOME10") {
      setDiscountPercent(10);
      setPromoSuccess("WELCOME10 coupon applied! 10% discount has been subtracted.");
    } else {
      setPromoError("Invalid promo code. Try FRESH20 or WELCOME10!");
      setDiscountPercent(0);
    }
  };

  const discountAmount = (subtotal * discountPercent) / 100;
  const deliveryCharge = subtotal > 300 || subtotal === 0 ? 0 : 40;
  const grandTotal = subtotal - discountAmount + deliveryCharge;

  const handleProceedToCheckout = () => {
    navigate("/checkout", {
      state: {
        subtotal,
        discountAmount,
        deliveryCharge,
        grandTotal,
        promoCode: discountPercent > 0 ? (discountPercent === 20 ? "FRESH20" : "WELCOME10") : ""
      }
    });
  };

  /* EMPTY CART */
  if (!Array.isArray(cart) || cart.length === 0) {
    return (
      <div className="container empty-cart-view">
        <div className="empty-cart-card">
          <ShoppingBag size={64} className="empty-cart-icon" />
          <h2>Your Cart is Empty</h2>
          <p>Fill it with fresh fruits, vegetables, dairy, and snacks from our store!</p>
          <Link to="/products" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h1 className="page-title">Shopping Cart</h1>

      <div className="cart-grid">
        {/* Cart Items List */}
        <div className="cart-items-column">
          <div className="cart-items-header">
            <h3>Cart Items ({cart.length})</h3>
            <button className="text-clear-btn" onClick={clearCart}>
              Clear Cart
            </button>
          </div>

          <div className="cart-list">
            {cart.map((item) => (
              <div className="cart-item-card" key={item.cart_id}>
                {/* Product Image */}
                <div className="cart-item-image-box">
                  <img src={item.image} alt={item.name} />
                </div>

                {/* Product Information */}
                <div className="cart-item-details">
                  <div className="cart-item-meta">
                    <h4>{item.name}</h4>
                    <p className="cart-item-price-label">Price: ₹{item.price}</p>
                  </div>

                  {/* Quantity Control */}
                  <div className="cart-qty-row">
                    <div className="qty-picker">
                      <button
                        className="qty-btn"
                        onClick={() => decreaseQty(item.cart_id)}
                        title="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="qty-number">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => increaseQty(item.cart_id)}
                        title="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="cart-item-totals">
                      <p className="item-subtotal">₹{(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  className="item-remove-btn"
                  onClick={() => removeFromCart(item.cart_id)}
                  title="Remove item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="cart-summary-column">
          <div className="summary-card">
            <h3>Order Summary</h3>
            
            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} className="promo-form">
              <div className="promo-input-group">
                <Tag size={16} className="promo-icon" />
                <input
                  type="text"
                  placeholder="Enter Promo Code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                />
                <button type="submit" className="promo-apply-btn">
                  Apply
                </button>
              </div>
              {promoError && <p className="promo-msg error">{promoError}</p>}
              {promoSuccess && <p className="promo-msg success">{promoSuccess}</p>}
            </form>

            {/* Calculations Breakdown */}
            <div className="summary-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              
              {discountAmount > 0 && (
                <div className="total-row discount">
                  <span>Discount ({discountPercent}%)</span>
                  <span>- ₹{discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="total-row">
                <span>Delivery Charges</span>
                <span>
                  {deliveryCharge === 0 ? (
                    <span className="free-badge">FREE</span>
                  ) : (
                    `₹${deliveryCharge.toFixed(2)}`
                  )}
                </span>
              </div>
              
              {deliveryCharge > 0 && (
                <p className="delivery-tip">
                  Add <strong>₹{(300 - subtotal).toFixed(2)}</strong> more to get FREE delivery!
                </p>
              )}

              <hr className="divider" />

              <div className="total-row grand-total">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button className="btn-primary checkout-btn" onClick={handleProceedToCheckout}>
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>

            <Link to="/products" className="continue-shopping-link">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;