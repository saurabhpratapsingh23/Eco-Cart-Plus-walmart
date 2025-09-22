const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.get('/:id/score', productController.getProductEcoScore);
router.get('/:id/summary', productController.getProductAISummary);
router.get('/test/gemini', productController.testGeminiAPI);
router.post('/', productController.addProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router; 