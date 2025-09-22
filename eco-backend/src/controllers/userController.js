const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { username, email, password, role = 'customer' } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const user = new User({
      username,
      email,
      password: hashedPassword,
      ecoPoints: 0,
      badgeLevel: 'Bronze',
      totalCO2Saved: 0,
      role
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        ecoPoints: user.ecoPoints,
        badgeLevel: user.badgeLevel,
        totalCO2Saved: user.totalCO2Saved,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register user' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        ecoPoints: user.ecoPoints,
        badgeLevel: user.badgeLevel,
        totalCO2Saved: user.totalCO2Saved,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to login' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        ecoPoints: user.ecoPoints,
        badgeLevel: user.badgeLevel,
        totalCO2Saved: user.totalCO2Saved
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

exports.updateEcoStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const { ecoPoints, totalCO2Saved } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update eco stats
    if (ecoPoints !== undefined) user.ecoPoints = ecoPoints;
    if (totalCO2Saved !== undefined) user.totalCO2Saved = totalCO2Saved;

    // Update badge level based on eco points
    if (user.ecoPoints >= 1000) user.badgeLevel = 'Gold';
    else if (user.ecoPoints >= 500) user.badgeLevel = 'Silver';
    else user.badgeLevel = 'Bronze';

    await user.save();

    res.json({
      message: 'Eco stats updated',
      user: {
        id: user._id,
        username: user.username,
        ecoPoints: user.ecoPoints,
        badgeLevel: user.badgeLevel,
        totalCO2Saved: user.totalCO2Saved
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update eco stats' });
  }
};

exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    // Find user
    const user = await User.findOne({ email, isAdmin: true });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials or not an admin' });
    }
    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, username: user.username, isAdmin: true },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );
    res.json({
      message: 'Admin login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        ecoPoints: user.ecoPoints,
        badgeLevel: user.badgeLevel,
        totalCO2Saved: user.totalCO2Saved,
        isAdmin: true
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to login as admin' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    if (updates.password) delete updates.password; // Don't allow password update here
    const user = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User updated', user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
};

exports.blockUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.blocked = !user.blocked;
    await user.save();
    res.json({ message: user.blocked ? 'User blocked' : 'User unblocked', user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to block/unblock user' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
}; 