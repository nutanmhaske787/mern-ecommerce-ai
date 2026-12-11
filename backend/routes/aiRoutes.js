
const express = require("express");
const router = express.Router();
const { chatWithAI } = require("../controllers/aiController");

const getGeminiAI = require("../config/gemini");

router.get("/test", async (req, res) => {
  try {
    const ai = await getGeminiAI();

    const response = await ai.models.generateContent({
model: "gemini-3.8-flash",
      contents: "Say Hello! My Gemini API connection is working.",
    });

    res.status(200).json({
      message: "Gemini API connected successfully!",
      reply: response.text,
    });
  } catch (error) {
    console.error("Gemini Error:", error.message);

    res.status(500).json({
      message: "Gemini API connection failed.",
      error: error.message,
    });
  }
});
router.post("/chat", chatWithAI);

module.exports = router;
