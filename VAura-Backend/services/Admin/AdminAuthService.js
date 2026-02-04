const SystemAdmin = require('../../models/AdminModel');
const jwt = require('jsonwebtoken');
const config = require('../../config/config');

class SystemAdminAuthService {
  // Login system admin with enhanced security
  async loginSystemAdmin(email, password) {
    try {
      // Check if system admin exists and get password
      const systemAdmin = await SystemAdmin.findOne({ email }).select('+password');
      
      if (!systemAdmin) {
        throw new Error('Invalid credentials');
      }

      // Check if account is locked
      if (systemAdmin.isAccountLocked()) {
        const lockoutTime = systemAdmin.accountLockoutUntil;
        const remainingTime = Math.ceil((lockoutTime - new Date()) / (1000 * 60));
        throw new Error(`Account is temporarily locked. Please try again in ${remainingTime} minutes.`);
      }

      // Check if system admin is active
      if (!systemAdmin.isActive) {
        throw new Error('Account is inactive. Please contact super system admin.');
      }

      // Check if system admin is registered
      if (!systemAdmin.isRegistered) {
        throw new Error('Please complete your registration first.');
      }

      // Check password
      const isPasswordValid = await systemAdmin.comparePassword(password);
      if (!isPasswordValid) {
        // Increment failed login attempts
        systemAdmin.incrementFailedLoginAttempts();
        await systemAdmin.save();
        
        const remainingAttempts = 5 - systemAdmin.failedLoginAttempts;
        if (remainingAttempts > 0) {
          throw new Error(`Invalid credentials. ${remainingAttempts} attempts remaining.`);
        } else {
          throw new Error('Account locked due to multiple failed attempts. Please try again in 30 minutes.');
        }
      }

      // Reset failed login attempts on successful login
      systemAdmin.resetFailedLoginAttempts();
      systemAdmin.lastLogin = new Date();
      await systemAdmin.save();

      // Generate token
      const token = systemAdmin.generateAuthToken();

      // Remove password from response
      const systemAdminResponse = systemAdmin.toJSON();
      delete systemAdminResponse.password;

      return {
        success: true,
        message: 'Login successful',
        data: {
          systemAdmin: systemAdminResponse,
          token,
          expiresIn: config.JWT_EXPIRE
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get system admin profile
  async getSystemAdminProfile(systemAdminId) {
    try {
      const systemAdmin = await SystemAdmin.findById(systemAdminId);
      
      if (!systemAdmin) {
        throw new Error('System admin not found');
      }

      return {
        success: true,
        message: 'System admin profile retrieved successfully',
        data: systemAdmin
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Update system admin profile
  async updateSystemAdminProfile(systemAdminId, updateData) {
    try {
      const systemAdmin = await SystemAdmin.findById(systemAdminId);
      
      if (!systemAdmin) {
        throw new Error('System admin not found');
      }

      // Check if email is being updated and if it already exists
      if (updateData.email && updateData.email !== systemAdmin.email) {
        const existingSystemAdmin = await SystemAdmin.findOne({ email: updateData.email });
        if (existingSystemAdmin) {
          throw new Error('Email already exists');
        }
      }

      // Update system admin
      Object.assign(systemAdmin, updateData);
      await systemAdmin.save();

      return {
        success: true,
        message: 'Profile updated successfully',
        data: systemAdmin
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Change password with enhanced security
  async changePassword(systemAdminId, oldPassword, newPassword) {
    try {
      const systemAdmin = await SystemAdmin.findById(systemAdminId).select('+password');
      
      if (!systemAdmin) {
        throw new Error('System admin not found');
      }

      // Check old password
      const isOldPasswordValid = await systemAdmin.comparePassword(oldPassword);
      if (!isOldPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Check if new password is same as old password
      const isNewPasswordSame = await systemAdmin.comparePassword(newPassword);
      if (isNewPasswordSame) {
        throw new Error('New password must be different from current password');
      }

      // Update password
      systemAdmin.password = newPassword;
      await systemAdmin.save();

      return {
        success: true,
        message: 'Password changed successfully'
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Request password reset
  async requestPasswordReset(email) {
    try {
      const systemAdmin = await SystemAdmin.findOne({ email });
      
      if (!systemAdmin) {
        // Don't reveal if email exists or not for security
        return {
          success: true,
          message: 'If the email exists, a password reset link has been sent.'
        };
      }

      if (!systemAdmin.isActive) {
        throw new Error('Account is inactive');
      }

      // Check if password reset is locked
      if (systemAdmin.passwordResetLockoutUntil && new Date() < systemAdmin.passwordResetLockoutUntil) {
        const remainingTime = Math.ceil((systemAdmin.passwordResetLockoutUntil - new Date()) / (1000 * 60));
        throw new Error(`Password reset is temporarily locked. Please try again in ${remainingTime} minutes.`);
      }

      // Generate password reset token
      const resetToken = systemAdmin.generatePasswordResetToken();
      await systemAdmin.save();

      // In a real application, you would send an email here
      // For now, we'll just return the token (in production, this should be sent via email)
      return {
        success: true,
        message: 'Password reset link sent successfully',
        data: {
          resetToken, // Remove this in production
          expiresIn: '1 hour'
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Reset password using token
  async resetPassword(token, newPassword) {
    try {
      const systemAdmin = await SystemAdmin.findOne({
        passwordResetToken: token,
        passwordResetTokenExpiry: { $gt: new Date() }
      });

      if (!systemAdmin) {
        throw new Error('Invalid or expired reset token');
      }

      // Check if password reset is locked
      if (systemAdmin.passwordResetLockoutUntil && new Date() < systemAdmin.passwordResetLockoutUntil) {
        throw new Error('Password reset is temporarily locked');
      }

      // Update password
      systemAdmin.password = newPassword;
      systemAdmin.clearPasswordResetToken();
      await systemAdmin.save();

      return {
        success: true,
        message: 'Password reset successfully'
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Verify token
  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET);
      const systemAdmin = await SystemAdmin.findById(decoded.id);
      
      if (!systemAdmin || !systemAdmin.isActive) {
        throw new Error('Invalid token');
      }

      return {
        success: true,
        message: 'Token is valid',
        data: systemAdmin
      };
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  // Logout system admin
  async logoutSystemAdmin(systemAdminId) {
    try {
      // In a real application, you might want to maintain a token blacklist
      // For now, we'll just return success
      return {
        success: true,
        message: 'Logout successful'
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Update account settings
  async updateAccountSettings(systemAdminId, settings) {
    try {
      const systemAdmin = await SystemAdmin.findById(systemAdminId);
      
      if (!systemAdmin) {
        throw new Error('System admin not found');
      }

      // Update allowed settings
      const allowedSettings = ['emailNotifications', 'securityAlerts'];
      for (const setting of allowedSettings) {
        if (settings[setting] !== undefined) {
          systemAdmin[setting] = settings[setting];
        }
      }

      await systemAdmin.save();

      return {
        success: true,
        message: 'Account settings updated successfully',
        data: systemAdmin
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get account security info
  async getSecurityInfo(systemAdminId) {
    try {
      const systemAdmin = await SystemAdmin.findById(systemAdminId);
      
      if (!systemAdmin) {
        throw new Error('System admin not found');
      }

      return {
        success: true,
        message: 'Security information retrieved successfully',
        data: {
          lastLogin: systemAdmin.lastLogin,
          lastPasswordChange: systemAdmin.lastPasswordChange,
          twoFactorEnabled: systemAdmin.twoFactorEnabled,
          failedLoginAttempts: systemAdmin.failedLoginAttempts,
          accountLockoutUntil: systemAdmin.accountLockoutUntil,
          emailNotifications: systemAdmin.emailNotifications,
          securityAlerts: systemAdmin.securityAlerts
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }
}

module.exports = new SystemAdminAuthService(); 