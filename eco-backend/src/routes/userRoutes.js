const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// Public routes
router.post('/register', userController.register);
router.post('/login', userController.login);

// Protected routes
router.get('/profile', auth, userController.getProfile);
router.put('/profile/eco-stats', auth, userController.updateEcoStats);

// Admin routes
router.get('/', userController.getAllUsers);
router.put('/:id', userController.updateUser);
router.put('/:id/block', userController.blockUser);
router.delete('/:id', userController.deleteUser);

module.exports = router; 