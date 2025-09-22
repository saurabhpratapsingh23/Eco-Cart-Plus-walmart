# Eco-Cart+ Backend

A Node.js + Express backend for the Eco-Cart+ project, supporting RESTful API routes for products, cart, users, and eco-scores with AI-powered environmental impact summaries.

## Features

- **RESTful API** for products, cart, users, and eco-scores
- **User Authentication** with JWT tokens
- **Privacy Protection** - users can only access their own data
- **Eco-Score Calculation** based on product attributes
- **AI-Generated Summaries** using Google Gemini AI
- **MongoDB Integration** for dynamic data storage
- **Mock Product Data** with 10 eco-friendly products

## API Endpoints

### Products
- `GET /products` - Get all products
- `GET /products/:id` - Get product by ID
- `GET /products/:id/score` - Get eco-score for product
- `GET /products/:id/summary` - Get AI-generated environmental summary

### Cart (Protected)
- `POST /cart` - Add item to cart
- `GET /cart` - Get user's cart with impact calculation
- `GET /cart/impact` - Calculate total environmental impact

### Users
- `POST /user/register` - Register new user
- `POST /user/login` - Login user
- `GET /user/profile` - Get user profile (Protected)
- `PUT /user/profile/eco-stats` - Update eco stats (Protected)

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Create Environment File**
   Create a `.env` file in the root directory:
   ```
   MONGODB_URI=mongodb://localhost:27017/eco-cart
   PORT=5000
   JWT_SECRET=your-secret-key-here
   GEMINI_API_KEY=your-gemini-api-key-here
   ```

3. **Start MongoDB**
   Make sure MongoDB is running on your system.

4. **Start the Server**
   ```bash
   npm start
   ```

## Environment Variables

- `MONGODB_URI`: MongoDB connection string
- `PORT`: Server port (default: 5000)
- `JWT_SECRET`: Secret key for JWT token generation
- `GEMINI_API_KEY`: Google Gemini AI API key (optional - falls back to mock summaries)

## Project Structure

```
src/
├── app.js                 # Express app setup
├── server.js             # Server entry point
├── controllers/          # Route controllers
├── models/              # Mongoose models
├── routes/              # API routes
├── middleware/          # Custom middleware
├── services/            # Business logic services
├── data/               # Mock data
└── utils/              # Utility functions
```

## Authentication

Protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Mock Products

The backend includes 10 mock eco-friendly products with attributes like:
- Organic Cotton T-Shirt
- Bamboo Toothbrush
- Reusable Water Bottle
- Solar Powered Charger
- And more...

Each product has environmental attributes used for eco-score calculation.

## Eco-Score Algorithm

Eco-scores (0-100) are calculated based on:
- Carbon footprint (lower = better)
- Recyclability (recyclable = +20 points)
- Packaging type (minimal/compostable = +10 points)

## AI Integration

The backend integrates with Google Gemini AI for generating environmental impact summaries. If no API key is provided, it falls back to mock summaries.

## Privacy & Security

- User data is protected with JWT authentication
- Users can only access their own cart and profile data
- Passwords are hashed using bcrypt
- All sensitive routes require authentication 