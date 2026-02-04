const jwt = require('jsonwebtoken');
const SystemAdmin = require('../models/AdminModel');
const HR = require('../models/HRModel');
const config = require('../config/config');

// Protect routes - verify JWT token for both SystemAdmin and HR
const protect = async (req, res, next) => {
  try {
    let token;

    // Check if token exists in header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, config.JWT_SECRET);
    
    // Try to find system admin first
    let systemAdmin = await SystemAdmin.findById(decoded.id).select('-password');
    
    if (systemAdmin) {
      if (!systemAdmin.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. System admin account is inactive.'
        });
      }
      req.systemAdmin = systemAdmin;
      req.admin = systemAdmin; // For backward compatibility
      req.user = systemAdmin; // For compatibility with HR routes
      req.userType = 'systemAdmin';
      return next();
    }
    
    // If not system admin, try to find HR
    let hr = await HR.findById(decoded.id).select('-password');
    
    if (hr) {
      if (!hr.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. HR account is inactive.'
        });
      }
      req.hr = hr;
      req.user = hr; // For compatibility with existing code
      req.userType = 'hr';
      return next();
    }
    
    // Neither system admin nor HR found
    return res.status(401).json({
      success: false,
      message: 'Access denied. User not found.'
    });
    
  } catch (error) {
    // Log error securely (don't expose sensitive data)
    console.error('Auth middleware error:', {
      error: error.message,
      type: error.name,
      timestamp: new Date().toISOString(),
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token.'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Token expired.'
      });
    }

    // Don't expose internal error details in production
    return res.status(500).json({
      success: false,
      message: process.env.NODE_ENV === 'production' 
        ? 'Authentication error occurred.'
        : 'Server error during authentication.'
    });
  }
};

// Require HR authentication
const requireHR = (req, res, next) => {
  if (!req.hr && req.userType !== 'hr') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. HR privileges required.'
    });
  }
  next();
};

// Require System Admin authentication
const requireSystemAdmin = (req, res, next) => {
  if (!req.systemAdmin && req.userType !== 'systemAdmin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. System admin privileges required.'
    });
  }
  next();
};

// Require Admin authentication (for backward compatibility)
const requireAdmin = (req, res, next) => {
  if (!req.systemAdmin && req.userType !== 'systemAdmin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. System admin privileges required.'
    });
  }
  next();
};

// Restrict to specific roles
const restrictTo = (...roles) => {
  return (req, res, next) => {
    // Since we removed roles, all authenticated users have access
    next();
  };
};

module.exports = {
  protect,
  requireHR,
  requireSystemAdmin,
  requireAdmin, // For backward compatibility
  restrictTo
}; 