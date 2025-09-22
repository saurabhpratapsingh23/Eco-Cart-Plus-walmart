const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const userController = require('../controllers/userController');
const productController = require('../controllers/productController');
const orderController = require('../controllers/orderController');

// Admin login
router.post('/login', userController.adminLogin);

// User management
router.get('/users', auth, admin, async (req, res) => {
  const users = await require('../models/User').find().select('-password');
  res.json(users);
});

// Product management (add, edit, delete)
router.post('/products', auth, admin, productController.addProduct);
router.put('/products/:id', auth, admin, productController.updateProduct);
router.delete('/products/:id', auth, admin, productController.deleteProduct);

// Order management
router.get('/orders', auth, admin, async (req, res) => {
  const orders = await require('../models/Order').find().sort({ createdAt: -1 });
  res.json(orders);
});
router.put('/orders/:id/status', auth, admin, orderController.updateOrderStatus);

module.exports = router;
