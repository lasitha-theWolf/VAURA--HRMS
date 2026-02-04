const express = require('express');
const AdminAuthRoutes = require('./AdminAuthRoutes');
const AdminManagementRoutes = require('./AdminManagementRoutes');
const CompanyRoutes = require('./CompanyRoutes');
const HRManagementRoutes = require('./HRManagementRoutes');

const router = express.Router();

// Admin authentication routes
router.use('/auth', AdminAuthRoutes);

// Admin management routes
router.use('/management', AdminManagementRoutes);

// Company management routes
router.use('/companies', CompanyRoutes);

// HR management routes
router.use('/hr-management', HRManagementRoutes);

module.exports = router; 