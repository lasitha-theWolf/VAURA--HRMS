const HR = require('../../models/HRModel');
const jwt = require('jsonwebtoken');
const config = require('../../config/config');
const emailService = require('../../utils/emailService');

// Helper function to ensure Super Admin HR has all permissions
const ensureSuperAdminHasAllPermissions = (hr) => {
  if (hr.hrRole === 'super_admin_hr') {
    const allPermissions = {
      canViewAllEmployees: true,
      canManageEmployees: true,
      canViewReports: true,
      canManageAttendance: true,
      canManageLeave: true,
      canManagePayroll: true,
      canViewPayroll: true,
      canManagePerformance: true,
      canViewPerformance: true,
      canManageRecruitment: true,
      canViewRecruitment: true
    };
    
    // Merge with existing permissions, ensuring all are true
    hr.permissions = { ...hr.permissions, ...allPermissions };
  }
  return hr;
};

class HRAuthService {
  // HR Login
  async login(email, password) {
    try {
      // Check if HR exists and get password
      const hr = await HR.findOne({ email: email.toLowerCase() })
        .select('+password')
        .populate('companies', 'name industry location');
      
      if (!hr) {
        throw new Error('Invalid email or password');
      }

      // Check if account is locked
      if (hr.isAccountLocked()) {
        const lockoutTime = hr.accountLockoutUntil;
        const remainingTime = Math.ceil((lockoutTime - new Date()) / (1000 * 60));
        throw new Error(`Account is temporarily locked. Please try again in ${remainingTime} minutes.`);
      }

      // Check if HR is active
      if (!hr.isActive) {
        throw new Error('Your account has been deactivated. Please contact your administrator.');
      }

      // Check if HR has completed registration
      if (!hr.isRegistered) {
        throw new Error('Registration not completed. Please complete your registration first.');
      }

      // Check password
      const isPasswordMatch = await hr.comparePassword(password);
      if (!isPasswordMatch) {
        // Increment failed login attempts
        hr.incrementFailedLoginAttempts();
        await hr.save();
        
        const remainingAttempts = 5 - hr.failedLoginAttempts;
        if (remainingAttempts > 0) {
          throw new Error(`Invalid email or password. ${remainingAttempts} attempts remaining.`);
        } else {
          throw new Error('Account locked due to multiple failed attempts. Please try again in 30 minutes.');
        }
      }

      // Reset failed login attempts on successful login
      hr.resetFailedLoginAttempts();
      hr.lastLogin = new Date();
      await hr.save();

      // Generate token
      const token = hr.generateAuthToken();

      // Remove password from response
      hr.password = undefined;

      // Ensure Super Admin HR has all permissions
      const processedHR = ensureSuperAdminHasAllPermissions(hr);

      return {
        success: true,
        message: 'Login successful',
        data: {
          hr: processedHR,
          token,
          expiresIn: config.JWT_EXPIRE
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Complete HR registration with password setup
  async completeRegistration(token, password) {
    try {
      // Find HR by registration token
      const hr = await HR.findOne({ 
        registrationToken: token,
        registrationTokenExpiry: { $gt: new Date() },
        isRegistered: false
      }).select('+password');

      if (!hr) {
        throw new Error('Invalid or expired registration token');
      }

      // Validate password strength
      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }

      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(password)) {
        throw new Error('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character');
      }

      if (password.length > 128) {
        throw new Error('Password is too long (maximum 128 characters)');
      }

      if (/(.)\1{3,}/.test(password)) {
        throw new Error('Password cannot contain more than 3 consecutive identical characters');
      }

      if (/^(.)\1+$/.test(password)) {
        throw new Error('Password cannot be all identical characters');
      }

      // Ensure required fields are set
      if (!hr.department) {
        hr.department = 'Human Resources';
      }
      if (!hr.position) {
        hr.position = 'HR Manager';
      }
      if (!hr.employeeId) {
        hr.employeeId = `HR${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      }

      // Update password and mark as registered
      hr.password = password;
      hr.isRegistered = true;
      hr.registrationToken = undefined; // Use undefined to unset the field
      hr.registrationTokenExpiry = undefined; // Use undefined to unset the field
      hr.updatedAt = new Date();

      await hr.save();

      // Generate auth token
      const authToken = hr.generateAuthToken();

      // Remove password from response
      hr.password = undefined;

      return {
        success: true,
        message: 'Registration completed successfully',
        data: {
          hr,
          token: authToken,
          expiresIn: config.JWT_EXPIRE
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Verify registration token
  async verifyRegistrationToken(token) {
    try {
      const hr = await HR.findOne({ 
        registrationToken: token,
        registrationTokenExpiry: { $gt: new Date() },
        isRegistered: false
      })
      .populate('companies', 'name industry location employees foundedYear description')
      .select('firstName lastName email phone department position employeeId createdAt registrationTokenExpiry companies');

      if (!hr) {
        throw new Error('Invalid or expired registration token');
      }

      return {
        success: true,
        message: 'Token is valid',
        data: {
          firstName: hr.firstName,
          lastName: hr.lastName,
          email: hr.email,
          phone: hr.phone,
          department: hr.department,
          position: hr.position,
          employeeId: hr.employeeId,
          createdAt: hr.createdAt,
          registrationTokenExpiry: hr.registrationTokenExpiry,
          assignedCompanies: hr.companies || []
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get HR Profile
  async getProfile(hrId) {
    try {
      const hr = await HR.findById(hrId)
        .populate('companies', 'name industry location')
        .select('-password');

      if (!hr) {
        throw new Error('HR not found');
      }

      return {
        success: true,
        message: 'Profile retrieved successfully',
        data: {
          hr
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Update HR Profile
  async updateProfile(hrId, updateData) {
    try {
      const allowedUpdates = ['firstName', 'lastName', 'phone', 'department', 'position'];
      const updates = {};

      // Only allow specific fields to be updated
      allowedUpdates.forEach(field => {
        if (updateData[field] !== undefined) {
          updates[field] = updateData[field];
        }
      });

      updates.updatedAt = new Date();

      const hr = await HR.findByIdAndUpdate(
        hrId,
        updates,
        { new: true, runValidators: true }
      ).populate('companies', 'name industry location')
      .select('-password');

      if (!hr) {
        throw new Error('HR not found');
      }

      return {
        success: true,
        message: 'Profile updated successfully',
        data: {
          hr
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Change Password
  async changePassword(hrId, currentPassword, newPassword) {
    try {
      const hr = await HR.findById(hrId).select('+password');
      
      if (!hr) {
        throw new Error('HR not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await hr.comparePassword(currentPassword);
      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Update password
      hr.password = newPassword;
      hr.lastPasswordChange = new Date();
      hr.updatedAt = new Date();

      await hr.save();

      return {
        success: true,
        message: 'Password changed successfully'
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Verify token
  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET);
      
      const hr = await HR.findById(decoded.id)
        .populate('companies', 'name industry location')
        .select('-password');

      if (!hr) {
        throw new Error('Invalid token');
      }

      if (!hr.isActive) {
        throw new Error('Account is inactive');
      }

      // Ensure Super Admin HR has all permissions
      const processedHR = ensureSuperAdminHasAllPermissions(hr);

      return {
        success: true,
        message: 'Token is valid',
        data: processedHR
      };
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  // Get HR Dashboard Data
  async getDashboardData(hrId) {
    try {
      const hr = await HR.findById(hrId)
        .populate('companies', 'name industry location')
        .select('-password');

      if (!hr) {
        throw new Error('HR personnel not found');
      }

      // Get basic dashboard stats
      const dashboardData = {
        hr,
        stats: {
          totalEmployees: 0,
          activeEmployees: 0,
          pendingLeaves: 0,
          todayAttendance: 0
        }
      };

      return {
        success: true,
        message: 'Dashboard data retrieved successfully',
        data: dashboardData
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get HR companies for selection
  async getHRCompanies(hrId) {
    try {
      const hr = await HR.findById(hrId)
        .populate('companies', 'name industry location logo')
        .select('-password');

      if (!hr) {
        throw new Error('HR personnel not found');
      }

      if (!hr.companies || hr.companies.length === 0) {
        throw new Error('No companies assigned to this HR personnel');
      }

      return {
        success: true,
        message: 'Companies retrieved successfully',
        data: {
          companies: hr.companies,
          hrRole: hr.hrRole, // Include HR role for frontend decisions
          permissions: hr.permissions
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Select company for HR session
  async selectCompany(hrId, companyId) {
    try {
      const hr = await HR.findById(hrId)
        .populate('companies', 'name industry location logo')
        .select('-password');

      if (!hr) {
        throw new Error('HR personnel not found');
      }

      // Check if HR has access to this company
      const hasAccess = hr.companies.some(company => 
        company._id.toString() === companyId
      );

      if (!hasAccess) {
        throw new Error('Access denied. You do not have access to this company');
      }

      const selectedCompany = hr.companies.find(company => 
        company._id.toString() === companyId
      );

      // Generate new token with selected company info
      const token = jwt.sign(
        { 
          id: hr._id, 
          email: hr.email, 
          role: 'hr',
          hrRole: hr.hrRole,
          companies: hr.companies,
          selectedCompany: selectedCompany
        },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRE }
      );

      return {
        success: true,
        message: 'Company selected successfully',
        data: {
          selectedCompany,
          token,
          hrRole: hr.hrRole,
          permissions: hr.permissions
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Forgot Password - Request password reset
  async forgotPassword(email) {
    try {
      // Find HR by email
      const hr = await HR.findOne({ 
        email: email.toLowerCase(),
        isRegistered: true,
        isActive: true
      });

      // Always return success message even if HR not found (security best practice)
      // This prevents email enumeration attacks
      if (!hr) {
        return {
          success: true,
          message: 'If an account exists with this email, a password reset link has been sent.'
        };
      }

      // Check if account is locked
      if (hr.isAccountLocked()) {
        throw new Error('Your account is temporarily locked. Please try again later.');
      }

      // Generate password reset token
      const resetToken = hr.generatePasswordResetToken();
      await hr.save();

      // Send password reset email
      try {
        await emailService.sendHRPasswordResetEmail({
          email: hr.email,
          firstName: hr.firstName,
          lastName: hr.lastName
        }, resetToken);
      } catch (emailError) {
        // Log email error but don't expose it to user
        console.error('Failed to send password reset email:', emailError);
        // Still return success to prevent email enumeration
      }

      return {
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.',
        data: {
          // Only include this in development for testing
          ...(process.env.NODE_ENV === 'development' && { 
            resetToken,
            expiresIn: '1 hour'
          })
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Verify password reset token
  async verifyPasswordResetToken(token) {
    try {
      const hr = await HR.findOne({
        passwordResetToken: token,
        passwordResetTokenExpiry: { $gt: new Date() },
        isRegistered: true,
        isActive: true
      }).select('firstName lastName email passwordResetTokenExpiry');

      if (!hr) {
        throw new Error('Invalid or expired password reset token');
      }

      return {
        success: true,
        message: 'Token is valid',
        data: {
          email: hr.email,
          firstName: hr.firstName,
          lastName: hr.lastName,
          expiresAt: hr.passwordResetTokenExpiry
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Reset Password - Complete password reset
  async resetPassword(token, newPassword) {
    try {
      // Find HR by reset token
      const hr = await HR.findOne({
        passwordResetToken: token,
        passwordResetTokenExpiry: { $gt: new Date() },
        isRegistered: true,
        isActive: true
      }).select('+password');

      if (!hr) {
        throw new Error('Invalid or expired password reset token');
      }

      // Validate new password strength
      if (newPassword.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }

      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(newPassword)) {
        throw new Error('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character');
      }

      if (newPassword.length > 128) {
        throw new Error('Password is too long (maximum 128 characters)');
      }

      if (/(.)\1{3,}/.test(newPassword)) {
        throw new Error('Password cannot contain more than 3 consecutive identical characters');
      }

      if (/^(.)\1+$/.test(newPassword)) {
        throw new Error('Password cannot be all identical characters');
      }

      // Check if new password is different from old password
      const isSamePassword = await hr.comparePassword(newPassword);
      if (isSamePassword) {
        throw new Error('New password must be different from your current password');
      }

      // Update password and clear reset token
      hr.password = newPassword;
      hr.clearPasswordResetToken();
      hr.lastPasswordChange = new Date();
      hr.resetFailedLoginAttempts(); // Reset any failed login attempts
      hr.updatedAt = new Date();

      await hr.save();

      return {
        success: true,
        message: 'Password has been reset successfully. You can now login with your new password.'
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }
}

module.exports = new HRAuthService(); 