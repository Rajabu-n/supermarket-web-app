function ProductCard({ product, addToCart }) {
  return (
    <div className="card product">
      <img src={product.image || "https://via.placeholder.com/300x160?text=Product"} alt={product.name} />
      <h3>{product.name}</h3>
      <p>₹{product.price}</p>
      {product.stock > 0 ? (
        <button className="btn" onClick={() => addToCart(product)}>
          Add to Cart
        </button>
      ) : (
        <p style={{ color: "red" }}>Out of Stock</p>
      )}
    </div>
  );
}

export default ProductCard;
