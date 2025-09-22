const Order = require('../models/Order');
const User = require('../models/User');

exports.createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items, deliveryInfo, totalAmount, totalCO2Saved } = req.body;
    const order = new Order({
      user: userId,
      items,
      deliveryInfo,
      totalAmount,
      totalCO2Saved,
      orderDate: new Date(),
      status: 'Processing',
    });
    await order.save();
    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (error) {
    res.status(500).json({ error: 'Failed to place order' });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    order.status = status;
    await order.save();
    res.json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

exports.requestReturn = async (req, res) => {
  try {
    const { orderId, productIds } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    let allReturned = true;
    order.items.forEach(item => {
      if (productIds.includes(item.product.id) && !item.returned && !item.cancelled) {
        item.returned = true;
      }
      if (!item.returned && !item.cancelled) {
        allReturned = false;
      }
    });
    if (allReturned) {
      order.returnRequested = true;
      order.status = 'Return Requested';
    }
    await order.save();
    res.json({ message: 'Return requested', order });
  } catch (error) {
    res.status(500).json({ error: 'Failed to request return' });
  }
};

exports.updateDeliveryAddress = async (req, res) => {
  try {
    const { orderId, deliveryInfo } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    order.deliveryInfo = deliveryInfo;
    await order.save();
    res.json({ message: 'Delivery address updated', order });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update delivery address' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'email username').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch all orders' });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { orderId, productIds } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    let allCancelled = true;
    order.items.forEach(item => {
      if (productIds.includes(item.product.id) && !item.cancelled && !item.returned) {
        item.cancelled = true;
      }
      if (!item.cancelled && !item.returned) {
        allCancelled = false;
      }
    });
    if (allCancelled) order.status = 'Cancelled';
    await order.save();
    res.json({ message: 'Order updated', order });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel order' });
  }
}; 