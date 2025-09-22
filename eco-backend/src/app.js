const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
// const ecoScoreRoutes = require('./routes/ecoScoreRoutes');

app.use('/products', productRoutes);
app.use('/cart', cartRoutes);
app.use('/user', userRoutes);
app.use('/orders', orderRoutes);
// app.use('/eco-score', ecoScoreRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.send('Eco-Cart+ Backend API');
});

module.exports = app; 