const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');

router.post('/', auth, orderController.createOrder);
router.get('/my', auth, orderController.getUserOrders);
router.put('/status', auth, orderController.updateOrderStatus);
router.put('/return', auth, orderController.requestReturn);
router.put('/address', auth, orderController.updateDeliveryAddress);
router.put('/cancel', auth, orderController.cancelOrder);
router.get('/', orderController.getAllOrders);

module.exports = router; 