import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { Search, ArrowRight, ChevronRight } from "lucide-react";
import { API_URL } from "../config";

function Home() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error(err));
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleCategoryClick = (category) => {
    navigate(`/products?category=${encodeURIComponent(category)}`);
  };

  const categories = [
    { name: "Vegetables", icon: "🥦", color: "#e8f5e9" },
    { name: "Fruits", icon: "🍎", color: "#ffebee" },
    { name: "Dairy", icon: "🥛", color: "#e3f2fd" },
    { name: "Snacks", icon: "🍪", color: "#fff3e0" }
  ];

  return (
    <div className="home-container">
      {/* 🚀 Hero Banner Section */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">Fresh & Organic Everyday</span>
          <h1>Freshness Delivered to Your Doorstep</h1>
          <p>Get organic fruits, farm-fresh vegetables, dairy essentials, and delicious snacks delivered right to you.</p>
          
          <form onSubmit={handleSearchSubmit} className="hero-search-form">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Search fresh groceries (e.g., Apple, Tomato, Paneer)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="search-btn">
              Search
            </button>
          </form>

          <div className="hero-ctas">
            <Link to="/products" className="btn-primary">
              <span>Shop All Products</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        <div className="hero-image-container">
          <img 
            src="/banner.jpg"
            alt="Fresh Groceries Banner"
            className="hero-banner-image"
          />
        </div>
      </section>

      {/* 🥦 Shop By Category */}
      <section className="home-categories-section">
        <div className="section-header">
          <h2>Shop by Category</h2>
          <p>Fresh, handpicked selections for your daily needs.</p>
        </div>
        <div className="category-grid">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="category-card"
              style={{ "--card-bg": cat.color }}
              onClick={() => handleCategoryClick(cat.name)}
            >
              <span className="category-emoji">{cat.icon}</span>
              <h3>{cat.name}</h3>
              <span className="explore-link">
                <span>Explore</span>
                <ChevronRight size={16} />
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 🌟 Featured Products Section */}
      <section className="featured-section">
        <div className="section-header-split">
          <div>
            <h2>Weekly Featured Products</h2>
            <p>Our top recommended farm-fresh picks this week.</p>
          </div>
          <Link to="/products" className="view-all-link">
            <span>View All Products</span>
            <ChevronRight size={18} />
          </Link>
        </div>

        <div className="featured-grid">
          {products.slice(0, 8).map(product => (
            <div key={product.id} className="featured-card">
              {product.stock <= 5 && product.stock > 0 && (
                <span className="stock-badge warning">Only {product.stock} Left</span>
              )}
              {product.stock === 0 && (
                <span className="stock-badge out">Out of Stock</span>
              )}

              <div className="image-box" onClick={() => navigate("/products")}>
                <img src={product.image} alt={product.name} />
              </div>

              <div className="card-info">
                <span className="card-category">{product.category}</span>
                <h3>{product.name}</h3>
                <div className="card-meta">
                  <span className="unit">{product.unit || "1 unit"}</span>
                  <span className="price">₹{product.price}</span>
                </div>
              </div>

              {product.stock > 0 ? (
                <button
                  className="add-btn"
                  onClick={() => addToCart(product)}
                  title="Add to Cart"
                >
                  +
                </button>
              ) : (
                <button className="add-btn disabled" disabled>
                  +
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;