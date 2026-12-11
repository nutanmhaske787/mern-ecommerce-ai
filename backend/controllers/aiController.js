
const getGeminiAI = require("../config/gemini");
const Product = require("../models/Product");

const chatWithAI = async (req, res) => {
  try {
    // Get the customer's question
    const { message } = req.body;

    // Check whether the question is empty
    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Please enter a question.",
      });
    }

    // Fetch products from MongoDB
    const products = await Product.find();

    // Prepare product information for Gemini
    const productContext = products.map((product) => {
      return `
        Product Name: ${product.name}
        Price: ₹${product.price}
        Description: ${product.description}
        Category: ${product.category}
        Available Stock: ${product.stock}
      `;
    }).join("\n");

    // Connect to Gemini
    const ai = await getGeminiAI();

    // Send customer question and product information to Gemini
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
        You are an AI shopping assistant for an e-commerce website.

        Answer customer questions using the product information provided below.

        Product Information:
        ${productContext}

        Customer Question:
        ${message}

        Important:
        - Recommend only products from the provided product information.
        - Never invent product names, prices, or stock quantities.
        - If a product is unavailable, tell the customer.
        - Give simple and helpful answers.
      `,
    });

    // Send Gemini's answer to the frontend
   // Find products mentioned in the AI response
const recommendedProducts = products
  .filter((product) =>
    response.text.toLowerCase().includes(product.name.toLowerCase())
  )
  .map((product) => ({
    _id: product._id,
    name: product.name,
    price: product.price,
    description: product.description,
    image: product.image,
    stock: product.stock,
  }));

// Send AI reply and recommended products
res.status(200).json({
  reply: response.text,
  products: recommendedProducts,
});

  } catch (error) {
    console.error("AI Chat Error:", error.message);

    res.status(500).json({
      message: "Something went wrong with the AI assistant.",
    });
  }
};

module.exports = { chatWithAI };
