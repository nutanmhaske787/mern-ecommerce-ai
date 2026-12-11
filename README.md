# MERN E-Commerce Website with AI Shopping Assistant

A full-stack e-commerce application built using the MERN stack, with an AI-powered shopping assistant that helps customers explore products and get recommendations.

## Features

### Customer Features
- User registration and login
- Browse available products
- Search products by name
- Sort products by price
- View product details
- Add and remove products from cart
- Update product quantities
- Place orders through checkout
- View order history and order status

### Admin Features
- Admin dashboard
- Add, edit, and delete products
- Search and sort products
- View all customer orders
- Update order status
- Manage product stock

### AI Shopping Assistant
- Answer customer questions about available products
- Recommend products using store inventory
- Display product information and prices
- Navigate to product details
- Add recommended products to the cart

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML
- CSS
- React Router
- React Markdown

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

**AI Integration**
- Google Gemini API

**Tools**
- VS Code
- Postman
- Git and GitHub

## Project Structure

```text
ecommerce-mern/
├── frontend/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── server.js
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ecommerce-mern
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the backend folder and add your MongoDB connection string, JWT secret, and Gemini API key using the variable names expected by your backend code.

Never upload your `.env` file or expose your API keys.

### 4. Start the backend

```bash
npm start
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Future Improvements
- Online payment gateway integration
- Product reviews and ratings
- Wishlist functionality
- Deployment and production optimization

## Author

Developed as a full-stack MERN project with AI integration.
