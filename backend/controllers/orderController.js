
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");

// Validate shipping address
const validateShippingAddress = (shippingAddress) => {
  if (!shippingAddress || typeof shippingAddress !== "object") {
    throw new Error("Please enter a complete address.");
  }

  const { fullName, address, city, pincode } = shippingAddress;

  // Validate full name
  if (
    typeof fullName !== "string" ||
    !/^[a-zA-Z\s.'-]{2,50}$/.test(fullName.trim())
  ) {
    throw new Error("Please enter a valid full name.");
  }

  // Validate street address
  if (
    typeof address !== "string" ||
    !/^[a-zA-Z0-9\s,./#-]{5,150}$/.test(address.trim())
  ) {
    throw new Error("Please enter a valid street address.");
  }

  // Validate city
  if (
    typeof city !== "string" ||
    !/^[a-zA-Z\s.-]{2,50}$/.test(city.trim())
  ) {
    throw new Error("Please enter a valid city.");
  }

  // Validate Indian pincode
  if (
    typeof pincode !== "string" ||
    !/^[1-9][0-9]{5}$/.test(pincode.trim())
  ) {
    throw new Error("Please enter a valid 6-digit Indian pincode.");
  }
};

// Create an order safely using MongoDB transaction
const createOrder = async (req, res) => {
  let session;

  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        message: "Please log in to place an order.",
      });
    }

    const { products, shippingAddress } = req.body;

    // Validate products
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        message: "Please add products to your order.",
      });
    }

    // Validate shipping address
    validateShippingAddress(shippingAddress);

    // Validate and combine duplicate products
    const productMap = new Map();

    for (const item of products) {
      if (
        !item ||
        typeof item.product !== "string" ||
        !mongoose.isValidObjectId(item.product) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: "Invalid product ID or quantity.",
        });
      }

      const productId = new mongoose.Types.ObjectId(
        item.product
      ).toString();

      const previousQuantity = productMap.get(productId) || 0;
      const totalQuantity = previousQuantity + item.quantity;

      if (!Number.isSafeInteger(totalQuantity)) {
        return res.status(400).json({
          message: "Invalid product quantity.",
        });
      }

      productMap.set(productId, totalQuantity);
    }

    const verifiedItems = Array.from(
      productMap,
      ([product, quantity]) => ({
        product,
        quantity,
      })
    );

    session = await mongoose.startSession();

    let createdOrder;

    await session.withTransaction(async () => {
      let totalPrice = 0;
      const verifiedProducts = [];

      for (const item of verifiedItems) {
        const product = await Product.findById(
          item.product
        ).session(session);

        if (!product) {
          const error = new Error("Product not found.");
          error.statusCode = 404;
          throw error;
        }

        // Check available stock
        if (product.stock < item.quantity) {
          const error = new Error(
            `Insufficient stock for ${product.name}.`
          );
          error.statusCode = 400;
          throw error;
        }

        // Reduce stock atomically
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: product._id,
            stock: { $gte: item.quantity },
          },
          {
            $inc: { stock: -item.quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!updatedProduct) {
          const error = new Error(
            `Insufficient stock for ${product.name}. Please try again.`
          );
          error.statusCode = 400;
          throw error;
        }

        // Calculate total using database price
        totalPrice += updatedProduct.price * item.quantity;

        verifiedProducts.push({
          product: updatedProduct._id,
          quantity: item.quantity,
        });
      }

      // Create order inside transaction
      const orders = await Order.create(
        [
          {
            user: userId,
            products: verifiedProducts,
            totalPrice,
            shippingAddress: {
              fullName: shippingAddress.fullName.trim(),
              address: shippingAddress.address.trim(),
              city: shippingAddress.city.trim(),
              pincode: shippingAddress.pincode.trim(),
            },
          },
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      message: "Order created successfully",
      order: createdOrder,
    });

  } catch (error) {
    console.error("Create order error:", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Error creating order.",
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Fetch orders for the logged-in customer
const getAllOrders = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        message: "Please log in to view your orders.",
      });
    }

    const orders = await Order.find({
      user: userId,
    })
      .populate("products.product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Orders fetched successfully",
      orders,
    });

  } catch (error) {
    console.error("Fetch orders error:", error);

    return res.status(500).json({
      message: "Error fetching orders.",
    });
  }
};
// Admin: Fetch all customer orders
const getAllOrdersAdmin = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "All orders fetched successfully",
      orders,
    });

  } catch (error) {
    console.error("Admin fetch orders error:", error);

    return res.status(500).json({
      message: "Error fetching all orders.",
    });
  }
};
// Admin: Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate order ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid order ID.",
      });
    }

    // Allowed statuses
    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    // Validate status
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status.",
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedOrder) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      message: "Order status updated successfully.",
      order: updatedOrder,
    });

  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      message: "Error updating order status.",
    });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
    getAllOrdersAdmin,
      updateOrderStatus,


};
