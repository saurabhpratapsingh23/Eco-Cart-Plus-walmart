const { generateAISummary } = require('./geminiService');
const mockProducts = require('../data/mockProducts');

// AI-powered swap suggestion logic
async function generateSwapSuggestions(cartItems) {
  try {
    const suggestions = [];

    for (const cartItem of cartItems) {
      const currentProduct = cartItem.product;
      if (!currentProduct) continue;

      // Find better alternatives in the same category
      const alternatives = findBetterAlternatives(currentProduct);
      
      if (alternatives.length > 0) {
        // Use AI to generate personalized swap reasoning
        const aiReason = await generateSwapReason(currentProduct, alternatives[0]);
        
        suggestions.push({
          cartItemId: cartItem.productId,
          currentProduct: {
            id: currentProduct.id,
            name: currentProduct.name,
            ecoScore: currentProduct.ecoScore,
            co2Saved: currentProduct.co2Saved,
            price: currentProduct.price
          },
          suggestedProduct: {
            id: alternatives[0].id,
            name: alternatives[0].name,
            ecoScore: alternatives[0].ecoScore,
            co2Saved: alternatives[0].co2Saved,
            price: alternatives[0].price,
            image: alternatives[0].image,
            category: alternatives[0].category
          },
          potentialCO2Saving: alternatives[0].co2Saved - currentProduct.co2Saved,
          potentialEcoScoreImprovement: alternatives[0].ecoScore - currentProduct.ecoScore,
          aiReason: aiReason,
          confidence: calculateConfidence(currentProduct, alternatives[0])
        });
      }
    }

    // Sort by potential impact (highest CO2 savings first)
    suggestions.sort((a, b) => b.potentialCO2Saving - a.potentialCO2Saving);
    
    return suggestions.slice(0, 3); // Return top 3 suggestions
  } catch (error) {
    console.error('Error generating swap suggestions:', error);
    return generateFallbackSuggestions(cartItems);
  }
}

// Find better alternatives based on eco-score and CO2 savings
function findBetterAlternatives(currentProduct) {
  return mockProducts
    .filter(product => 
      product.id !== currentProduct.id && // Not the same product
      product.category === currentProduct.category && // Same category
      (product.ecoScore > currentProduct.ecoScore || // Better eco-score
       product.co2Saved > currentProduct.co2Saved) && // Better CO2 savings
      product.price <= currentProduct.price * 1.5 // Within reasonable price range
    )
    .sort((a, b) => {
      // Sort by combined score (eco-score + CO2 savings)
      const scoreA = (a.ecoScore * 0.6) + (a.co2Saved * 10);
      const scoreB = (b.ecoScore * 0.6) + (b.co2Saved * 10);
      return scoreB - scoreA;
    })
    .slice(0, 2); // Top 2 alternatives
}

// Generate AI-powered reasoning for the swap
async function generateSwapReason(currentProduct, suggestedProduct) {
  try {
    const prompt = `Compare these two products and explain why the second one is better for the environment:

Current Product: ${currentProduct.name}
- Eco Score: ${currentProduct.ecoScore}/100
- CO₂ Saved: ${currentProduct.co2Saved}kg
- Price: $${currentProduct.price}
- Recyclable: ${currentProduct.recyclable ? 'Yes' : 'No'}
- Organic: ${currentProduct.organic ? 'Yes' : 'No'}

Suggested Alternative: ${suggestedProduct.name}
- Eco Score: ${suggestedProduct.ecoScore}/100
- CO₂ Saved: ${suggestedProduct.co2Saved}kg
- Price: $${suggestedProduct.price}
- Recyclable: ${suggestedProduct.recyclable ? 'Yes' : 'No'}
- Organic: ${suggestedProduct.organic ? 'Yes' : 'No'}

Provide a brief, compelling reason (1-2 sentences) why the suggested product is better for the environment. Focus on the most impactful differences.`;

    const aiReason = await generateAISummary({
      name: `${currentProduct.name} vs ${suggestedProduct.name}`,
      category: currentProduct.category,
      co2Saved: suggestedProduct.co2Saved - currentProduct.co2Saved,
      recyclable: suggestedProduct.recyclable,
      organic: suggestedProduct.organic,
      ecoScore: suggestedProduct.ecoScore
    });

    return aiReason;
  } catch (error) {
    console.error('Error generating AI swap reason:', error);
    return generateFallbackReason(currentProduct, suggestedProduct);
  }
}

// Calculate confidence score for the suggestion
function calculateConfidence(currentProduct, suggestedProduct) {
  let confidence = 0;
  
  // Eco-score improvement
  if (suggestedProduct.ecoScore > currentProduct.ecoScore) {
    confidence += (suggestedProduct.ecoScore - currentProduct.ecoScore) * 2;
  }
  
  // CO2 savings improvement
  if (suggestedProduct.co2Saved > currentProduct.co2Saved) {
    confidence += (suggestedProduct.co2Saved - currentProduct.co2Saved) * 5;
  }
  
  // Price factor (prefer cheaper alternatives)
  if (suggestedProduct.price <= currentProduct.price) {
    confidence += 10;
  }
  
  // Material improvements
  if (suggestedProduct.recyclable && !currentProduct.recyclable) {
    confidence += 15;
  }
  if (suggestedProduct.organic && !currentProduct.organic) {
    confidence += 10;
  }
  
  return Math.min(confidence, 100); // Cap at 100%
}

// Fallback reason generation
function generateFallbackReason(currentProduct, suggestedProduct) {
  const improvements = [];
  
  if (suggestedProduct.ecoScore > currentProduct.ecoScore) {
    improvements.push(`higher eco-score (${suggestedProduct.ecoScore} vs ${currentProduct.ecoScore})`);
  }
  
  if (suggestedProduct.co2Saved > currentProduct.co2Saved) {
    improvements.push(`better CO₂ savings (${suggestedProduct.co2Saved}kg vs ${currentProduct.co2Saved}kg)`);
  }
  
  if (suggestedProduct.recyclable && !currentProduct.recyclable) {
    improvements.push('recyclable materials');
  }
  
  if (suggestedProduct.organic && !currentProduct.organic) {
    improvements.push('organic ingredients');
  }
  
  return `Switch to ${suggestedProduct.name} for ${improvements.join(', ')} and better environmental impact.`;
}

// Fallback suggestions when AI fails
function generateFallbackSuggestions(cartItems) {
  const suggestions = [];
  
  for (const cartItem of cartItems) {
    const currentProduct = cartItem.product;
    if (!currentProduct) continue;
    
    const alternatives = findBetterAlternatives(currentProduct);
    if (alternatives.length > 0) {
      suggestions.push({
        cartItemId: cartItem.productId,
        currentProduct: {
          id: currentProduct.id,
          name: currentProduct.name,
          ecoScore: currentProduct.ecoScore,
          co2Saved: currentProduct.co2Saved,
          price: currentProduct.price
        },
        suggestedProduct: {
          id: alternatives[0].id,
          name: alternatives[0].name,
          ecoScore: alternatives[0].ecoScore,
          co2Saved: alternatives[0].co2Saved,
          price: alternatives[0].price,
          image: alternatives[0].image,
          category: alternatives[0].category
        },
        potentialCO2Saving: alternatives[0].co2Saved - currentProduct.co2Saved,
        potentialEcoScoreImprovement: alternatives[0].ecoScore - currentProduct.ecoScore,
        aiReason: generateFallbackReason(currentProduct, alternatives[0]),
        confidence: calculateConfidence(currentProduct, alternatives[0])
      });
    }
  }
  
  return suggestions.slice(0, 3);
}

module.exports = { generateSwapSuggestions }; 