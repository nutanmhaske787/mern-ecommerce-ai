
import { useEffect, useState } from "react";
import axios from "axios";

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("default");

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");

  const [editingProductId, setEditingProductId] = useState(null);
  const [saving, setSaving] = useState(false);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:5000/api/products",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setProducts(response.data.products || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load products."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Search and sort products
  const filteredProducts = products
    .filter((product) => {
      const search = searchTerm.toLowerCase();

      return (
        (product.name || "").toLowerCase().includes(search) ||
        (product.category || "").toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      switch (sortOption) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name-az":
          return (a.name || "").localeCompare(b.name || "");
        case "name-za":
          return (b.name || "").localeCompare(a.name || "");
        default:
          return 0;
      }
    });

  // Validate product form
  const validateProduct = () => {
    if (name.trim().length < 2) {
      return "Product name must contain at least 2 characters.";
    }

    if (price === "" || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      return "Price must be greater than zero.";
    }

    if (description.trim().length < 5) {
      return "Description must contain at least 5 characters.";
    }

    if (!image.trim()) {
      return "Please enter an image path.";
    }

    if (!category.trim()) {
      return "Please enter a product category.";
    }

    if (
      stock === "" ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return "Stock must be a whole number and cannot be negative.";
    }

    return "";
  };

  // Reset form
  const resetForm = () => {
    setName("");
    setPrice("");
    setDescription("");
    setImage("");
    setCategory("");
    setStock("");
    setEditingProductId(null);
    setFormError("");
  };

  // Add product
  const handleAddProduct = async (e) => {
    e.preventDefault();

    const validationError = validateProduct();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/products",
        {
          name: name.trim(),
          price: Number(price),
          description: description.trim(),
          image: image.trim(),
          category: category.trim(),
          stock: Number(stock),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts((prevProducts) => [
        ...prevProducts,
        response.data.product,
      ]);

      resetForm();
      alert("Product added successfully!");
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to add product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Select product for editing
  const handleEditClick = (product) => {
    setEditingProductId(product._id);
    setName(product.name);
    setPrice(product.price);
    setDescription(product.description || "");
    setImage(product.image || "");
    setCategory(product.category || "");
    setStock(product.stock);
    setFormError("");
  };

  // Update product
  const handleUpdateProduct = async (e) => {
    e.preventDefault();

    const validationError = validateProduct();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `http://localhost:5000/api/products/${editingProductId}`,
        {
          name: name.trim(),
          price: Number(price),
          description: description.trim(),
          image: image.trim(),
          category: category.trim(),
          stock: Number(stock),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts((prevProducts) =>
        prevProducts.map((product) =>
          product._id === editingProductId
            ? response.data.product
            : product
        )
      );

      resetForm();
      alert("Product updated successfully!");
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `http://localhost:5000/api/products/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product._id !== productId)
      );

      alert("Product deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to delete product."
      );
    }
  };

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      <p>Manage your store products here.</p>

      <h2>
        {editingProductId ? "Update Product" : "Add New Product"}
      </h2>

      <form
        onSubmit={
          editingProductId
            ? handleUpdateProduct
            : handleAddProduct
        }
      >
        <input
          type="text"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          min="0.01"
          step="0.01"
          required
        />

        <textarea
          placeholder="Product Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Image Path"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          min="0"
          step="1"
          required
        />

        {formError && (
          <p className="auth-error">{formError}</p>
        )}

        <button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : editingProductId
            ? "Update Product"
            : "Add Product"}
        </button>

        {editingProductId && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      {loading && <p>Loading products...</p>}
      {error && <p className="auth-error">{error}</p>}

      {!loading && !error && (
        <div>
          <h2>Products ({filteredProducts.length})</h2>

          <input
            type="text"
            placeholder="Search products by name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="admin-search-input"
          />

          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="admin-sort-select"
          >
            <option value="default">Default Sorting</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name-az">Name: A to Z</option>
            <option value="name-za">Name: Z to A</option>
          </select>

          {filteredProducts.length === 0 ? (
            <p>No matching products found.</p>
          ) : (
            <div className="admin-products-grid">
              {filteredProducts.map((product) => (
                <div
                  className="admin-product-card"
                  key={product._id}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="admin-product-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />

                  <h3>{product.name}</h3>
                  <p>Price: ₹{product.price}</p>
                  <p>Stock: {product.stock}</p>
                  <p>Category: {product.category}</p>

                  <button onClick={() => handleEditClick(product)}>
                    Edit
                  </button>

                  <button
                    onClick={() => handleDeleteProduct(product._id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
