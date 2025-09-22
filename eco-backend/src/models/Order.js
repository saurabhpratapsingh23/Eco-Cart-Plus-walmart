const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      product: {
        id: String,
        name: String,
        price: Number,
        ecoScore: Number,
        image: String,
        category: String,
        co2Saved: Number,
        recyclable: Boolean,
        organic: Boolean,
      },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true },
      cancelled: { type: Boolean, default: false },
      returned: { type: Boolean, default: false },
    }
  ],
  deliveryInfo: {
    name: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
  },
  totalAmount: Number,
  totalCO2Saved: Number,
  orderDate: { type: Date, default: Date.now },
  status: { type: String, default: 'Processing' },
  returnRequested: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema); 