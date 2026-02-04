const express = require('express');
const router = express.Router();

// Controllers
const HRAuthController = require('../../controllers/HR/HRAuthController');

// Middleware
const { protectHR } = require('../../middleware/HRAuthMiddleware');
const { validateHRLogin, validateHRProfileUpdate, validateHRPasswordChange, validateHRRegistrationCompletion } = require('../../middleware/HRValidationMiddleware');

// Public routes
router.post('/login', validateHRLogin, HRAuthController.login);
router.post('/verify-token', HRAuthController.verifyToken);
router.post('/complete-registration/:token', validateHRRegistrationCompletion, HRAuthController.completeRegistration);

// Password management routes
router.post('/forgot-password', HRAuthController.forgotPassword);
router.get('/reset-password/:token', HRAuthController.verifyPasswordResetToken);
router.post('/reset-password/:token', HRAuthController.resetPassword);
router.post('/change-password', protectHR, validateHRPasswordChange, HRAuthController.changePassword);

// Setup password routes (for HR registration completion)
router.get('/setup-password/:token', HRAuthController.verifyRegistrationToken);
router.post('/setup-password/:token', validateHRRegistrationCompletion, HRAuthController.completeRegistration);

// Protected routes
router.get('/profile', protectHR, HRAuthController.getProfile);
router.put('/profile', protectHR, validateHRProfileUpdate, HRAuthController.updateProfile);
router.get('/dashboard', protectHR, HRAuthController.getDashboardData);
router.get('/companies', protectHR, HRAuthController.getHRCompanies);
router.post('/select-company', protectHR, HRAuthController.selectCompany);
router.post('/logout', protectHR, HRAuthController.logout);

module.exports = router; 