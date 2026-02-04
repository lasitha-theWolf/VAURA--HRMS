const express = require('express');
const router = express.Router();
const CompanyController = require('../../controllers/Admin/CompanyController');
const { protect } = require('../../middleware/AuthMiddleware');

// Middleware to ensure only authenticated admins can access company routes
router.use(protect);

// Get company statistics
router.get('/stats', CompanyController.getCompanyStats);

// Get pending companies
router.get('/pending', CompanyController.getPendingCompanies);

// Get approved companies for assignment
router.get('/approved', CompanyController.getApprovedCompanies);

// Get all companies
router.get('/', CompanyController.getAllCompanies);

// Get company by ID
router.get('/:id', CompanyController.getCompanyById);

// Create new company
router.post('/', CompanyController.createCompany);

// Update company
router.put('/:id', CompanyController.updateCompany);

// Activate company
router.put('/:id/activate', CompanyController.activateCompany);

// Deactivate company
router.put('/:id/deactivate', CompanyController.deactivateCompany);

// Approve company
router.patch('/:id/approve', CompanyController.approveCompany);

// Reject company
router.patch('/:id/reject', CompanyController.rejectCompany);

// Delete company
router.delete('/:id', CompanyController.deleteCompany);

module.exports = router; 