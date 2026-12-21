
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../api";

function Checkout({ cart, clearCart }) {
  const navigate = useNavigate();

  const orderSubmitted = useRef(false);

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    address: "",
    city: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const totalPrice = cart.reduce(
    (total, product) =>
      total + product.price * product.quantity,
    0
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setShippingAddress((previousAddress) => ({
      ...previousAddress,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handlePlaceOrder = async () => {
    if (orderSubmitted.current) {
      return;
    }

    setError("");
    setSuccess("");

    if (cart.length === 0) {
      setError("Your cart is empty!");
      return;
    }

    const { fullName, address, city, pincode } =
      shippingAddress;

    if (
      !fullName.trim() ||
      !address.trim() ||
      !city.trim() ||
      !pincode.trim()
    ) {
      setError("Please fill in all shipping details.");
      return;
    }

    if (fullName.trim().length < 2) {
      setError("Please enter a valid full name.");
      return;
    }

    if (address.trim().length < 5) {
      setError("Please enter a complete address.");
      return;
    }

    if (city.trim().length < 2) {
      setError("Please enter a valid city.");
      return;
    }

    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit Indian pincode.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in before placing an order.");
      return;
    }

    try {
      orderSubmitted.current = true;
      setLoading(true);

      const orderData = {
        products: cart.map((product) => ({
          product: product._id,
          quantity: product.quantity,
        })),
        totalPrice,
        shippingAddress: {
          fullName: fullName.trim(),
          address: address.trim(),
          city: city.trim(),
          pincode: pincode.trim(),
        },
      };

      const response = await axios.post(
        `${API_URL}/api/orders`,
        orderData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("CREATED ORDER:", response.data.order);

      setSuccess("Order placed successfully!");

      clearCart();

      setShippingAddress({
        fullName: "",
        address: "",
        city: "",
        pincode: "",
      });

      navigate("/orders");

    } catch (error) {
      console.error(
        "ORDER ERROR:",
        error.response?.data || error.message
      );

      orderSubmitted.current = false;

      setError(
        error.response?.data?.message ||
          "Failed to place order. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <div className="checkout-section">
        <h2>Order Summary</h2>

        {cart.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          cart.map((product) => (
            <div
              className="checkout-product"
              key={product._id}
            >
              <div>
                <h3>{product.name}</h3>
                <p>
                  ₹{product.price} × {product.quantity}
                </p>
              </div>

              <p>
                ₹{product.price * product.quantity}
              </p>
            </div>
          ))
        )}

        <h2>Total: ₹{totalPrice}</h2>
      </div>

      <div className="checkout-section">
        <h2>Shipping Details</h2>

        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          value={shippingAddress.fullName}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="address"
          placeholder="Full Address"
          value={shippingAddress.address}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          value={shippingAddress.city}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="pincode"
          placeholder="6-digit Pincode"
          value={shippingAddress.pincode}
          onChange={(e) => {
            const value = e.target.value
              .replace(/\D/g, "")
              .slice(0, 6);

            setShippingAddress((previousAddress) => ({
              ...previousAddress,
              pincode: value,
            }));

            setError("");
          }}
          inputMode="numeric"
          maxLength={6}
          required
        />

        {error && <p className="auth-error">{error}</p>}
        {success && (
          <p className="checkout-success">{success}</p>
        )}
      </div>

      <button
        className="place-order-button"
        onClick={handlePlaceOrder}
        disabled={loading || cart.length === 0}
      >
        {loading ? "Placing Order..." : "Place Order"}
      </button>
    </div>
  );
}

export default Checkout;
