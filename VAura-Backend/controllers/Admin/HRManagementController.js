const HRManagementService = require('../../services/Admin/HRManagementService');

// Get HR statistics
const getHRStatistics = async (req, res) => {
  try {
    const result = await HRManagementService.getHRStatistics();
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all HR personnel
const getAllHRPersonnel = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const result = await HRManagementService.getAllHRPersonnel(parseInt(page), parseInt(limit), search);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get HR by ID
const getHRById = async (req, res) => {
  try {
    const { hrId } = req.params;
    const result = await HRManagementService.getHRById(hrId);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};



// Update HR personnel
const updateHRPersonnel = async (req, res) => {
  try {
    const { hrId } = req.params;
    const result = await HRManagementService.updateHRPersonnel(hrId, req.body);
    
    res.status(200).json({
      success: true,
      data: result,
      message: 'HR personnel updated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Activate HR personnel
const activateHR = async (req, res) => {
  try {
    const { hrId } = req.params;
    const result = await HRManagementService.activateHR(hrId);
    
    res.status(200).json({
      success: true,
      data: result,
      message: 'HR personnel activated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Deactivate HR personnel
const deactivateHR = async (req, res) => {
  try {
    const { hrId } = req.params;
    const result = await HRManagementService.deactivateHR(hrId);
    
    res.status(200).json({
      success: true,
      data: result,
      message: 'HR personnel deactivated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get pending HR registrations
const getPendingHRRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await HRManagementService.getPendingRegistrations(parseInt(page), parseInt(limit));
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get HR by company
const getHRByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const result = await HRManagementService.getHRByCompany(companyId, parseInt(page), parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get registration status
const getRegistrationStatus = async (req, res) => {
  try {
    const { token } = req.params;
    const result = await HRManagementService.getRegistrationStatus(token);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Complete registration
const completeRegistration = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const result = await HRManagementService.completeRegistration(token, password);
    
    res.status(200).json({
      success: true,
      data: result,
      message: 'Registration completed successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Free trial registration
const registerFreeTrial = async (req, res) => {
  try {
    const result = await HRManagementService.registerFreeTrial(req.body);
    
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Update registration status (approve/reject)
const updateRegistrationStatus = async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { status, approvalNotes } = req.body;
    
    const result = await HRManagementService.updateRegistrationStatus(
      registrationId, 
      status, 
      approvalNotes, 
      req.admin.id
    );
    
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get registration details
const getRegistrationDetails = async (req, res) => {
  try {
    const { registrationId } = req.params;
    
    const result = await HRManagementService.getRegistrationDetails(registrationId);
    
    res.status(200).json(result);
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};

// Assign companies to a pending registration
const assignCompaniesToRegistration = async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { assignedCompanyIds, notes } = req.body;
    const adminId = req.user.id;

    // Validate input
    if (!Array.isArray(assignedCompanyIds) || assignedCompanyIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one company must be assigned'
      });
    }

    const result = await HRManagementService.assignCompaniesToRegistration(
      registrationId,
      assignedCompanyIds,
      notes,
      adminId
    );

    res.status(200).json({
      success: true,
      message: 'Companies assigned to registration successfully',
      data: result
    });

  } catch (error) {
    console.error('Error in assignCompaniesToRegistration:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};

// Create HR account from approved registration with assigned companies
const createHRFromRegistration = async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { assignedCompanyIds } = req.body;
    const adminId = req.admin._id;

    const result = await HRManagementService.createHRFromRegistration(
      registrationId, 
      assignedCompanyIds, 
      adminId
    );
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get approved registrations
const getApprovedRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await HRManagementService.getApprovedRegistrations(parseInt(page), parseInt(limit));
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get rejected registrations
const getRejectedRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await HRManagementService.getRejectedRegistrations(parseInt(page), parseInt(limit));
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all registrations
const getAllRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await HRManagementService.getAllRegistrations(parseInt(page), parseInt(limit));
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get registration statistics
const getRegistrationStatistics = async (req, res) => {
  try {
    const result = await HRManagementService.getRegistrationStatistics();
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getHRStatistics,
  getAllHRPersonnel,
  getHRById,
  updateHRPersonnel,
  activateHR,
  deactivateHR,
  getPendingHRRegistrations,
  getHRByCompany,
  getRegistrationStatus,
  completeRegistration,
  registerFreeTrial,
  updateRegistrationStatus,
  getRegistrationDetails,
  createHRFromRegistration,
  assignCompaniesToRegistration,
  getApprovedRegistrations,
  getRejectedRegistrations,
  getAllRegistrations,
  getRegistrationStatistics
}; 