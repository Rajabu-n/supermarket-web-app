import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { API_URL } from "../config";

const categories = ["All", "Vegetables", "Fruits", "Dairy", "Snacks"];

function Products() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Read search parameters initially
  const initialCategory = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState("default");

  // Sync category and search with query parameters if they change externally
  useEffect(() => {
    const cat = searchParams.get("category");
    const search = searchParams.get("search");
    if (cat) setSelectedCategory(cat);
    if (search !== null) setSearchQuery(search);
  }, [searchParams]);

  /* FETCH PRODUCTS FROM BACKEND */
  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error(err));
  }, []);

  // Update URL search parameters when state changes
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    const newParams = new URLSearchParams(searchParams);
    if (category === "All") {
      newParams.delete("category");
    } else {
      newParams.set("category", category);
    }
    setSearchParams(newParams);
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    const newParams = new URLSearchParams(searchParams);
    if (!val) {
      newParams.delete("search");
    } else {
      newParams.set("search", val);
    }
    setSearchParams(newParams);
  };

  const clearSearch = () => {
    handleSearchChange("");
  };

  /* FILTER & SORT PRODUCTS */
  const filteredProducts = products
    .filter((product) => {
      const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return parseFloat(a.price) - parseFloat(b.price);
      if (sortBy === "price-desc") return parseFloat(b.price) - parseFloat(a.price);
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      return a.id - b.id; // default ID sorting
    });

  return (
    <div className="container products-page">
      
      {/* Search and Filters Controls */}
      <div className="filter-panel">
        <div className="search-bar-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Search groceries..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={clearSearch}>
              <X size={16} />
            </button>
          )}
        </div>

        <div className="sort-wrapper">
          <SlidersHorizontal size={16} className="sort-icon" />
          <select
            className="sort-dropdown"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Default Sort</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A-Z</option>
          </select>
        </div>
      </div>

      {/* Category Pills Navigation */}
      <div className="category-pills">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`category-pill ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => handleCategorySelect(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="results-meta">
        <p>Showing {filteredProducts.length} products</p>
      </div>

      {/* PRODUCTS GRID */}
      <div className="featured-grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="featured-card">
            
            {/* Product Badges */}
            {product.stock <= 5 && product.stock > 0 && (
              <span className="stock-badge warning">Only {product.stock} Left</span>
            )}
            {product.stock === 0 && (
              <span className="stock-badge out">Out of Stock</span>
            )}

            {/* PRODUCT IMAGE */}
            <div className="image-box">
              <img
                src={product.image}
                alt={product.name}
              />
            </div>

            {/* PRODUCT DETAILS */}
            <div className="card-info">
              <span className="card-category">{product.category}</span>
              <h3>{product.name}</h3>
              <div className="card-meta">
                <span className="unit">{product.unit || "1 unit"}</span>
                <span className="price">₹{product.price}</span>
              </div>
            </div>

            {/* ADD TO CART BUTTON */}
            {product.stock > 0 ? (
              <button
                className="add-btn"
                onClick={() => addToCart(product)}
                title="Add to Cart"
              >
                +
              </button>
            ) : (
              <button className="add-btn disabled" disabled title="Out of Stock">
                +
              </button>
            )}

          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="no-products">
          <h3>No products found matching your search.</h3>
          <p>Try checking your spelling or selecting a different category!</p>
        </div>
      )}

    </div>
  );
}

export default Products;