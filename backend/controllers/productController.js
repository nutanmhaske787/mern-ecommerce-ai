const mongoose = require("mongoose");
const Product = require("../models/Product");

// Validate and prepare product data
const validateProduct = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      error: "Invalid product data.",
    };
  }

  const name =
    typeof body.name === "string" ? body.name.trim() : "";

  const description =
    typeof body.description === "string"
      ? body.description.trim()
      : "";

  const image =
    typeof body.image === "string" ? body.image.trim() : "";

  const category =
    typeof body.category === "string"
      ? body.category.trim()
      : "";

  const price = Number(body.price);
  const stock = Number(body.stock);

  if (name.length < 2) {
    return {
      error: "Product name must contain at least 2 characters.",
    };
  }

  if (
    body.price === "" ||
    body.price === null ||
    body.price === undefined ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return {
      error: "Price must be greater than zero.",
    };
  }

  if (description.length < 5) {
    return {
      error: "Description must contain at least 5 characters.",
    };
  }

  if (!image) {
    return {
      error: "Please enter an image path.",
    };
  }

  if (!category) {
    return {
      error: "Please enter a product category.",
    };
  }

  if (
    body.stock === "" ||
    body.stock === null ||
    body.stock === undefined ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    return {
      error: "Stock must be a whole number and cannot be negative.",
    };
  }

  // Only allow these product fields
  return {
    data: {
      name,
      price,
      description,
      image,
      category,
      stock,
    },
  };
};

// Handle controller errors
const handleError = (res, error, message) => {
  console.error(message, error);

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      message: error.message,
    });
  }

  return res.status(500).json({
    message,
  });
};

// Create product
const createProduct = async (req, res) => {
  try {
    const validation = validateProduct(req.body);

    if (validation.error) {
      return res.status(400).json({
        message: validation.error,
      });
    }

    const product = await Product.create(validation.data);

    return res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    return handleError(res, error, "Error creating product");
  }
};

// Get all products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find();

    return res.status(200).json({
      message: "Products fetched successfully",
      products,
    });
  } catch (error) {
    return handleError(res, error, "Error fetching products");
  }
};

// Get single product by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product fetched successfully",
      product,
    });
  } catch (error) {
    return handleError(res, error, "Error fetching product");
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    const validation = validateProduct(req.body);

    if (validation.error) {
      return res.status(400).json({
        message: validation.error,
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    product.set(validation.data);

    await product.save();

    return res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    return handleError(res, error, "Error updating product");
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product deleted successfully",
      product,
    });
  } catch (error) {
    return handleError(res, error, "Error deleting product");
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};