import jwt from 'jsonwebtoken';
import { dataService } from '../services/dataService.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'smartspend_jwt_secret_dev_key_2026'
      );

      req.user = await dataService.findUserById(decoded.id);

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User not found or deleted' });
      }

      next();
    } catch (error) {
      console.error('Auth verification error:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};
