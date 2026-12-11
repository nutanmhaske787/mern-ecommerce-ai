
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import "./AIChat.css";

const AIChat = ({ addToCart }) => {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Start a new conversation
  const startNewChat = () => {
    setMessages([]);
    setMessage("");
  };

  // Send message to AI
  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message;

    // Display customer message
    setMessages((prev) => [
      ...prev,
      {
        sender: "You",
        text: userMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/ai/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: userMessage,

            history: messages.map((msg) => ({
              role: msg.sender === "You" ? "user" : "model",
              text: msg.text,
            })),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      // Display AI response and products
      setMessages((prev) => [
        ...prev,
        {
          sender: "AI Assistant",
          text: data.reply,
          products: data.products || [],
        },
      ]);

    } catch (error) {
      console.error("AI Chat Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "AI Assistant",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          className="ai-chat-button"
          onClick={() => setIsOpen(true)}
        >
          💬
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="ai-chat-window">

          {/* Chat Header */}
          <div className="ai-chat-header">
            <div>
              <h3>AI Shopping Assistant</h3>
              <p>How can I help you today?</p>
            </div>

            {/* Header Actions */}
            <div className="ai-header-actions">
              <button
                className="ai-new-chat"
                onClick={startNewChat}
                disabled={loading}
              >
                + New Chat
              </button>

              <button
                className="ai-chat-close"
                onClick={() => setIsOpen(false)}
              >
                ×
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="ai-chat-messages">

            {/* Suggested Questions */}
            {messages.length === 0 && (
              <div className="ai-suggestions">
                <p>Hello! 👋 How can I help you today?</p>

                <h4>Try asking:</h4>

                {[
                  "Show me all available shoes",
                  "Find products under ₹2000",
                  "Which products are low in stock?",
                  "Recommend a product for me",
                ].map((question, index) => (
                  <button
                    key={index}
                    className="ai-suggestion-button"
                    onClick={() => setMessage(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {/* Display Messages */}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`ai-message ${
                  msg.sender === "You"
                    ? "ai-user-message"
                    : "ai-assistant-message"
                }`}
              >
                <ReactMarkdown>
                  {msg.text}
                </ReactMarkdown>

                {/* Recommended Product Cards */}
                {msg.products && msg.products.length > 0 && (
                  <div className="ai-product-list">

                    {msg.products.map((product) => (
                      <div
                        className="ai-product-card"
                        key={product._id}
                      >
                        <img
                          src={
                            product.image?.startsWith("http")
                              ? product.image
                              : `http://localhost:5000${product.image || ""}`
                          }
                          alt={product.name}
                          className="ai-product-image"
                        />

                        <div className="ai-product-details">
                          <h4>{product.name}</h4>

                          <p>₹{product.price}</p>

                          <p>Stock: {product.stock}</p>

                          <button
                            className="ai-view-product"
                            onClick={() =>
                              navigate(`/products/${product._id}`)
                            }
                          >
                            View Product
                          </button>

                          <button
                            className="ai-add-to-cart"
                            onClick={() => addToCart(product)}
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    ))}

                  </div>
                )}
              </div>
            ))}

            {/* Loading Message */}
            {loading && (
              <div className="ai-message ai-assistant-message">
                AI is thinking...
              </div>
            )}

          </div>

          {/* Chat Input */}
          <div className="ai-chat-input-area">
            <input
              className="ai-chat-input"
              type="text"
              placeholder="Ask about our products..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
            />

            <button
              className="ai-chat-send"
              onClick={sendMessage}
              disabled={loading || !message.trim()}
            >
              {loading ? "..." : "Send"}
            </button>
          </div>

        </div>
      )}
    </>
  );
};

export default AIChat;
