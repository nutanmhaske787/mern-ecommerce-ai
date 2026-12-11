
import { useState } from "react";
import { Routes, Route } from "react-router-dom";

import AdminDashboard from "./components/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

import Home from "./components/Home";
import Products from "./components/Products";
import Cart from "./components/Cart";
import ProductDetails from "./components/ProductDetails";
import Checkout from "./components/Checkout";
import Orders from "./components/Orders";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminOrders from "./components/AdminOrders";
import AIChat from "./components/AIChat";
function App() {
  const [cart, setCart] = useState([]);

  const clearCart = () => {
    setCart([]);
  };

  // Add product to cart
  const addToCart = (product) => {
    const existingProduct = cart.find(
      (item) => item._id === product._id
    );

    if (existingProduct) {
      setCart(
        cart.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          ...product,
          quantity: 1,
        },
      ]);
    }
  };

  // Remove product from cart
  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  // Increase quantity
  const increaseQuantity = (index) => {
    setCart(
      cart.map((item, i) =>
        i === index
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (index) => {
    setCart(
      cart.map((item, i) =>
        i === index && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  return (
    <div>
      <Navbar cart={cart} />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/products"
          element={<Products addToCart={addToCart} />}
        />

        <Route
          path="/products/:id"
          element={<ProductDetails addToCart={addToCart} />}
        />

        <Route
          path="/cart"
          element={
            <Cart
              cart={cart}
              removeFromCart={removeFromCart}
              increaseQuantity={increaseQuantity}
              decreaseQuantity={decreaseQuantity}
            />
          }
        />

        {/* Customer-only protected routes */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute requiredRole="user">
              <Checkout cart={cart} clearCart={clearCart} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute requiredRole="user">
              <Orders />
            </ProtectedRoute>
          }
        />

        {/* Authentication routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin-only route */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
  path="/admin/orders"
  element={
    <ProtectedRoute requiredRole="admin">
      <AdminOrders />
    </ProtectedRoute>
  }
/>
      </Routes>

<AIChat addToCart={addToCart} />    </div>
  );
}

export default App;