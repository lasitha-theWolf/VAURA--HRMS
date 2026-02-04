const express = require('express');
const SystemAdminAuthController = require('../../controllers/Admin/AdminAuthController');
const { protect } = require('../../middleware/AuthMiddleware');
const { 
  validateSystemAdminLogin, 
  validateSystemAdminUpdate,
  validatePasswordReset,
  validatePasswordChange
} = require('../../middleware/ValidationMiddleware');

const router = express.Router();

// Public routes
router.post('/login', validateSystemAdminLogin, SystemAdminAuthController.loginSystemAdmin);
router.post('/verify-token', SystemAdminAuthController.verifyToken);

// Password recovery routes (public)
router.post('/forgot-password', validatePasswordReset, SystemAdminAuthController.requestPasswordReset);
router.post('/reset-password', validatePasswordChange, SystemAdminAuthController.resetPassword);

// Protected routes - require authentication
router.use(protect);

// Profile routes
router.get('/profile', SystemAdminAuthController.getProfile);
router.put('/profile', validateSystemAdminUpdate, SystemAdminAuthController.updateProfile);

// Current system admin info
router.get('/current', SystemAdminAuthController.getCurrentSystemAdmin);

// Password management
router.put('/change-password', validatePasswordChange, SystemAdminAuthController.changePassword);

// Account settings
router.put('/account-settings', SystemAdminAuthController.updateAccountSettings);
router.get('/security-info', SystemAdminAuthController.getSecurityInfo);

// Logout
router.post('/logout', SystemAdminAuthController.logoutSystemAdmin);

module.exports = router; 