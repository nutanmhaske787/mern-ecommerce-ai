
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import API_URL from "../api";
import "../App.css";

function ProductDetails({ addToCart }) {
  const { id } = useParams();

  const [product, setProduct] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/products/${id}`)
      .then((response) => {
        setProduct(response.data.product);
      })
      .catch((error) => {
        console.log(error);
      });
  }, [id]);

  if (!product) {
    return <h2 className="product-loading">Loading product...</h2>;
  }

  return (
    <div className="product-details-container">
      <div className="product-details-card">
        <div className="product-details-image">
          <img
            src={
              product.image?.startsWith("http")
                ? product.image
                : `${API_URL}${product.image || "/images/nike-air-max.jpg"}`
            }
            alt={product.name}
          />
        </div>

        <div className="product-details-info">
          <h1>{product.name}</h1>

          <h2 className="product-details-price">
            ₹{product.price}
          </h2>

          <p className="product-details-description">
            {product.description}
          </p>

          <p><strong>Category:</strong> {product.category}</p>

          <p>
            <strong>Stock:</strong>{" "}
            {product.stock > 0
              ? `${product.stock} available`
              : "Out of Stock"}
          </p>

          <button
            className="product-details-button"
            onClick={() => addToCart(product)}
            disabled={product.stock <= 0}
          >
            {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
