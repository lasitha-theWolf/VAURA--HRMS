const HR = require('../../models/HRModel');
const HRRegistration = require('../../models/HRRegistrationModel');
const Company = require('../../models/CompanyModel');
const crypto = require('crypto');
const mongoose = require('mongoose');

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

class HRManagementService {
  // Get all HR personnel with company filtering
  async getAllHRPersonnel(hrId, page = 1, limit = 10, search = '') {
    try {
      const skip = (page - 1) * limit;
      
      // Get the requesting HR user to filter by their companies
      const requestingHR = await HR.findById(hrId).populate('companies');
      if (!requestingHR) {
        throw new Error('HR user not found');
      }

      // Build search query with company filtering
      let searchQuery = {
        companies: { $in: requestingHR.companies.map(c => c._id) }
      };
      
      if (search) {
        searchQuery.$and = [
          { companies: { $in: requestingHR.companies.map(c => c._id) } },
          {
            $or: [
              { firstName: { $regex: search, $options: 'i' } },
              { lastName: { $regex: search, $options: 'i' } },
              { email: { $regex: search, $options: 'i' } },
              { employeeId: { $regex: search, $options: 'i' } }
            ]
          }
        ];
        delete searchQuery.companies;
      }

      // Use lean() for better performance and only select needed fields
      const hrPersonnel = await HR.find(searchQuery, {
        password: 0,
        registrationToken: 0,
        accountLockoutUntil: 0,
        failedLoginAttempts: 0
      })
        .populate('companies', 'name industry location')
        .populate('createdBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await HR.countDocuments(searchQuery);

      return {
        success: true,
        data: {
          hrPersonnel,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalCount: total,
            limit
          }
        }
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get HR statistics
  async getHRStatistics(hrId) {
    try {
      // Get the requesting HR user to filter by their companies
      const requestingHR = await HR.findById(hrId).populate('companies');
      if (!requestingHR) {
        throw new Error('HR user not found');
      }

      const companyIds = requestingHR.companies.map(c => c._id);

      // Get statistics for HR users in the same companies
      const totalHR = await HR.countDocuments({ companies: { $in: companyIds } });
      const activeHR = await HR.countDocuments({ 
        companies: { $in: companyIds },
        isActive: true 
      });
      const inactiveHR = await HR.countDocuments({ 
        companies: { $in: companyIds },
        isActive: false 
      });
      const pendingRegistrations = await HRRegistration.countDocuments({ 
        status: 'pending' 
      });

      return {
        success: true,
        data: {
          totalHR,
          activeHR,
          inactiveHR,
          pendingRegistrations
        }
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get HR personnel by company (for Super Admin HR)
  async getHRByCompany(companyId, superAdminHRId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      
      // Verify that the requesting user is Super Admin HR for this company
      const superAdminHR = await HR.findById(superAdminHRId);
      if (!superAdminHR || superAdminHR.hrRole !== 'super_admin_hr') {
        throw new Error('Only Super Admin HR can view HR personnel');
      }

      // Check if Super Admin HR has access to this company
      // Convert both to strings for comparison
      const hasAccess = superAdminHR.companies.some(company => 
        company.toString() === companyId.toString()
      );

      if (!hasAccess) {
        console.log('Access check failed:', {
          requestedCompanyId: companyId,
          hrCompanies: superAdminHR.companies.map(c => c.toString()),
          hrId: superAdminHRId
        });
        throw new Error('Access denied. You do not have access to this company');
      }

      const hrPersonnel = await HR.find({
        companies: companyId,
        _id: { $ne: superAdminHRId } // Exclude the Super Admin HR themselves
      }, {
        password: 0,
        registrationToken: 0,
        accountLockoutUntil: 0,
        failedLoginAttempts: 0
      })
        .populate('companies', 'name industry location')
        .populate('createdBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await HR.countDocuments({
        companies: companyId,
        _id: { $ne: superAdminHRId }
      });

      // Ensure Super Admin HR users have all permissions
      const processedHRPersonnel = hrPersonnel.map(hr => ensureSuperAdminHasAllPermissions(hr));

      return {
        success: true,
        data: {
          hrPersonnel: processedHRPersonnel,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalCount: total,
            limit
          }
        }
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get HR personnel for a specific company (for regular HR users)
  async getHRByCompanyForRegularHR(companyId, hrId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      
      // Get the requesting HR user to verify access
      const requestingHR = await HR.findById(hrId);
      if (!requestingHR) {
        throw new Error('HR user not found');
      }

      // Check if HR has access to this company
      const hasAccess = requestingHR.companies.some(company => 
        company.toString() === companyId.toString()
      );

      if (!hasAccess) {
        throw new Error('Access denied. You do not have access to this company');
      }

      const hrPersonnel = await HR.find({
        companies: companyId
      }, {
        password: 0,
        registrationToken: 0,
        accountLockoutUntil: 0,
        failedLoginAttempts: 0
      })
        .populate('companies', 'name industry location')
        .populate('createdBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await HR.countDocuments({
        companies: companyId
      });

      return {
        success: true,
        data: {
          hrPersonnel,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalCount: total,
            limit
          }
        }
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Create new HR user by Super Admin HR
  async createHRUser(hrData, createdByHRId, selectedCompanyId) {
    try {
      // Verify that the creator is Super Admin HR
      const creatorHR = await HR.findById(createdByHRId)
        .populate('companies', 'name');
      
      if (!creatorHR || creatorHR.hrRole !== 'super_admin_hr') {
        throw new Error('Only Super Admin HR can create new HR users');
      }

      // Check if creator has access to the selected company
      const hasAccess = creatorHR.companies.some(company => 
        company._id.toString() === selectedCompanyId
      );

      if (!hasAccess) {
        throw new Error('Access denied. You cannot create HR users for this company');
      }

      // Verify the company exists and is approved
      const company = await Company.findOne({
        _id: selectedCompanyId,
        status: 'approved'
      });

      if (!company) {
        throw new Error('Company not found or not approved');
      }

      // Check if HR with this email already exists
      const existingHR = await HR.findOne({ email: hrData.email });
      if (existingHR) {
        throw new Error('HR user with this email already exists');
      }

      // Generate unique employee ID
      const employeeId = `HR${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      // Generate registration token for password setup
      const setupToken = crypto.randomBytes(32).toString('hex');

      // Create new HR user (assigned to the selected company only) - without password initially
      const newHR = new HR({
        firstName: hrData.firstName,
        lastName: hrData.lastName,
        email: hrData.email,
        phone: hrData.phone,
        department: hrData.department || 'Human Resources',
        position: hrData.position || 'HR Officer',
        employeeId: employeeId,
        companies: [selectedCompanyId], // Assign only to the selected company
        hrRole: 'regular_hr', // New HR users are always regular HR
        permissions: {
          canViewAllEmployees: hrData.permissions?.canViewAllEmployees ?? true,
          canManageEmployees: hrData.permissions?.canManageEmployees ?? true,
          canViewReports: hrData.permissions?.canViewReports ?? true,
          canManageAttendance: hrData.permissions?.canManageAttendance ?? true,
          canManageLeave: hrData.permissions?.canManageLeave ?? true,
          canManagePayroll: hrData.permissions?.canManagePayroll ?? false,
          canViewPayroll: hrData.permissions?.canViewPayroll ?? false,
          canManagePerformance: hrData.permissions?.canManagePerformance ?? false,
          canViewPerformance: hrData.permissions?.canViewPerformance ?? false,
          canManageRecruitment: hrData.permissions?.canManageRecruitment ?? false,
          canViewRecruitment: hrData.permissions?.canViewRecruitment ?? false,
          // HR Management permissions removed - only Super Admin HR role can manage HR users
        },
        isActive: true,
        isRegistered: false, // Will be set to true after password setup
        registrationToken: setupToken,
        registrationTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        createdBy: createdByHRId, // Created by Super Admin HR, not system admin
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await newHR.save();

      // Send email with password setup link
      try {
        const emailService = require('../../utils/emailService');
        await emailService.sendHRAccountSetupEmail(
          {
            email: newHR.email,
            firstName: newHR.firstName,
            lastName: newHR.lastName
          },
          setupToken,
          {
            companyName: company.name,
            createdBy: creatorHR.firstName + ' ' + creatorHR.lastName
          }
        );
      } catch (emailError) {
        console.error('Failed to send setup email:', emailError);
        // Don't fail the HR creation if email fails
      }

      return {
        success: true,
        message: 'HR user created successfully. Password setup email has been sent.',
        data: {
          hrId: newHR._id,
          employeeId: newHR.employeeId,
          email: newHR.email,
          company: company.name,
          setupToken: setupToken // For testing purposes - remove in production
        }
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Update HR user by Super Admin HR
  async updateHRUser(hrId, updateData, updatedByHRId, selectedCompanyId) {
    try {
      // Verify that the updater is Super Admin HR
      const updaterHR = await HR.findById(updatedByHRId);
      
      if (!updaterHR || updaterHR.hrRole !== 'super_admin_hr') {
        throw new Error('Only Super Admin HR can update HR users');
      }

      // Check if updater has access to the selected company
      const hasAccess = updaterHR.companies.some(company => 
        company.toString() === selectedCompanyId
      );

      if (!hasAccess) {
        throw new Error('Access denied. You cannot update HR users for this company');
      }

      // Find the HR user to update
      const hrToUpdate = await HR.findById(hrId);
      if (!hrToUpdate) {
        throw new Error('HR user not found');
      }

      // Check if the HR user belongs to the selected company
      const hrHasCompanyAccess = hrToUpdate.companies.some(company => 
        company.toString() === selectedCompanyId
      );

      if (!hrHasCompanyAccess) {
        throw new Error('HR user does not belong to the selected company');
      }

      // Prevent Super Admin HR from updating another Super Admin HR
      if (hrToUpdate.hrRole === 'super_admin_hr' && hrToUpdate._id.toString() !== updatedByHRId) {
        throw new Error('Cannot update another Super Admin HR');
      }

      // Update allowed fields only
      const allowedUpdates = [
        'firstName', 'lastName', 'phone', 'department', 'position', 'isActive'
      ];

      const updates = {};
      allowedUpdates.forEach(field => {
        if (updateData[field] !== undefined) {
          updates[field] = updateData[field];
        }
      });

      // Handle permissions update for regular HR only
      if (hrToUpdate.hrRole === 'regular_hr' && updateData.permissions) {
        updates['permissions'] = {
          ...hrToUpdate.permissions,
          canViewAllEmployees: updateData.permissions.canViewAllEmployees ?? hrToUpdate.permissions.canViewAllEmployees,
          canManageEmployees: updateData.permissions.canManageEmployees ?? hrToUpdate.permissions.canManageEmployees,
          canViewReports: updateData.permissions.canViewReports ?? hrToUpdate.permissions.canViewReports,
          canManageAttendance: updateData.permissions.canManageAttendance ?? hrToUpdate.permissions.canManageAttendance,
          canManageLeave: updateData.permissions.canManageLeave ?? hrToUpdate.permissions.canManageLeave,
          canManagePayroll: updateData.permissions.canManagePayroll ?? hrToUpdate.permissions.canManagePayroll,
          canViewPayroll: updateData.permissions.canViewPayroll ?? hrToUpdate.permissions.canViewPayroll,
          canManagePerformance: updateData.permissions.canManagePerformance ?? hrToUpdate.permissions.canManagePerformance,
          canViewPerformance: updateData.permissions.canViewPerformance ?? hrToUpdate.permissions.canViewPerformance,
          canManageRecruitment: updateData.permissions.canManageRecruitment ?? hrToUpdate.permissions.canManageRecruitment,
          canViewRecruitment: updateData.permissions.canViewRecruitment ?? hrToUpdate.permissions.canViewRecruitment,
          // HR Management permissions removed - only Super Admin HR role can manage HR users
        };
      }

      updates.updatedAt = new Date();

      const updatedHR = await HR.findByIdAndUpdate(
        hrId,
        updates,
        { new: true, runValidators: true }
      ).populate('companies', 'name industry location');

      return {
        success: true,
        message: 'HR user updated successfully',
        data: updatedHR
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Delete/Deactivate HR user by Super Admin HR
  async deactivateHRUser(hrId, deactivatedByHRId, selectedCompanyId) {
    try {
      // Verify that the deactivator is Super Admin HR
      const deactivatorHR = await HR.findById(deactivatedByHRId);
      
      if (!deactivatorHR || deactivatorHR.hrRole !== 'super_admin_hr') {
        throw new Error('Only Super Admin HR can deactivate HR users');
      }

      // Check if deactivator has access to the selected company
      const hasAccess = deactivatorHR.companies.some(company => 
        company.toString() === selectedCompanyId
      );

      if (!hasAccess) {
        throw new Error('Access denied. You cannot deactivate HR users for this company');
      }

      // Find the HR user to deactivate
      const hrToDeactivate = await HR.findById(hrId);
      if (!hrToDeactivate) {
        throw new Error('HR user not found');
      }

      // Check if the HR user belongs to the selected company
      const hrHasCompanyAccess = hrToDeactivate.companies.some(company => 
        company.toString() === selectedCompanyId
      );

      if (!hrHasCompanyAccess) {
        throw new Error('HR user does not belong to the selected company');
      }

      // Prevent Super Admin HR from deactivating themselves
      if (hrToDeactivate._id.toString() === deactivatedByHRId) {
        throw new Error('Cannot deactivate yourself');
      }

      // Prevent Super Admin HR from deactivating another Super Admin HR
      if (hrToDeactivate.hrRole === 'super_admin_hr') {
        throw new Error('Cannot deactivate another Super Admin HR');
      }

      // Deactivate the HR user
      hrToDeactivate.isActive = false;
      hrToDeactivate.updatedAt = new Date();
      await hrToDeactivate.save();

      return {
        success: true,
        message: 'HR user deactivated successfully',
        data: {
          hrId: hrToDeactivate._id,
          email: hrToDeactivate.email,
          name: `${hrToDeactivate.firstName} ${hrToDeactivate.lastName}`
        }
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Get HR registrations that need approval
  async getPendingRegistrations(hrId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      
      const registrations = await HRRegistration.find({ status: 'pending' })
        .populate('assignedBy', 'firstName lastName email')
        .populate('assignedCompanies', 'name industry companySize color')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await HRRegistration.countDocuments({ status: 'pending' });

      return {
        success: true,
        data: {
          registrations,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalCount: total,
            limit
          }
        }
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Create HR account from approved registration with assigned companies
  async createHRFromRegistration(registrationId, assignedCompanyIds, adminId) {
    try {
      const registration = await HRRegistration.findById(registrationId);
      if (!registration) {
        throw new Error('Registration not found');
      }

      if (registration.status !== 'approved') {
        throw new Error('Registration must be approved before creating HR account');
      }

      if (registration.hrId) {
        throw new Error('HR account already exists for this registration');
      }

      // Verify all assigned companies are approved
      const assignedCompanies = await Company.find({ 
        _id: { $in: assignedCompanyIds },
        status: 'approved'
      });

      if (assignedCompanies.length !== assignedCompanyIds.length) {
        throw new Error('All assigned companies must be approved');
      }

      // Create HR account
      const hr = new HR({
        firstName: registration.firstName,
        lastName: registration.lastName,
        email: registration.email,
        password: registration.password,
        phone: registration.phone,
        companies: assignedCompanyIds,
        permissions: registration.permissions || [],
        isActive: true,
        isRegistered: true,
        createdBy: adminId,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await hr.save();

      // Update registration with HR ID and mark as completed
      registration.hrId = hr._id;
      registration.status = 'completed';
      registration.updatedAt = new Date();
      await registration.save();

      return {
        success: true,
        message: 'HR account created successfully',
        data: {
          hrId: hr._id,
          registrationId: registration._id,
          assignedCompanies: assignedCompanies.length
        }
      };

    } catch (error) {
      throw new Error(error.message);
    }
  }
}

module.exports = new HRManagementService(); 