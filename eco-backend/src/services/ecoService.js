const { generateAISummary } = require('./geminiService');

// Eco-score calculation based on product attributes
function getEcoScore(product) {
  // Use the ecoScore field if available, otherwise calculate
  if (product.ecoScore !== undefined) {
    return product.ecoScore;
  }
  
  // Fallback calculation based on co2Saved and other attributes
  let score = 100;
  score -= (5 - product.co2Saved) * 5; // Higher co2Saved = better score
  if (!product.recyclable) score -= 20;
  if (product.organic) score += 10;
  if (score > 100) score = 100;
  if (score < 0) score = 0;
  return Math.round(score);
}

// Use Gemini AI for summary generation
async function getAISummary(product) {
  return await generateAISummary(product);
}

module.exports = { getEcoScore, getAISummary }; 