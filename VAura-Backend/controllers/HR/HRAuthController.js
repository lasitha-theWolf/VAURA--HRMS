const HRAuthService = require('../../services/HR/HRAuthService');

class HRAuthController {
  // HR Login
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      const result = await HRAuthService.login(email, password);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get HR Profile
  async getProfile(req, res) {
    try {
      const result = await HRAuthService.getProfile(req.hr._id);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get HR companies for selection
  async getHRCompanies(req, res) {
    try {
      const result = await HRAuthService.getHRCompanies(req.hr._id);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update HR Profile
  async updateProfile(req, res) {
    try {
      const { firstName, lastName, phone } = req.body;
      
      const updateData = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (phone) updateData.phone = phone;

      const result = await HRAuthService.updateProfile(req.hr._id, updateData);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Change Password
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      
      const result = await HRAuthService.changePassword(req.hr._id, currentPassword, newPassword);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Verify Token
  async verifyToken(req, res) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        });
      }

      const result = await HRAuthService.verifyToken(token);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get HR Dashboard Data
  async getDashboardData(req, res) {
    try {
      const result = await HRAuthService.getDashboardData(req.hr._id, req.hr.selectedCompany);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Select Company for HR
  async selectCompany(req, res) {
    try {
      const { companyId } = req.body;
      
      const result = await HRAuthService.selectCompany(req.hr._id, companyId);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Verify Registration Token
  async verifyRegistrationToken(req, res) {
    try {
      const { token } = req.params;
      
      const result = await HRAuthService.verifyRegistrationToken(token);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Complete Registration with Password Setup
  async completeRegistration(req, res) {
    try {
      const { token } = req.params;
      const { password } = req.body;
      
      const result = await HRAuthService.completeRegistration(token, password);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Logout (optional - mainly for client-side token removal)
  async logout(req, res) {
    try {
      res.status(200).json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Forgot Password - Request password reset
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      
      const result = await HRAuthService.forgotPassword(email);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Verify Password Reset Token
  async verifyPasswordResetToken(req, res) {
    try {
      const { token } = req.params;
      
      const result = await HRAuthService.verifyPasswordResetToken(token);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Reset Password - Complete password reset
  async resetPassword(req, res) {
    try {
      const { token } = req.params;
      const { password } = req.body;
      
      const result = await HRAuthService.resetPassword(token, password);
      
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new HRAuthController(); 