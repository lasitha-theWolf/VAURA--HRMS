const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/AuthMiddleware');
const { validateFreeTrialRegistration } = require('../../middleware/HRValidationMiddleware');

// Import HR controllers (we'll need to create these or use existing ones)
const HRManagementController = require('../../controllers/Admin/HRManagementController');

// Public routes (no authentication required)
router.post('/free-trial-registration', validateFreeTrialRegistration, HRManagementController.registerFreeTrial);

// Middleware to ensure only authenticated admins can access HR management routes
router.use(protect);

// Get HR statistics
router.get('/statistics', HRManagementController.getHRStatistics);

// Get registration statistics
router.get('/registration-statistics', HRManagementController.getRegistrationStatistics);

// Get registrations by status
router.get('/pending-registrations', HRManagementController.getPendingHRRegistrations);
router.get('/approved-registrations', HRManagementController.getApprovedRegistrations);
router.get('/rejected-registrations', HRManagementController.getRejectedRegistrations);
router.get('/all-registrations', HRManagementController.getAllRegistrations);

// Get registration status
router.get('/registration-status/:token', HRManagementController.getRegistrationStatus);

// Complete registration
router.post('/complete-registration/:token', HRManagementController.completeRegistration);

// Admin routes for managing registrations
router.get('/registration/:registrationId', HRManagementController.getRegistrationDetails);
router.patch('/registration/:registrationId/status', HRManagementController.updateRegistrationStatus);
router.patch('/registration/:registrationId/assign-companies', HRManagementController.assignCompaniesToRegistration);
router.post('/registration/:registrationId/create-hr', HRManagementController.createHRFromRegistration);

// Get HR by company
router.get('/company/:companyId', HRManagementController.getHRByCompany);

// Get all HR personnel
router.get('/', HRManagementController.getAllHRPersonnel);

// Get HR by ID (must be after specific routes)
router.get('/:hrId', HRManagementController.getHRById);



// Update HR personnel
router.put('/:hrId', HRManagementController.updateHRPersonnel);

// Activate HR personnel
router.patch('/:hrId/activate', HRManagementController.activateHR);

// Deactivate HR personnel
router.patch('/:hrId/deactivate', HRManagementController.deactivateHR);

module.exports = router; 