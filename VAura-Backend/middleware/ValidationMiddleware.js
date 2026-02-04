const { body, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// System Admin login validation
const validateSystemAdminLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// System Admin registration completion validation (only password needed)
const validateSystemAdminRegistrationCompletion = [
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  handleValidationErrors
];

// System Admin registration validation
const validateSystemAdminRegistration = [
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  handleValidationErrors
];

// New System Admin creation validation
const validateNewSystemAdminCreation = [
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  handleValidationErrors
];

// System Admin profile update validation
const validateSystemAdminUpdate = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  handleValidationErrors
];

// Password reset request validation
const validatePasswordReset = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  handleValidationErrors
];

// Password change/reset validation
const validatePasswordChange = [
  body('oldPassword')
    .optional()
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  body('token')
    .optional()
    .notEmpty()
    .withMessage('Reset token is required'),
  handleValidationErrors
];

// Account settings validation
const validateAccountSettings = [
  body('emailNotifications')
    .optional()
    .isBoolean()
    .withMessage('Email notifications must be a boolean value'),
  body('securityAlerts')
    .optional()
    .isBoolean()
    .withMessage('Security alerts must be a boolean value'),
  handleValidationErrors
];

// Legacy admin validations (for backward compatibility)
const validateAdminLogin = validateSystemAdminLogin;
const validateAdminRegistration = validateSystemAdminRegistration;
const validateAdminRegistrationCompletion = validateSystemAdminRegistrationCompletion;
const validateNewAdminCreation = validateNewSystemAdminCreation;
const validateAdminUpdate = validateSystemAdminUpdate;

module.exports = {
  // System Admin validations
  validateSystemAdminLogin,
  validateSystemAdminRegistration,
  validateSystemAdminRegistrationCompletion,
  validateNewSystemAdminCreation,
  validateSystemAdminUpdate,
  
  // Password recovery validations
  validatePasswordReset,
  validatePasswordChange,
  validateAccountSettings,
  
  // Legacy admin validations (for backward compatibility)
  validateAdminLogin,
  validateAdminRegistration,
  validateAdminRegistrationCompletion,
  validateNewAdminCreation,
  validateAdminUpdate,
  
  handleValidationErrors
}; 