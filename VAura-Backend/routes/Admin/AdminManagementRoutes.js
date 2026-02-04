const express = require('express');
const AdminManagementController = require('../../controllers/Admin/AdminManagementController');
const { protect } = require('../../middleware/AuthMiddleware');
const { 
  validateNewAdminCreation,
  validateAdminRegistrationCompletion,
  validateAdminUpdate 
} = require('../../middleware/ValidationMiddleware');

const router = express.Router();

// Public routes (for registration)
router.get('/registration-status/:token', AdminManagementController.getRegistrationStatus);
router.post('/complete-registration/:token', validateAdminRegistrationCompletion, AdminManagementController.completeRegistration);

// Protected routes - require authentication
router.use(protect);

// Admin management routes (all admins can access)
router.get('/admins', AdminManagementController.getAllAdmins);
router.get('/admins/:adminId', AdminManagementController.getAdminById);
router.post('/admins', validateNewAdminCreation, AdminManagementController.createNewAdmin);
router.put('/admins/:adminId', validateAdminUpdate, AdminManagementController.updateAdmin);
router.put('/admins/:adminId/deactivate', AdminManagementController.deactivateAdmin);
router.put('/admins/:adminId/activate', AdminManagementController.activateAdmin);

// Registration management
router.get('/pending-registrations', AdminManagementController.getPendingRegistrations);
router.put('/pending-registrations/:registrationId/regenerate', AdminManagementController.regenerateRegistrationToken);
router.delete('/pending-registrations/:registrationId', AdminManagementController.deletePendingRegistration);

module.exports = router; 