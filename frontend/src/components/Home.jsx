
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-container">
      <section className="home-hero">
        <h1>Welcome to My E-Commerce Store</h1>

        <p>Find the best products at great prices.</p>

        <Link to="/products" className="shop-now-button">
          Shop Now
        </Link>
      </section>
    </div>
  );
}

export default Home;
