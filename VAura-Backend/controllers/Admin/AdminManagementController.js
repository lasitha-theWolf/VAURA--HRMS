const AdminManagementService = require('../../services/Admin/AdminManagementService');

class AdminManagementController {
  // Get all admins
  async getAllAdmins(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || '';
      
      const result = await AdminManagementService.getAllAdmins(page, limit, search);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get admin by ID
  async getAdminById(req, res) {
    try {
      const { adminId } = req.params;
      
      const result = await AdminManagementService.getAdminById(adminId);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  // Create new admin (generate registration)
  async createNewAdmin(req, res) {
    try {
      const { firstName, lastName, email, role } = req.body;
      
      const adminData = {
        firstName,
        lastName,
        email,
        role: role || 'admin'
      };

      const result = await AdminManagementService.createNewAdmin(adminData, req.admin.id);
      
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Complete admin registration
  async completeRegistration(req, res) {
    try {
      const { token } = req.params;
      const { password } = req.body;
      
      const result = await AdminManagementService.completeAdminRegistration(token, password);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update admin
  async updateAdmin(req, res) {
    try {
      const { adminId } = req.params;
      const { firstName, lastName, email, role, isActive } = req.body;
      
      const updateData = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (email) updateData.email = email;
      if (role) updateData.role = role;
      if (typeof isActive === 'boolean') updateData.isActive = isActive;

      const result = await AdminManagementService.updateAdmin(adminId, updateData, req.admin.id);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Deactivate admin
  async deactivateAdmin(req, res) {
    try {
      const { adminId } = req.params;
      
      const result = await AdminManagementService.deactivateAdmin(adminId, req.admin.id);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Activate admin
  async activateAdmin(req, res) {
    try {
      const { adminId } = req.params;
      
      const result = await AdminManagementService.activateAdmin(adminId, req.admin.id);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get registration status
  async getRegistrationStatus(req, res) {
    try {
      const { token } = req.params;
      
      const result = await AdminManagementService.getRegistrationStatus(token);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get pending registrations
  async getPendingRegistrations(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      
      const result = await AdminManagementService.getPendingRegistrations(page, limit);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Regenerate registration token
  async regenerateRegistrationToken(req, res) {
    try {
      const { registrationId } = req.params;
      
      const result = await AdminManagementService.regenerateRegistrationToken(registrationId, req.admin.id);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Delete pending registration
  async deletePendingRegistration(req, res) {
    try {
      const { registrationId } = req.params;
      
      const result = await AdminManagementService.deletePendingRegistration(registrationId, req.admin.id);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new AdminManagementController(); 