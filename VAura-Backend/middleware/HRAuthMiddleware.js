const jwt = require('jsonwebtoken');
const HR = require('../models/HRModel');
const config = require('../config/config');

// Protect HR routes - verify JWT token
const protectHR = async (req, res, next) => {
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
    
    // Check if token is for HR role
    if (decoded.role !== 'hr') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token type.'
      });
    }
    
    // Get HR from token
    const hr = await HR.findById(decoded.id)
      .select('-password')
      .populate('companies', 'name industry location');
    
    if (!hr) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. HR personnel not found.'
      });
    }

    if (!hr.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. HR account is inactive.'
      });
    }

    if (!hr.isRegistered) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Registration not completed.'
      });
    }

    // Add selected company from header (priority) or token
    const selectedCompanyHeader = req.headers['x-selected-company'];
    if (selectedCompanyHeader) {
      // Verify HR has access to this company
      const hasAccess = hr.companies.some(company => 
        company._id.toString() === selectedCompanyHeader
      );
      
      if (hasAccess) {
        hr.selectedCompany = selectedCompanyHeader;
      }
    } else if (decoded.selectedCompany) {
      hr.selectedCompany = decoded.selectedCompany._id || decoded.selectedCompany;
    } else if (hr.companies && hr.companies.length === 1) {
      // Automatically use the single company if HR only has access to one
      hr.selectedCompany = hr.companies[0]._id;
    }

    // Add HR to request object
    req.hr = hr;
    next();
  } catch (error) {
    console.error('HR Auth middleware error:', error);
    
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

    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.'
    });
  }
};

// Check HR permissions
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.hr.permissions[permission]) {
      return res.status(403).json({
        success: false,
        message: `Access denied. ${permission} permission required.`
      });
    }
    next();
  };
};

// Check if HR has access to specific company
const requireCompanyAccess = (req, res, next) => {
  const { companyId } = req.params;
  
  if (!companyId) {
    return res.status(400).json({
      success: false,
      message: 'Company ID is required.'
    });
  }

  // Check if HR has access to this company
  const hasAccess = req.hr.companies.some(company => 
    company._id.toString() === companyId
  );

  if (!hasAccess) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You do not have access to this company.'
    });
  }

  next();
};

// Dual authentication - allows both Admin and HR access
const protectAdminOrHR = async (req, res, next) => {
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
    
    if (decoded.role === 'hr') {
      // HR authentication
      const hr = await HR.findById(decoded.id)
        .select('-password')
        .populate('companies', 'name industry location');
      
      if (!hr || !hr.isActive || !hr.isRegistered) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. Invalid HR credentials.'
        });
      }

      // Add selected company from header (priority) or token
      const selectedCompanyHeader = req.headers['x-selected-company'];
      if (selectedCompanyHeader) {
        // Verify HR has access to this company
        const hasAccess = hr.companies.some(company => 
          company._id.toString() === selectedCompanyHeader
        );
        
        if (hasAccess) {
          hr.selectedCompany = selectedCompanyHeader;
        }
      } else if (decoded.selectedCompany) {
        hr.selectedCompany = decoded.selectedCompany._id || decoded.selectedCompany;
      } else if (hr.companies && hr.companies.length === 1) {
        // Automatically use the single company if HR only has access to one
        hr.selectedCompany = hr.companies[0]._id;
      }

      req.hr = hr;
      req.userType = 'hr';
    } else if (decoded.role === 'super_admin' || decoded.role === 'admin') {
      // Admin authentication
      const Admin = require('../models/AdminModel');
      const admin = await Admin.findById(decoded.id).select('-password');
      
      if (!admin || !admin.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. Invalid admin credentials.'
        });
      }

      req.admin = admin;
      req.userType = 'admin';
    } else {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token type.'
      });
    }

    next();
  } catch (error) {
    console.error('Dual Auth middleware error:', error);
    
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

    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.'
    });
  }
};

// Super Admin HR only access
const requireSuperAdminHR = async (req, res, next) => {
  try {
    // First run the standard HR protection
    await protectHR(req, res, () => {});
    
    if (!req.hr) {
      return res.status(401).json({
        success: false,
        message: 'HR authentication required'
      });
    }

    // Check if HR has Super Admin HR role
    if (req.hr.hrRole !== 'super_admin_hr') {
      return res.status(403).json({
        success: false,
        message: 'Super Admin HR privileges required'
      });
    }

    // Super Admin HR role is sufficient for HR management
    // No additional permission check needed since we removed HR Management permissions

    next();
  } catch (error) {
    console.error('Super Admin HR middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

// Check if HR has specific permission
const requireHRPermission = (permission) => {
  return async (req, res, next) => {
    try {
      // First run the standard HR protection
      await protectHR(req, res, () => {});
      
      if (!req.hr) {
        return res.status(401).json({
          success: false,
          message: 'HR authentication required'
        });
      }

      // Check if HR has the required permission
      if (!req.hr.permissions?.[permission]) {
        return res.status(403).json({
          success: false,
          message: `Permission '${permission}' required`
        });
      }

      next();
    } catch (error) {
      console.error(`HR permission middleware error (${permission}):`, error);
      return res.status(500).json({
        success: false,
        message: 'Authorization error'
      });
    }
  };
};

module.exports = {
  protectHR,
  requirePermission,
  requireCompanyAccess,
  protectAdminOrHR,
  requireSuperAdminHR,
  requireHRPermission
}; 