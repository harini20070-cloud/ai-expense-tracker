import jwt from 'jsonwebtoken';
import { dataService } from '../services/dataService.js';

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'smartspend_jwt_secret_dev_key_2026',
    { expiresIn: '30d' }
  );
};

export const register = async (req, res) => {
  try {
    const { name, email, password, currency = 'USD' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const existingUser = await dataService.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    const user = await dataService.createUser({ name, email, password, currency });
    const token = generateToken(user._id || user.id);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        user: {
          id: user._id || user.id,
          name: user.name,
          email: user.email,
          currency: user.currency || 'USD'
        },
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await dataService.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id || user.id);

    return res.json({
      success: true,
      message: 'Logged in successfully',
      data: {
        user: {
          id: user._id || user.id,
          name: user.name,
          email: user.email,
          currency: user.currency || 'USD'
        },
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await dataService.findUserById(req.user._id || req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.json({
      success: true,
      data: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        currency: user.currency || 'USD'
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, currency, password } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (currency) updateData.currency = currency;
    if (password) updateData.password = password;

    const updated = await dataService.updateUser(req.user._id || req.user.id, updateData);
    return res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: updated._id || updated.id,
        name: updated.name,
        email: updated.email,
        currency: updated.currency || 'USD'
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
