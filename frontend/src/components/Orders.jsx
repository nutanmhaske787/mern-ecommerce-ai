
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import API_URL from "../api";
import "../App.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          `${API_URL}/api/orders`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(response.data.orders);
      } catch (error) {
        console.error(
          "Error fetching orders:",
          error.response?.data || error.message
        );

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        setError("Failed to load orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  if (loading) {
    return <h2 className="orders-message">Loading orders...</h2>;
  }

  if (error) {
    return <p className="orders-message">{error}</p>;
  }

  return (
    <div className="orders-container">
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <p className="orders-message">No orders found.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              <h3>Order ID: {order._id}</h3>

              <p><strong>Status:</strong> {order.status}</p>

              <p className="order-total">
                <strong>Total:</strong> ₹{order.totalPrice}
              </p>

              <div className="order-products">
                <h4>Products</h4>

                {order.products.map((item) => (
                  <p key={item._id}>
                    {item.product?.name || "Product unavailable"}
                    {" × "}
                    {item.quantity}
                  </p>
                ))}
              </div>

              <div className="order-shipping">
                <strong>Shipping to:</strong>
                <p>
                  {order.shippingAddress.fullName},{" "}
                  {order.shippingAddress.address},{" "}
                  {order.shippingAddress.city},{" "}
                  {order.shippingAddress.pincode}
                </p>
              </div>

              <p>
                <strong>Order Date:</strong>{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
