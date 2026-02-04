const Admin = require('../../models/AdminModel');
const AdminRegistration = require('../../models/AdminRegistrationModel');
const crypto = require('crypto');
const config = require('../../config/config');

class AdminManagementService {
  // Get all admins
  async getAllAdmins(page = 1, limit = 10, search = '') {
    try {
      const skip = (page - 1) * limit;
      
      // Build search query
      let searchQuery = {};
      if (search) {
        searchQuery = {
          $or: [
            { firstName: { $regex: search, $options: 'i' } },
            { lastName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        };
      }

      // Get admins with pagination
      const admins = await Admin.find(searchQuery)
        .populate('createdBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Admin.countDocuments(searchQuery);

      return {
        success: true,
        message: 'Admins retrieved successfully',
        data: {
          admins,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit
          }
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get admin by ID
  async getAdminById(adminId) {
    try {
      const admin = await Admin.findById(adminId)
        .populate('createdBy', 'firstName lastName email');
      
      if (!admin) {
        throw new Error('Admin not found');
      }

      return {
        success: true,
        message: 'Admin retrieved successfully',
        data: admin
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Create new admin (for registration)
  async createNewAdmin(adminData, createdBy) {
    try {
      // Check if admin already exists
      const existingAdmin = await Admin.findOne({ email: adminData.email });
      if (existingAdmin) {
        throw new Error('Admin with this email already exists');
      }

      // Check if there's a pending registration
      const existingRegistration = await AdminRegistration.findOne({ 
        email: adminData.email, 
        isUsed: false 
      });
      if (existingRegistration) {
        throw new Error('Registration already pending for this email');
      }

      // Generate registration token
      const registrationToken = crypto.randomBytes(32).toString('hex');
      const registrationTokenExpiry = new Date(Date.now() + config.REGISTRATION_LINK_EXPIRY * 60 * 60 * 1000);

      // Create registration record
      const newRegistration = new AdminRegistration({
        email: adminData.email,
        firstName: adminData.firstName,
        lastName: adminData.lastName,
        role: adminData.role || 'admin',
        registrationToken,
        registrationTokenExpiry,
        createdBy
      });

      await newRegistration.save();

      // Create registration link
      const registrationLink = `${config.FRONTEND_URL}/admin/register/${registrationToken}`;

      // Get the name of the admin who created this invitation
      let createdByName = 'System Administrator';
      try {
        const creator = await Admin.findById(createdBy);
        if (creator) {
          createdByName = `${creator.firstName} ${creator.lastName}`;
        }
      } catch (error) {
        console.log('Could not fetch creator details, using default name');
      }

      // Send registration email
      let emailSent = false;
      try {
        const emailService = require('../../utils/emailService');
        await emailService.sendAdminRegistrationEmail(
          {
            email: adminData.email,
            firstName: adminData.firstName,
            lastName: adminData.lastName,
            role: adminData.role || 'admin'
          },
          registrationLink,
          createdByName
        );
        emailSent = true;
        console.log(`✅ Admin registration email sent successfully to ${adminData.email}`);
      } catch (emailError) {
        console.error('❌ Failed to send admin registration email:', emailError.message);
        console.error('   This is a non-critical error - admin creation will still proceed');
        console.error('   Please check SES configuration and network connectivity');
        // Don't fail the entire operation if email fails
      }

      return {
        success: true,
        message: emailSent 
          ? 'New admin created successfully. Registration email sent.' 
          : 'New admin created successfully. Registration link generated. (Email sending failed)',
        data: {
          registration: newRegistration,
          registrationLink,
          emailSent
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Complete admin registration
  async completeAdminRegistration(token, password) {
    try {
      // Find registration record
      const registration = await AdminRegistration.findOne({
        registrationToken: token,
        isUsed: false
      });

      if (!registration) {
        throw new Error('Invalid or expired registration token');
      }

      // Check if token is expired
      if (registration.isTokenExpired()) {
        throw new Error('Registration token has expired');
      }

      // Create admin
      const newAdmin = new Admin({
        firstName: registration.firstName,
        lastName: registration.lastName,
        email: registration.email,
        password,
        role: registration.role,
        isRegistered: true,
        createdBy: registration.createdBy
      });

      await newAdmin.save();

      // Mark registration as used
      registration.isUsed = true;
      registration.adminId = newAdmin._id;
      registration.registeredAt = new Date();
      await registration.save();

      // Generate token for immediate login
      const authToken = newAdmin.generateAuthToken();

      return {
        success: true,
        message: 'Registration completed successfully',
        data: {
          admin: newAdmin,
          token: authToken,
          expiresIn: config.JWT_EXPIRE
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Update admin
  async updateAdmin(adminId, updateData, updatedBy) {
    try {
      const admin = await Admin.findById(adminId);
      
      if (!admin) {
        throw new Error('Admin not found');
      }

      // Check if email is being updated and if it already exists
      if (updateData.email && updateData.email !== admin.email) {
        const existingAdmin = await Admin.findOne({ email: updateData.email });
        if (existingAdmin) {
          throw new Error('Email already exists');
        }
      }

      // Update admin
      Object.assign(admin, updateData);
      await admin.save();

      return {
        success: true,
        message: 'Admin updated successfully',
        data: admin
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Deactivate admin
  async deactivateAdmin(adminId, deactivatedBy) {
    try {
      const admin = await Admin.findById(adminId);
      
      if (!admin) {
        throw new Error('Admin not found');
      }

      // Don't allow deactivating super admin
      if (admin.role === 'super_admin') {
        throw new Error('Cannot deactivate super admin');
      }

      admin.isActive = false;
      await admin.save();

      return {
        success: true,
        message: 'Admin deactivated successfully',
        data: admin
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Activate admin
  async activateAdmin(adminId, activatedBy) {
    try {
      const admin = await Admin.findById(adminId);
      
      if (!admin) {
        throw new Error('Admin not found');
      }

      admin.isActive = true;
      await admin.save();

      return {
        success: true,
        message: 'Admin activated successfully',
        data: admin
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get registration status
  async getRegistrationStatus(token) {
    try {
      const registration = await AdminRegistration.findOne({
        registrationToken: token,
        isUsed: false
      });

      if (!registration) {
        throw new Error('Invalid registration token');
      }

      if (registration.isTokenExpired()) {
        throw new Error('Registration token has expired');
      }

      return {
        success: true,
        message: 'Registration token is valid',
        data: {
          firstName: registration.firstName,
          lastName: registration.lastName,
          email: registration.email,
          role: registration.role
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get pending registrations
  async getPendingRegistrations(page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      
      const registrations = await AdminRegistration.find({ isUsed: false })
        .populate('createdBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      // Add registration links for each registration
      const registrationsWithLinks = registrations.map(registration => {
        const registrationObj = registration.toObject();
        registrationObj.registrationLink = registration.getRegistrationLink(config.FRONTEND_URL);
        return registrationObj;
      });

      const total = await AdminRegistration.countDocuments({ isUsed: false });

      return {
        success: true,
        message: 'Pending registrations retrieved successfully',
        data: {
          registrations: registrationsWithLinks,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit
          }
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Regenerate registration token and send new email
  async regenerateRegistrationToken(registrationId, regeneratedBy) {
    try {
      const registration = await AdminRegistration.findById(registrationId);
      
      if (!registration) {
        throw new Error('Registration not found');
      }

      if (registration.isUsed) {
        throw new Error('Registration has already been completed');
      }

      // Generate new registration token
      const newRegistrationToken = crypto.randomBytes(32).toString('hex');
      const newRegistrationTokenExpiry = new Date(Date.now() + config.REGISTRATION_LINK_EXPIRY * 60 * 60 * 1000);

      // Update registration with new token
      registration.registrationToken = newRegistrationToken;
      registration.registrationTokenExpiry = newRegistrationTokenExpiry;
      registration.updatedAt = new Date();
      await registration.save();

      // Create new registration link
      const registrationLink = `${config.FRONTEND_URL}/admin/register/${newRegistrationToken}`;

      // Get the name of the admin who regenerated this token
      let regeneratedByName = 'System Administrator';
      try {
        const regenerator = await Admin.findById(regeneratedBy);
        if (regenerator) {
          regeneratedByName = `${regenerator.firstName} ${regenerator.lastName}`;
        }
      } catch (error) {
        console.log('Could not fetch regenerator details, using default name');
      }

      // Send new registration email
      let emailSent = false;
      try {
        const emailService = require('../../utils/emailService');
        await emailService.sendAdminRegistrationEmail(
          {
            email: registration.email,
            firstName: registration.firstName,
            lastName: registration.lastName,
            role: registration.role
          },
          registrationLink,
          regeneratedByName
        );
        emailSent = true;
        console.log(`✅ Admin registration email resent successfully to ${registration.email}`);
      } catch (emailError) {
        console.error('❌ Failed to send admin registration email:', emailError.message);
        console.error('   This is a non-critical error - token regeneration will still proceed');
        console.error('   Please check SES configuration and network connectivity');
        // Don't fail the entire operation if email fails
      }

      return {
        success: true,
        message: emailSent 
          ? 'Registration token regenerated successfully. New email sent.' 
          : 'Registration token regenerated successfully. New link generated. (Email sending failed)',
        data: {
          registration: registration,
          registrationLink,
          emailSent
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Delete pending registration
  async deletePendingRegistration(registrationId, deletedBy) {
    try {
      const registration = await AdminRegistration.findById(registrationId);
      
      if (!registration) {
        throw new Error('Registration not found');
      }

      if (registration.isUsed) {
        throw new Error('Cannot delete completed registration');
      }

      await AdminRegistration.findByIdAndDelete(registrationId);

      return {
        success: true,
        message: 'Pending registration deleted successfully',
        data: {
          deletedRegistrationId: registrationId
        }
      };
    } catch (error) {
      throw new Error(error.message);
    }
  }
}

module.exports = new AdminManagementService(); 