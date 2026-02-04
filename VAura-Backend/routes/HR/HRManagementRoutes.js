const express = require('express');
const router = express.Router();

// Controllers
const HRManagementController = require('../../controllers/HR/HRManagementController');

// Middleware
const { protectHR, requireSuperAdminHR, requireHRPermission } = require('../../middleware/HRAuthMiddleware');

// General HR management routes
router.get('/', protectHR, HRManagementController.getAllHRPersonnel);
router.get('/statistics', protectHR, HRManagementController.getHRStatistics);
router.get('/pending-registrations', protectHR, HRManagementController.getPendingRegistrations);
router.get('/company/:companyId', protectHR, HRManagementController.getHRByCompany);

// Super Admin HR specific routes
router.get('/current-info', protectHR, HRManagementController.getCurrentHRInfo);
router.get('/company/:companyId/hr-personnel', requireSuperAdminHR, HRManagementController.getHRByCompanySuperAdmin);
router.post('/company/:companyId/create-hr', requireSuperAdminHR, HRManagementController.createHRUser);
router.put('/company/:companyId/hr/:hrId', requireSuperAdminHR, HRManagementController.updateHRUser);
router.patch('/company/:companyId/hr/:hrId/deactivate', requireSuperAdminHR, HRManagementController.deactivateHRUser);

module.exports = router; 