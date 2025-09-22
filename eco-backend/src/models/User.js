const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  address: String,
  city: String,
  state: String,
  country: String,
  zipCode: String,
}, { _id: false });

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  ecoPoints: { type: Number, default: 0 },
  badgeLevel: { type: String, default: 'Bronze' },
  totalCO2Saved: { type: Number, default: 0 },
  addresses: [addressSchema],
  role: { type: String, enum: ['admin', 'customer'], default: 'customer' },
  blocked: { type: Boolean, default: false },
});

module.exports = mongoose.model('User', userSchema); 