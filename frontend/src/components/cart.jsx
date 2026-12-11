
import { useNavigate } from "react-router-dom";

function Cart({
  cart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
}) {
  const navigate = useNavigate();

  const totalPrice = cart.reduce(
    (total, product) =>
      total + product.price * product.quantity,
    0
  );

  const handleCheckout = () => {
    navigate("/checkout");
  };

  return (
    <div className="cart-container">
      <h1>My Cart</h1>

      {cart.length === 0 ? (
        <p className="empty-cart">Your cart is empty.</p>
      ) : (
        <>
          <div className="cart-items">
            {cart.map((product, index) => (
              <div className="cart-item" key={product._id || index}>
                <img
                  src={product.image || "/images/nike-air-max.jpg"}
                  alt={product.name}
                  className="cart-image"
                />

                <div className="cart-details">
                  <h2>{product.name}</h2>

                  <p>Price: ₹{product.price}</p>

                  <div className="quantity-controls">
                    <button
                      onClick={() => decreaseQuantity(index)}
                    >
                      -
                    </button>

                    <span>{product.quantity}</span>

                    <button
                      onClick={() => increaseQuantity(index)}
                    >
                      +
                    </button>
                  </div>

                  <p className="cart-product-total">
                    Product Total: ₹
                    {product.price * product.quantity}
                  </p>

                  <button
                    className="remove-button"
                    onClick={() => removeFromCart(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-total">
            <h2>Total: ₹{totalPrice}</h2>

            <button
              className="checkout-button"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
