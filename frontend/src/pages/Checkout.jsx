import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { ChevronLeft, CreditCard, Truck, CheckCircle2, ShieldCheck, FileText } from "lucide-react";

function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, placeOrder } = useCart();

  // Read checkout figures from cart state
  const pricing = location.state || {
    subtotal: 0,
    discountAmount: 0,
    deliveryCharge: 0,
    grandTotal: 0,
    promoCode: ""
  };

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod"); // cod or card
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  // Control states
  const [loading, setLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState(null);

  // If the user lands on checkout with an empty cart or no state
  if (pricing.subtotal === 0 || cart.length === 0) {
    if (orderSuccess) {
      // Success screen will handle itself below
    } else {
      return (
        <div className="container empty-cart-view">
          <div className="empty-cart-card">
            <h2>Access Denied</h2>
            <p>Your shopping cart is empty. Please add items to checkout.</p>
            <Link to="/products" className="btn-primary">
              Browse Products
            </Link>
          </div>
        </div>
      );
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCheckoutError("");

    // Basic Validation
    if (!name.trim()) return setCheckoutError("Full Name is required");
    if (!phone.trim() || phone.length < 10) return setCheckoutError("Please enter a valid phone number");
    if (!address.trim()) return setCheckoutError("Shipping Address is required");

    if (paymentMethod === "card") {
      if (cardNumber.length < 16) return setCheckoutError("Please enter a valid 16-digit card number");
      if (!expiry.trim()) return setCheckoutError("Expiry date is required");
      if (cvv.length < 3) return setCheckoutError("Valid CVV is required");
    }

    setLoading(true);

    const fullShippingDetails = `${name.trim()} | Phone: ${phone.trim()} | Address: ${address.trim()}`;
    const formattedPayment = paymentMethod === "cod" 
      ? "Cash on Delivery" 
      : `Credit Card (**** **** **** ${cardNumber.slice(-4)})`;

    const orderData = {
      shippingAddress: fullShippingDetails,
      paymentMethod: formattedPayment,
      discountAmount: pricing.discountAmount,
      totalAmount: pricing.subtotal,
      finalAmount: pricing.grandTotal
    };

    const response = await placeOrder(orderData);
    setLoading(false);

    if (response.success) {
      setCreatedOrderId(response.orderId);
      setOrderSuccess(true);
    } else {
      setCheckoutError(response.error || "Failed to place your order. Please try again.");
    }
  };

  if (orderSuccess) {
    return (
      <div className="container receipt-page-view">
        <div className="receipt-container">
          <div className="receipt-header">
            <CheckCircle2 size={54} className="success-icon animate-bounce" />
            <h2>Order Placed Successfully!</h2>
            <p className="subtitle">Thank you for shopping with FreshCart.</p>
            <p className="order-id-label">Order ID: #{createdOrderId}</p>
          </div>

          <div className="receipt-body">
            <h3>Receipt & Summary</h3>
            <hr />

            {/* Address */}
            <div className="receipt-section">
              <span className="section-label">Shipping Details</span>
              <p>{address}</p>
              <p><strong>Name:</strong> {name} | <strong>Phone:</strong> {phone}</p>
            </div>

            {/* Payment info */}
            <div className="receipt-section">
              <span className="section-label">Payment Method</span>
              <p>{paymentMethod === "cod" ? "Cash on Delivery" : `Credit Card (ending in ${cardNumber.slice(-4)})`}</p>
            </div>

            <hr />

            {/* Items Summary */}
            <div className="receipt-items">
              <span className="section-label">Items Purchased</span>
              {cart.map((item) => (
                <div className="receipt-item-row" key={item.cart_id}>
                  <span>{item.name} (x{item.quantity})</span>
                  <span>₹{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <hr />

            {/* Pricing Breakdowns */}
            <div className="receipt-breakdown">
              <div className="receipt-row">
                <span>Subtotal</span>
                <span>₹{pricing.subtotal.toFixed(2)}</span>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="receipt-row discount">
                  <span>Promo Discount ({pricing.promoCode})</span>
                  <span>- ₹{pricing.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="receipt-row">
                <span>Delivery Charges</span>
                <span>{pricing.deliveryCharge === 0 ? "FREE" : `₹${pricing.deliveryCharge.toFixed(2)}`}</span>
              </div>
              <hr />
              <div className="receipt-row total">
                <span>Amount Paid</span>
                <span>₹{pricing.grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="receipt-footer">
            <Link to="/orders" className="btn-primary flex-center">
              <FileText size={18} />
              <span>Go to Order History</span>
            </Link>
            <Link to="/products" className="continue-shopping">
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <Link to="/cart" className="back-link">
        <ChevronLeft size={16} />
        <span>Return to Cart</span>
      </Link>

      <h1 className="page-title">Checkout</h1>

      {checkoutError && <div className="checkout-alert-error">{checkoutError}</div>}

      <div className="checkout-grid">
        {/* Checkout Form */}
        <div className="checkout-form-column">
          <form onSubmit={handleSubmit} className="checkout-card">
            <h3><Truck size={18} className="title-icon" /> Shipping Details</h3>
            
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group-row">
              <div className="form-group">
                <label>Contact Phone</label>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Delivery Address</label>
              <textarea
                placeholder="Complete address (House No, Street, Landmark, City, State, Zipcode)"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <hr className="divider" />

            <h3><CreditCard size={18} className="title-icon" /> Payment Selection</h3>
            
            <div className="payment-options">
              <label className={`payment-pill ${paymentMethod === "cod" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />
                <div className="pill-content">
                  <strong>Cash on Delivery (COD)</strong>
                  <span>Pay with cash when items arrive.</span>
                </div>
              </label>

              <label className={`payment-pill ${paymentMethod === "card" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                />
                <div className="pill-content">
                  <strong>Credit / Debit Card</strong>
                  <span>Secure mock online card checkout.</span>
                </div>
              </label>
            </div>

            {paymentMethod === "card" && (
              <div className="card-input-fields fade-in">
                <div className="form-group">
                  <label>Card Number</label>
                  <input
                    type="text"
                    maxLength={16}
                    placeholder="16-digit debit/credit card number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ""))}
                    required={paymentMethod === "card"}
                  />
                </div>
                
                <div className="form-group-row">
                  <div className="form-group">
                    <label>Expiry Month/Year</label>
                    <input
                      type="text"
                      maxLength={5}
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, "");
                        if (val.length > 2) val = `${val.slice(0,2)}/${val.slice(2,4)}`;
                        setExpiry(val);
                      }}
                      required={paymentMethod === "card"}
                    />
                  </div>

                  <div className="form-group">
                    <label>CVV / CVC</label>
                    <input
                      type="password"
                      maxLength={3}
                      placeholder="3 digits"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                      required={paymentMethod === "card"}
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary place-order-btn"
              disabled={loading}
            >
              {loading ? "Processing Checkout..." : `Place Order (₹${pricing.grandTotal.toFixed(2)})`}
            </button>
          </form>
        </div>

        {/* Small Cart Summary Sidebar */}
        <div className="checkout-summary-column">
          <div className="summary-card">
            <h3>Cart Summary</h3>
            <div className="checkout-cart-items">
              {cart.map((item) => (
                <div className="checkout-item-summary-row" key={item.cart_id}>
                  <div className="checkout-item-details-brief">
                    <strong>{item.name}</strong>
                    <span>Qty: {item.quantity} | {item.unit || "1 unit"}</span>
                  </div>
                  <span className="checkout-item-sub">
                    ₹{(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <hr className="divider" />

            <div className="checkout-calculations">
              <div className="calc-row">
                <span>Items Subtotal</span>
                <span>₹{pricing.subtotal.toFixed(2)}</span>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="calc-row discount">
                  <span>Coupon Discount</span>
                  <span>- ₹{pricing.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="calc-row">
                <span>Delivery Charge</span>
                <span>{pricing.deliveryCharge === 0 ? "FREE" : `₹${pricing.deliveryCharge.toFixed(2)}`}</span>
              </div>
              <hr className="divider" />
              <div className="calc-row grand-total-checkout">
                <span>Payable Total</span>
                <span>₹{pricing.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="trust-badge">
              <ShieldCheck size={16} className="trust-icon" />
              <span>Secure Transactions. Guaranteed Freshness.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
