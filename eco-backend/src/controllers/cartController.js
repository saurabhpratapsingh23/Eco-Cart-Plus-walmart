const Cart = require('../models/Cart');
const mockProducts = require('../data/mockProducts');
const { getEcoScore } = require('../services/ecoService');
const { generateSwapSuggestions } = require('../services/swapSuggestionService');

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user.id; // From auth middleware

    // Validate product exists
    const product = mockProducts.find(p => p.id === productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Find or create user's cart
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
    }

    // If quantity is 0, remove the item from cart
    if (quantity <= 0) {
      cart.items = cart.items.filter(item => item.productId !== productId);
      await cart.save();
      return res.json({ message: 'Item removed from cart', cart });
    }

    // Check if product already in cart
    const existingItem = cart.items.find(item => item.productId === productId);
    if (existingItem) {
      existingItem.quantity = quantity; // Set to new quantity instead of adding
    } else {
      cart.items.push({ productId, quantity });
    }

    await cart.save();
    res.json({ message: 'Item added to cart', cart });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add item to cart' });
  }
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({ user: userId }).populate('user', 'username');
    
    if (!cart) {
      return res.json({ items: [], totalImpact: 0 });
    }

    // Calculate total impact
    let totalImpact = 0;
    const cartItems = cart.items.map(item => {
      const product = mockProducts.find(p => p.id === item.productId);
      const itemImpact = product ? product.co2Saved * item.quantity : 0;
      totalImpact += itemImpact;
      
      return {
        ...item.toObject(),
        product: product || null,
        impact: itemImpact
      };
    });

    res.json({
      items: cartItems,
      totalImpact: Math.round(totalImpact * 100) / 100
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get cart' });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('🗑️ Backend clearCart called for user:', userId);
    
    // Find user's cart and clear all items
    const cart = await Cart.findOne({ user: userId });
    console.log('🗑️ Found cart:', cart ? 'yes' : 'no');
    
    if (cart) {
      console.log('🗑️ Cart items before clearing:', cart.items.length);
      cart.items = [];
      await cart.save();
      console.log('🗑️ Cart cleared and saved successfully');
    } else {
      console.log('🗑️ No cart found for user, creating empty cart');
      const newCart = new Cart({ user: userId, items: [] });
      await newCart.save();
    }
    
    res.json({ message: 'Cart cleared successfully', cart: { items: [] } });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
};

exports.calculateTotalImpact = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({ user: userId });
    
    if (!cart || cart.items.length === 0) {
      return res.json({ totalImpact: 0, ecoScore: 100 });
    }

    let totalImpact = 0;
    let totalScore = 0;
    let itemCount = 0;

    cart.items.forEach(item => {
      const product = mockProducts.find(p => p.id === item.productId);
      if (product) {
        totalImpact += product.co2Saved * item.quantity;
        totalScore += getEcoScore(product) * item.quantity;
        itemCount += item.quantity;
      }
    });

    const averageEcoScore = itemCount > 0 ? Math.round(totalScore / itemCount) : 100;

    res.json({
      totalImpact: Math.round(totalImpact * 100) / 100,
      ecoScore: averageEcoScore,
      itemCount
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to calculate impact' });
  }
};

exports.getCartImpact = async (req, res) => {
  try {
    // Mock impact data
    const impact = {
      totalCO2Saved: 5.6,
      totalEcoScore: 85,
      itemsCount: 2
    };
    
    res.json(impact);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get cart impact' });
  }
};

// New method for AI-powered swap suggestions
exports.getSwapSuggestions = async (req, res) => {
  try {
    // Get cart items from request body or query
    const cartItems = req.body.cartItems || req.query.cartItems;
    
    if (!cartItems || !Array.isArray(cartItems)) {
      return res.status(400).json({ error: 'Cart items are required' });
    }

    // Generate AI-powered swap suggestions
    const suggestions = await generateSwapSuggestions(cartItems);
    
    res.json({
      suggestions,
      totalSuggestions: suggestions.length,
      potentialTotalCO2Saving: suggestions.reduce((sum, s) => sum + s.potentialCO2Saving, 0)
    });
  } catch (error) {
    console.error('Error getting swap suggestions:', error);
    res.status(500).json({ error: 'Failed to get swap suggestions' });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    // Remove the item from cart
    cart.items = cart.items.filter(item => item.productId !== productId);
    await cart.save();

    res.json({ message: 'Item removed from cart', cart });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove item from cart' });
  }
}; 