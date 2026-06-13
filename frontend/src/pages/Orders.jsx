import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ClipboardList, Calendar, MapPin, CreditCard, ShoppingBag, ArrowRight } from "lucide-react";
import { API_URL } from "../config";

function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user || !user.token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/api/orders`, {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        });

        if (!res.ok) {
          throw new Error("Failed to fetch order history");
        }

        const data = await res.json();
        setOrders(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load orders. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  // Loading indicator
  if (loading) {
    return (
      <div className="container center-loading-view">
        <div className="loader"></div>
        <p>Loading your order history...</p>
      </div>
    );
  }

  // Error block
  if (error) {
    return (
      <div className="container error-view">
        <div className="error-card">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Empty orders block
  if (orders.length === 0) {
    return (
      <div className="container empty-cart-view">
        <div className="empty-cart-card">
          <ClipboardList size={64} className="empty-cart-icon" />
          <h2>No Orders Found</h2>
          <p>You haven't placed any orders yet. Visit our store to select your fresh groceries!</p>
          <Link to="/products" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container orders-page">
      <h1 className="page-title">Order History</h1>
      <p className="page-subtitle">Track and view summaries of your past supermarket purchases.</p>

      <div className="orders-list">
        {orders.map((order) => {
          // Format date beautifully
          const orderDate = new Date(order.created_at).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          });

          // Extract cleaner address fields from standard layout
          // Address format is: Name | Phone: xxx | Address: xxx
          const addressParts = order.shipping_address.split(" | ");
          const customerName = addressParts[0] || "Customer";
          const customerPhone = addressParts[1] ? addressParts[1].replace("Phone: ", "") : "";
          const deliveryAddress = addressParts[2] ? addressParts[2].replace("Address: ", "") : order.shipping_address;

          return (
            <div className="order-history-card" key={order.id}>
              {/* Order Meta Header */}
              <div className="order-card-header">
                <div className="header-meta">
                  <span className="order-id">Order ID: #{order.id}</span>
                  <span className={`status-badge ${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>
                
                <div className="header-date">
                  <Calendar size={14} className="meta-icon" />
                  <span>{orderDate}</span>
                </div>
              </div>

              {/* Order Delivery & Payment Info */}
              <div className="order-details-grid">
                <div className="detail-item">
                  <div className="detail-title">
                    <MapPin size={14} className="meta-icon" />
                    <span>Shipping Address</span>
                  </div>
                  <p className="detail-text"><strong>{customerName}</strong> ({customerPhone})</p>
                  <p className="detail-text address-line">{deliveryAddress}</p>
                </div>

                <div className="detail-item">
                  <div className="detail-title">
                    <CreditCard size={14} className="meta-icon" />
                    <span>Payment Information</span>
                  </div>
                  <p className="detail-text">{order.payment_method}</p>
                </div>
              </div>

              {/* Order Items Table */}
              <div className="order-items-table-wrapper">
                <h4>Items Ordered</h4>
                <div className="order-items-list">
                  {order.items.map((item) => (
                    <div className="order-item-row" key={item.id}>
                      <div className="order-item-info">
                        <img 
                          src={item.product_image} 
                          alt={item.product_name} 
                          className="order-item-img"
                        />
                        <div className="order-item-name-qty">
                          <span className="name">{item.product_name}</span>
                          <span className="qty">Qty: {item.quantity} × ₹{item.price}</span>
                        </div>
                      </div>
                      <span className="item-price-total">
                        ₹{(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Totals Summary */}
              <div className="order-totals-summary">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{parseFloat(order.total_amount).toFixed(2)}</span>
                </div>
                {parseFloat(order.discount_amount) > 0 && (
                  <div className="summary-row discount">
                    <span>Discount Applied</span>
                    <span>- ₹{parseFloat(order.discount_amount).toFixed(2)}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Delivery Charges</span>
                  <span>
                    {parseFloat(order.final_amount) - parseFloat(order.total_amount) + parseFloat(order.discount_amount) === 0 
                      ? "FREE" 
                      : `₹${(parseFloat(order.final_amount) - parseFloat(order.total_amount) + parseFloat(order.discount_amount)).toFixed(2)}`}
                  </span>
                </div>
                <hr />
                <div className="summary-row grand-total">
                  <span>Total Paid</span>
                  <span>₹{parseFloat(order.final_amount).toFixed(2)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Orders;
