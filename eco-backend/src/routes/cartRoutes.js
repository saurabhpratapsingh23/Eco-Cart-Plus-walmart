const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const auth = require('../middleware/auth');

// Protected routes - require authentication
router.post('/', auth, cartController.addToCart);
router.get('/', auth, cartController.getCart);
router.delete('/', auth, cartController.clearCart);
router.delete('/:productId', auth, cartController.removeFromCart);
router.get('/impact', auth, cartController.getCartImpact);
router.post('/swap-suggestions', auth, cartController.getSwapSuggestions);

module.exports = router; 