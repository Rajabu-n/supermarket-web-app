import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { ShoppingCart, LogOut, ClipboardList, Store } from "lucide-react";

function Navbar() {
  const { user, logout } = useAuth();
  const { cartItemsCount } = useCart();

  return (
    <header className="site-header">
      <div className="navbar-container">
        <Link to="/" className="brand">
          <Store className="brand-icon" size={24} />
          <span>FreshCart</span>
        </Link>

        <nav className="site-nav">
          <Link to="/products" className="nav-link">Products</Link>
          
          <Link to="/cart" className="nav-link cart-link">
            <ShoppingCart size={20} />
            <span>Cart</span>
            {cartItemsCount > 0 && (
              <span className="cart-badge">{cartItemsCount}</span>
            )}
          </Link>

          {user ? (
            <>
              <Link to="/orders" className="nav-link">
                <ClipboardList size={20} />
                <span>Orders</span>
              </Link>
              <button className="logout-btn" onClick={logout}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="nav-link login-btn">Login</Link>
              <Link to="/signup" className="nav-link signup-btn">Signup</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
