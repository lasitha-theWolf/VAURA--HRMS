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

// HR login validation
const validateHRLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// HR registration completion validation (only password needed)
const validateHRRegistrationCompletion = [
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character')
    .custom((value) => {
      // Additional security checks
      if (value.length > 128) {
        throw new Error('Password is too long (maximum 128 characters)');
      }
      if (/(.)\1{3,}/.test(value)) {
        throw new Error('Password cannot contain more than 3 consecutive identical characters');
      }
      if (/^(.)\1+$/.test(value)) {
        throw new Error('Password cannot be all identical characters');
      }
      return true;
    }),
  handleValidationErrors
];

// New HR creation validation
const validateNewHRCreation = [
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
  body('phone')
    .trim()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters')
    .matches(/^[\+]?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),
  body('department')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Department must be between 2 and 100 characters'),
  body('position')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Position must be between 2 and 100 characters'),
  body('employeeId')
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Employee ID must be between 1 and 20 characters')
    .isAlphanumeric()
    .withMessage('Employee ID must contain only letters and numbers'),
  body('companies')
    .isArray({ min: 1 })
    .withMessage('At least one company must be assigned')
    .custom((value) => {
      if (value.some(id => !id.match(/^[0-9a-fA-F]{24}$/))) {
        throw new Error('Invalid company ID format');
      }
      return true;
    }),
  body('permissions.canViewAllEmployees')
    .optional()
    .isBoolean()
    .withMessage('canViewAllEmployees must be a boolean'),
  body('permissions.canManageEmployees')
    .optional()
    .isBoolean()
    .withMessage('canManageEmployees must be a boolean'),
  body('permissions.canViewReports')
    .optional()
    .isBoolean()
    .withMessage('canViewReports must be a boolean'),
  body('permissions.canManageAttendance')
    .optional()
    .isBoolean()
    .withMessage('canManageAttendance must be a boolean'),
  body('permissions.canManageLeave')
    .optional()
    .isBoolean()
    .withMessage('canManageLeave must be a boolean'),
  handleValidationErrors
];

// HR profile update validation
const validateHRUpdate = [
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
  body('phone')
    .optional()
    .trim()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters')
    .matches(/^[\+]?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),
  body('department')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Department must be between 2 and 100 characters'),
  body('position')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Position must be between 2 and 100 characters'),
  body('employeeId')
    .optional()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Employee ID must be between 1 and 20 characters')
    .isAlphanumeric()
    .withMessage('Employee ID must contain only letters and numbers'),
  body('companies')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one company must be assigned')
    .custom((value) => {
      if (value.some(id => !id.match(/^[0-9a-fA-F]{24}$/))) {
        throw new Error('Invalid company ID format');
      }
      return true;
    }),
  body('permissions.canViewAllEmployees')
    .optional()
    .isBoolean()
    .withMessage('canViewAllEmployees must be a boolean'),
  body('permissions.canManageEmployees')
    .optional()
    .isBoolean()
    .withMessage('canManageEmployees must be a boolean'),
  body('permissions.canViewReports')
    .optional()
    .isBoolean()
    .withMessage('canViewReports must be a boolean'),
  body('permissions.canManageAttendance')
    .optional()
    .isBoolean()
    .withMessage('canManageAttendance must be a boolean'),
  body('permissions.canManageLeave')
    .optional()
    .isBoolean()
    .withMessage('canManageLeave must be a boolean'),
  handleValidationErrors
];

// HR profile self-update validation (limited fields)
const validateHRProfileUpdate = [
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
  body('phone')
    .optional()
    .trim()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters')
    .matches(/^[\+]?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),
  handleValidationErrors
];

// Free trial registration validation
const validateFreeTrialRegistration = [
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
  body('phone')
    .trim()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters')
    .matches(/^[\+]?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),
  body('companies')
    .isArray({ min: 1 })
    .withMessage('At least one company is required'),
  body('companies.*.name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Company name must be between 2 and 100 characters'),
  body('companies.*.industry')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Industry must be between 2 and 100 characters'),
  body('companies.*.location')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Location must be between 2 and 200 characters'),
  body('companies.*.employees')
    .isInt({ min: 1, max: 1000000 })
    .withMessage('Number of employees must be between 1 and 1,000,000'),
  body('companies.*.foundedYear')
    .optional()
    .isInt({ min: 1800, max: new Date().getFullYear() })
    .withMessage('Founded year must be between 1800 and current year'),
  body('companies.*.description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  handleValidationErrors
];

// HR password change validation
const validateHRPasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character')
    .custom((value, { req }) => {
      if (value === req.body.currentPassword) {
        throw new Error('New password must be different from current password');
      }
      return true;
    }),
  handleValidationErrors
];

// Validate MongoDB ObjectId
const validateObjectId = (fieldName) => {
  return body(fieldName)
    .custom((value) => {
      if (!value.match(/^[0-9a-fA-F]{24}$/)) {
        throw new Error(`Invalid ${fieldName} format`);
      }
      return true;
    });
};

module.exports = {
  validateHRLogin,
  validateHRRegistrationCompletion,
  validateNewHRCreation,
  validateHRUpdate,
  validateHRProfileUpdate,
  validateFreeTrialRegistration,
  validateHRPasswordChange,
  validateObjectId,
  handleValidationErrors
}; 