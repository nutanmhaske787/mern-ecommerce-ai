
import "../App.css";
import { Link } from "react-router-dom";

function ProductCard({ product, addToCart }) {
  return (
    <div className="product-card">
      <img
        src={product.image || "/images/nike-air-max.jpg"}
        alt={product.name}
        className="product-image"
      />

      <h2>{product.name}</h2>

      <p className="product-price">₹{product.price}</p>

      <p>{product.description}</p>

      <p>Category: {product.category}</p>

      <p>Stock: {product.stock}</p>

      <div className="product-actions">
        <button
          onClick={() => addToCart(product)}
          disabled={product.stock <= 0}
        >
          {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
        </button>

        <Link
          to={`/products/${product._id}`}
          className="view-details"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}

export default ProductCard;
