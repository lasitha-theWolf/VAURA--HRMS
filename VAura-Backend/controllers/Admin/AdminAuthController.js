const SystemAdminAuthService = require('../../services/Admin/AdminAuthService');

class SystemAdminAuthController {
  // Login system admin
  async loginSystemAdmin(req, res) {
    try {
      const { email, password } = req.body;
      
      const result = await SystemAdminAuthService.loginSystemAdmin(email, password);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get current system admin profile
  async getProfile(req, res) {
    try {
      const result = await SystemAdminAuthService.getSystemAdminProfile(req.systemAdmin.id);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update system admin profile
  async updateProfile(req, res) {
    try {
      const { firstName, lastName, email } = req.body;
      
      const updateData = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (email) updateData.email = email;

      const result = await SystemAdminAuthService.updateSystemAdminProfile(req.systemAdmin.id, updateData);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Change password
  async changePassword(req, res) {
    try {
      const { oldPassword, newPassword } = req.body;
      
      const result = await SystemAdminAuthService.changePassword(req.systemAdmin.id, oldPassword, newPassword);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Request password reset
  async requestPasswordReset(req, res) {
    try {
      const { email } = req.body;
      
      const result = await SystemAdminAuthService.requestPasswordReset(email);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Reset password using token
  async resetPassword(req, res) {
    try {
      const { token, newPassword } = req.body;
      
      const result = await SystemAdminAuthService.resetPassword(token, newPassword);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Verify token
  async verifyToken(req, res) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        });
      }

      const result = await SystemAdminAuthService.verifyToken(token);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  // Logout system admin
  async logoutSystemAdmin(req, res) {
    try {
      const result = await SystemAdminAuthService.logoutSystemAdmin(req.systemAdmin.id);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get current system admin info (for authenticated routes)
  async getCurrentSystemAdmin(req, res) {
    try {
      res.status(200).json({
        success: true,
        message: 'Current system admin retrieved successfully',
        data: req.systemAdmin
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update account settings
  async updateAccountSettings(req, res) {
    try {
      const { emailNotifications, securityAlerts } = req.body;
      
      const settings = {};
      if (emailNotifications !== undefined) settings.emailNotifications = emailNotifications;
      if (securityAlerts !== undefined) settings.securityAlerts = securityAlerts;

      const result = await SystemAdminAuthService.updateAccountSettings(req.systemAdmin.id, settings);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get security information
  async getSecurityInfo(req, res) {
    try {
      const result = await SystemAdminAuthService.getSecurityInfo(req.systemAdmin.id);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new SystemAdminAuthController(); 