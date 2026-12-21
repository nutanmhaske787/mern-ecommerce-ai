
import { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "./ProductCard";
import API_URL from "../api";

function Products({ addToCart }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/products`)
      .then((response) => {
        console.log(response.data);
        setProducts(response.data.products);
      })
      .catch((error) => {
        console.log(error);
      });
  }, []);

  return (
    <div className="products-container">
      <h1>Products</h1>

      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          addToCart={addToCart}
        />
      ))}
    </div>
  );
}

export default Products;