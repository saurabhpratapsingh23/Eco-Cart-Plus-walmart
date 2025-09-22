const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  ecoScore: { type: Number, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true },
  co2Saved: { type: Number, required: true },
  recyclable: { type: Boolean, required: true },
  organic: { type: Boolean, required: true },
});

module.exports = mongoose.model('Product', productSchema); 