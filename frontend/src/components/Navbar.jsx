import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar({ cart = [] }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const navigate = useNavigate();

  useEffect(() => {
    const updateUser = () => {
      try {
        setUser(JSON.parse(localStorage.getItem("user")) || null);
      } catch {
        setUser(null);
      }
    };

    window.addEventListener("authChange", updateUser);

    return () => {
      window.removeEventListener("authChange", updateUser);
    };
  }, []);

  const cartCount = cart.reduce(
    (total, product) => total + (product.quantity || 0),
    0
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    window.dispatchEvent(new Event("authChange"));

    navigate("/login");
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        My E-Commerce Store
      </Link>

      <nav className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>

        {!user ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <>
            <span className="navbar-user">Hi, {user.name}</span>

            {user.role === "admin" && (
              <Link to="/admin">Admin Dashboard</Link>
            )}

            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}

        {user && user.role === "user" && (
          <Link to="/orders">My Orders</Link>
        )}

        <Link to="/cart" className="cart-link">
          Cart ({cartCount})
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;