const HRManagementService = require('../../services/HR/HRManagementService');

class HRManagementController {
  // Get all HR personnel with pagination and search
  async getAllHRPersonnel(req, res) {
    try {
      const { page = 1, limit = 10, search = '' } = req.query;
      const hrId = req.hr._id;

      const result = await HRManagementService.getAllHRPersonnel(
        hrId,
        parseInt(page),
        parseInt(limit),
        search
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('Get all HR personnel error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch HR personnel'
      });
    }
  }

  // Get HR statistics
  async getHRStatistics(req, res) {
    try {
      const hrId = req.hr._id;

      const result = await HRManagementService.getHRStatistics(hrId);

      res.status(200).json(result);
    } catch (error) {
      console.error('Get HR statistics error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch HR statistics'
      });
    }
  }

  // Get pending registrations
  async getPendingRegistrations(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const hrId = req.hr._id;

      const result = await HRManagementService.getPendingRegistrations(
        hrId,
        parseInt(page),
        parseInt(limit)
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('Get pending registrations error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch pending registrations'
      });
    }
  }

  // Get HR personnel for a specific company (regular HR access)
  async getHRByCompany(req, res) {
    try {
      const { companyId } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const hrId = req.hr._id;

      const result = await HRManagementService.getHRByCompanyForRegularHR(
        companyId,
        hrId,
        parseInt(page),
        parseInt(limit)
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('Get HR by company error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch HR personnel'
      });
    }
  }

  // Get HR personnel for a specific company (Super Admin HR only)
  async getHRByCompanySuperAdmin(req, res) {
    try {
      const { companyId } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const superAdminHRId = req.hr._id;

      const result = await HRManagementService.getHRByCompany(
        companyId,
        superAdminHRId,
        parseInt(page),
        parseInt(limit)
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('Get HR by company error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch HR personnel'
      });
    }
  }

  // Create new HR user (Super Admin HR only)
  async createHRUser(req, res) {
    try {
      const { companyId } = req.params;
      const createdByHRId = req.hr._id;
      const hrData = req.body;

      // Validate required fields
      const requiredFields = ['firstName', 'lastName', 'email', 'phone'];
      const missingFields = requiredFields.filter(field => !hrData[field]);
      
      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Missing required fields: ${missingFields.join(', ')}`
        });
      }

      const result = await HRManagementService.createHRUser(
        hrData,
        createdByHRId,
        companyId
      );

      res.status(201).json(result);
    } catch (error) {
      console.error('Create HR user error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create HR user'
      });
    }
  }

  // Update HR user (Super Admin HR only)
  async updateHRUser(req, res) {
    try {
      const { companyId, hrId } = req.params;
      const updatedByHRId = req.hr._id;
      const updateData = req.body;

      const result = await HRManagementService.updateHRUser(
        hrId,
        updateData,
        updatedByHRId,
        companyId
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('Update HR user error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update HR user'
      });
    }
  }

  // Deactivate HR user (Super Admin HR only)
  async deactivateHRUser(req, res) {
    try {
      const { companyId, hrId } = req.params;
      const deactivatedByHRId = req.hr._id;

      const result = await HRManagementService.deactivateHRUser(
        hrId,
        deactivatedByHRId,
        companyId
      );

      res.status(200).json(result);
    } catch (error) {
      console.error('Deactivate HR user error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to deactivate HR user'
      });
    }
  }

  // Get current HR user's info and permissions
  async getCurrentHRInfo(req, res) {
    try {
      const hr = req.hr;
      
      // Return HR info with role and permissions
      const hrInfo = {
        id: hr._id,
        firstName: hr.firstName,
        lastName: hr.lastName,
        email: hr.email,
        phone: hr.phone,
        department: hr.department,
        position: hr.position,
        employeeId: hr.employeeId,
        hrRole: hr.hrRole,
        permissions: hr.permissions,
        companies: hr.companies,
        isActive: hr.isActive,
        isRegistered: hr.isRegistered,
        createdAt: hr.createdAt
      };

      res.status(200).json({
        success: true,
        data: hrInfo
      });
    } catch (error) {
      console.error('Get current HR info error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get HR information'
      });
    }
  }
}

module.exports = new HRManagementController();