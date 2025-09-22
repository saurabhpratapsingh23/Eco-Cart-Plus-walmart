const mockProducts = require('../data/mockProducts');
const { getEcoScore, getAISummary } = require('../services/ecoService');
const { testApiKey } = require('../services/geminiService');

exports.getAllProducts = (req, res) => {
  res.json(mockProducts);
};

exports.getProductById = (req, res) => {
  const product = mockProducts.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
};

exports.getProductEcoScore = (req, res) => {
  const product = mockProducts.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const score = getEcoScore(product);
  res.json({ id: product.id, ecoScore: score });
};

exports.getProductAISummary = async (req, res) => {
  const product = mockProducts.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const summary = await getAISummary(product);
  res.json({ id: product.id, summary });
};

// Test endpoint to verify Gemini API key
exports.testGeminiAPI = async (req, res) => {
  try {
    testApiKey();
    res.json({ 
      message: 'Gemini API key test completed',
      checkConsole: 'Check server console for detailed API key information'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to test Gemini API key' });
  }
};

// Add new product
exports.addProduct = (req, res) => {
  const newProduct = req.body;
  // Add validation as needed
  const mockProducts = require('../data/mockProducts');
  mockProducts.push(newProduct);
  res.status(201).json({ message: 'Product added', product: newProduct });
};

// Update product
exports.updateProduct = (req, res) => {
  const { id } = req.params;
  const updatedProduct = req.body;
  const mockProducts = require('../data/mockProducts');
  const index = mockProducts.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  mockProducts[index] = { ...mockProducts[index], ...updatedProduct };
  res.json({ message: 'Product updated', product: mockProducts[index] });
};

// Delete product
exports.deleteProduct = (req, res) => {
  const { id } = req.params;
  let mockProducts = require('../data/mockProducts');
  const index = mockProducts.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  mockProducts.splice(index, 1);
  res.json({ message: 'Product deleted' });
}; 