const express = require('express');
const router = express.Router();

// Import HR route modules
const hrAuthRoutes = require('./HRAuthRoutes');
const hrManagementRoutes = require('./HRManagementRoutes');
const hrDataRoutes = require('./HRDataRoutes');

// Use HR routes
router.use('/auth', hrAuthRoutes);
router.use('/management', hrManagementRoutes);
router.use('/', hrDataRoutes); // This will handle all HR data operations

module.exports = router; 