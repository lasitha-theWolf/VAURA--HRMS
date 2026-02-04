const express = require('express');
const uploadController = require('../controllers/UploadController');
const { protect } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Upload company logo (for registration - no auth required)
router.post('/company-logo', uploadController.uploadCompanyLogo);

// Upload company logo (for authenticated users)
router.post('/company-logo-auth', protect, uploadController.uploadCompanyLogo);

// Delete company logo
router.delete('/company-logo', protect, uploadController.deleteCompanyLogo);

// Upload employee document
router.post('/employee-document', protect, uploadController.uploadEmployeeDocument);

// Upload bank document
router.post('/bank-document', protect, uploadController.uploadBankDocument);

// Get upload configuration
router.get('/config', protect, uploadController.getUploadConfig);

module.exports = router; 