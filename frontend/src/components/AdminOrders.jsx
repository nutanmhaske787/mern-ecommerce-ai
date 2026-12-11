
import { useEffect, useState } from "react";
import axios from "axios";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState("");

  // Fetch all orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:5000/api/orders/admin",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to fetch orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Update order status
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrder(orderId);

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `http://localhost:5000/api/orders/admin/${orderId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: response.data.order.status,
              }
            : order
        )
      );

      alert("Order status updated successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to update order status."
      );
    } finally {
      setUpdatingOrder("");
    }
  };

  if (loading) {
    return <p>Loading orders...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="admin-orders">
      <h1>Admin Order Management</h1>

      <h2>Total Orders: {orders.length}</h2>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div
            key={order._id}
            className="admin-order-card"
          >
            <h3>Order ID: {order._id}</h3>

            <p>
              <strong>Customer:</strong>{" "}
              {order.user?.name || "Unknown"}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {order.user?.email || "Unknown"}
            </p>

            <h4>Shipping Address</h4>

            <p>
              {order.shippingAddress?.fullName}
            </p>

            <p>
              {order.shippingAddress?.address}
            </p>

            <p>
              {order.shippingAddress?.city} -{" "}
              {order.shippingAddress?.pincode}
            </p>

            <h4>Products</h4>

            {order.products.map((item) => (
              <div key={item._id}>
                <p>
                  <strong>
                    {item.product?.name ||
                      "Product unavailable"}
                  </strong>
                </p>

                <p>
                  Quantity: {item.quantity}
                </p>

                <p>
                  Unit Price: ₹
                  {item.product?.price ?? "Unavailable"}
                </p>
              </div>
            ))}

            <h4>
              Total Amount: ₹{order.totalPrice}
            </h4>

            <p>
              <strong>Order Date:</strong>{" "}
              {order.createdAt
                ? new Date(order.createdAt).toLocaleString()
                : "Unavailable"}
            </p>

            <p>
              <strong>Current Status:</strong>{" "}
              {order.status}
            </p>

            <label>
              <strong>Update Status:</strong>
            </label>

            <select
              value={order.status || "Pending"}
              disabled={updatingOrder === order._id}
              onChange={(e) =>
                handleStatusChange(
                  order._id,
                  e.target.value
                )
              }
            >
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            {updatingOrder === order._id && (
              <p>Updating status...</p>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default AdminOrders;
