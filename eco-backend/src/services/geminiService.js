const axios = require('axios');

// Gemini AI configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Test function to verify API key
function testApiKey() {
  console.log('=== Gemini API Key Test ===');
  console.log('API Key present:', !!GEMINI_API_KEY);
  console.log('API Key length:', GEMINI_API_KEY ? GEMINI_API_KEY.length : 0);
  console.log('API Key starts with:', GEMINI_API_KEY ? GEMINI_API_KEY.substring(0, 10) + '...' : 'N/A');
  console.log('Environment variables:', Object.keys(process.env).filter(key => key.includes('GEMINI')));
  console.log('==========================');
}

async function generateAISummary(product) {
  try {
    // Test API key on first call
    if (!global.geminiKeyTested) {
      testApiKey();
      global.geminiKeyTested = true;
    }



    if (!GEMINI_API_KEY) {
      console.log('Gemini API key not found, using mock summary');
      return generateMockSummary(product);
    }

    const prompt = `Generate a brief, informative environmental impact summary for this product:
    Product: ${product.name}
    Category: ${product.category}
    CO₂ Saved: ${product.co2Saved}kg
    Recyclable: ${product.recyclable ? 'Yes' : 'No'}
    Organic: ${product.organic ? 'Yes' : 'No'}
    Eco Score: ${product.ecoScore}/100
    
    Please provide a 1-2 sentence summary focusing on the environmental benefits and impact.`;

    console.log('Making request to Gemini API with key:', GEMINI_API_KEY ? 'Present' : 'Missing');
    console.log('API URL:', GEMINI_API_URL);

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10 second timeout
      }
    );

    console.log('Gemini API response status:', response.status);
    console.log('Gemini API response data:', JSON.stringify(response.data, null, 2));

    if (response.data.candidates && response.data.candidates[0] && response.data.candidates[0].content) {
      const summary = response.data.candidates[0].content.parts[0].text;
      return summary.trim();
    } else {
      console.error('Unexpected response format from Gemini API:', response.data);
      return generateMockSummary(product);
    }
  } catch (error) {
    console.error('Gemini API error details:');
    console.error('Status:', error.response?.status);
    console.error('Status Text:', error.response?.statusText);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
    
    // If it's a 404, the API key might be invalid or the endpoint is wrong
    if (error.response?.status === 404) {
      console.error('404 error - this usually means invalid API key or wrong endpoint');
    }
    
    return generateMockSummary(product);
  }
}

function generateMockSummary(product) {
  const summaries = [
    `${product.name} is an eco-friendly ${product.category.toLowerCase()} product that saves ${product.co2Saved}kg of CO₂. ${product.recyclable ? 'Fully recyclable' : 'Check local recycling guidelines'}.`,
    `Sustainable choice: ${product.name} features a ${product.ecoScore}/100 eco score and saves ${product.co2Saved}kg CO₂. ${product.organic ? 'Made with organic materials.' : ''}`,
    `Green ${product.category.toLowerCase()}: ${product.name} with ${product.co2Saved}kg CO₂ savings. ${product.recyclable ? 'Recyclable' : 'Limited recyclability'}.`,
    `Environmentally conscious ${product.name} in the ${product.category} category. Saves ${product.co2Saved}kg CO₂ with ${product.ecoScore}/100 eco score.`,
    `Eco-friendly ${product.name} - ${product.co2Saved}kg CO₂ saved, ${product.ecoScore}/100 eco score. ${product.organic ? 'Organic materials used.' : ''}`
  ];
  
  return summaries[Math.floor(Math.random() * summaries.length)];
}

module.exports = { generateAISummary, testApiKey }; 