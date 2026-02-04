const HR = require('../../models/HRModel');
const HRRegistration = require('../../models/HRRegistrationModel');
const Company = require('../../models/CompanyModel');
const SystemAdmin = require('../../models/AdminModel');

// Get HR statistics
const getHRStatistics = async () => {
  try {
    const totalHR = await HR.countDocuments();
    const activeHR = await HR.countDocuments({ isActive: true });
    const inactiveHR = await HR.countDocuments({ isActive: false });
    const pendingRegistrations = await HR.countDocuments({ isRegistered: false });

    return {
      totalHR,
      activeHR,
      inactiveHR,
      pendingRegistrations
    };
  } catch (error) {
    throw new Error(error.message);
  }
};

// Get all HR personnel
const getAllHRPersonnel = async (page = 1, limit = 10, search = '') => {
  try {
    const skip = (page - 1) * limit;
    
    let query = {};
    if (search) {
      query = {
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const hrPersonnel = await HR.find(query)
      .populate('companies', 'name industry location')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await HR.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    return {
      hrPersonnel,
      pagination: {
        current: page,
        pages: totalPages,
        total,
        limit
      }
    };
  } catch (error) {
    throw new Error(error.message);
  }
};

// Get HR by ID
const getHRById = async (hrId) => {
  try {
    const hr = await HR.findById(hrId).populate('companies', 'name industry location');
    
    if (!hr) {
      throw new Error('HR personnel not found');
    }

    return hr;
  } catch (error) {
    throw new Error(error.message);
  }
};



// Update HR personnel
const updateHRPersonnel = async (hrId, updateData) => {
  try {
    // First, get the existing HR to check their role
    const existingHR = await HR.findById(hrId);
    
    if (!existingHR) {
      throw new Error('HR personnel not found');
    }

    // Block company assignment changes for regular_hr
    if (existingHR.hrRole === 'regular_hr' && updateData.companies) {
      throw new Error('Cannot modify company assignments for Regular HR. Only Super Admin HR can have their companies changed.');
    }

    // Allow company changes only for super_admin_hr
    if (existingHR.hrRole !== 'super_admin_hr' && updateData.companies) {
      // Remove companies from update data if not super admin
      delete updateData.companies;
    }

    const hr = await HR.findByIdAndUpdate(hrId, updateData, { new: true })
      .populate('companies', 'name industry location');
    
    if (!hr) {
      throw new Error('HR personnel not found');
    }

    return hr;
  } catch (error) {
    throw new Error(error.message);
  }
};

// Activate HR personnel
const activateHR = async (hrId) => {
  try {
    const hr = await HR.findByIdAndUpdate(hrId, { isActive: true }, { new: true })
      .populate('companies', 'name industry location');
    
    if (!hr) {
      throw new Error('HR personnel not found');
    }

    return hr;
  } catch (error) {
    throw new Error(error.message);
  }
};

// Deactivate HR personnel
const deactivateHR = async (hrId) => {
  try {
    const hr = await HR.findByIdAndUpdate(hrId, { isActive: false }, { new: true })
      .populate('companies', 'name industry location');
    
    if (!hr) {
      throw new Error('HR personnel not found');
    }

    return hr;
  } catch (error) {
    throw new Error(error.message);
  }
};

// Get pending HR registrations
const getPendingHRRegistrations = async (page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;
    
    const pendingRegistrations = await HR.find({ isRegistered: false })
      .populate('company', 'name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await HR.countDocuments({ isRegistered: false });
    const totalPages = Math.ceil(total / limit);

    return {
      registrations: pendingRegistrations,
      pagination: {
        current: page,
        pages: totalPages,
        total,
        limit
      }
    };
  } catch (error) {
    throw new Error(error.message);
  }
};

// Get HR by company
const getHRByCompany = async (companyId, page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;
    
    const hrPersonnel = await HR.find({ company: companyId })
      .populate('company', 'name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await HR.countDocuments({ company: companyId });
    const totalPages = Math.ceil(total / limit);

    return {
      hrPersonnel,
      pagination: {
        current: page,
        pages: totalPages,
        total,
        limit
      }
    };
  } catch (error) {
    throw new Error(error.message);
  }
};

// Get registration status
const getRegistrationStatus = async (token) => {
  try {
    const hr = await HR.findOne({ registrationToken: token });
    
    if (!hr) {
      throw new Error('Invalid registration token');
    }

    if (hr.isRegistered) {
      throw new Error('Registration already completed');
    }

    if (hr.registrationTokenExpiry && new Date() > hr.registrationTokenExpiry) {
      throw new Error('Registration token has expired');
    }

    return {
      firstName: hr.firstName,
      lastName: hr.lastName,
      email: hr.email,
      company: hr.company
    };
  } catch (error) {
    throw new Error(error.message);
  }
};

// Complete registration
const completeRegistration = async (token, password) => {
  try {
    const hr = await HR.findOne({ registrationToken: token });
    
    if (!hr) {
      throw new Error('Invalid registration token');
    }

    if (hr.isRegistered) {
      throw new Error('Registration already completed');
    }

    if (hr.registrationTokenExpiry && new Date() > hr.registrationTokenExpiry) {
      throw new Error('Registration token has expired');
    }

    hr.password = password;
    hr.isRegistered = true;
    hr.registrationToken = null;
    hr.registrationTokenExpiry = null;
    
    await hr.save();
    
    return hr.populate('companies', 'name industry location');
  } catch (error) {
    throw new Error(error.message);
  }
};

// Free trial registration
const registerFreeTrial = async (registrationData) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      companies
    } = registrationData;

    // Check if email already exists
    const existingRegistration = await HRRegistration.findOne({ email });
    if (existingRegistration) {
      throw new Error('An account with this email already exists');
    }

    // Check if email exists in HR table
    const existingHR = await HR.findOne({ email });
    if (existingHR) {
      throw new Error('An account with this email already exists');
    }

    // Validate companies array
    if (!companies || !Array.isArray(companies) || companies.length === 0) {
      throw new Error('At least one company is required');
    }

    // Validate each company
    for (let i = 0; i < companies.length; i++) {
      const company = companies[i];
      if (!company.name || !company.industry || !company.location || !company.employees) {
        throw new Error(`Company ${i + 1}: All required fields (name, industry, location, employees) must be provided`);
      }
    }

    // Create registration record first
    const registration = new HRRegistration({
      firstName,
      lastName,
      email,
      phone,
      companies, // Keep original company data for reference
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await registration.save();

    // Now create pending companies with registration reference
    const createdCompanies = [];
    for (const companyData of companies) {
      // Check if company name already exists
      const existingCompany = await Company.findOne({ name: companyData.name });
      if (existingCompany) {
        throw new Error(`Company "${companyData.name}" already exists in the system`);
      }

      const company = new Company({
        name: companyData.name,
        registrationNumber: `TEMP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate temporary reg number
        email: email, // Use registrant's email for now
        phone: phone, // Use registrant's phone for now
        website: '',
        address: {
          street: companyData.location || 'To be updated',
          city: companyData.location || 'To be updated',
          state: 'To be updated',
          postalCode: '00000',
          country: 'To be updated'
        },
        industry: companyData.industry,
        companySize: '1-10', // Default size, can be updated later
        description: companyData.description || '',
        foundedYear: companyData.foundedYear || null,
        employees: companyData.employees,
        logoUrl: companyData.logoUrl || '', // Add logo URL support
        status: 'pending', // Pending approval
        isActive: false, // Inactive until approved
        sourceRegistration: registration._id, // Link to registration
        color: '#3B82F6', // Default blue color
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await company.save();
      createdCompanies.push(company._id);
    }

    // Send confirmation email
    let emailSent = false;
    try {
      const emailService = require('../../utils/emailService');
      await emailService.sendFreeTrialConfirmationEmail({
        email: registration.email,
        firstName: registration.firstName,
        lastName: registration.lastName,
        phone: registration.phone,
        companies: companies
      });
      emailSent = true;
      console.log(`✅ Confirmation email sent successfully to ${registration.email}`);
    } catch (emailError) {
      console.error('❌ Failed to send confirmation email:', emailError.message);
      console.error('   This is a non-critical error - registration will still proceed');
      console.error('   Please check SES configuration and network connectivity');
      // Don't fail the entire operation if email fails
    }

    return {
      success: true,
      message: 'Registration submitted successfully. Our team will review your application within 24-48 hours.',
      data: {
        registrationId: registration._id,
        email: registration.email,
        status: registration.status
      }
    };

  } catch (error) {
    throw new Error(error.message);
  }
};

// Update registration status (approve/reject)
const updateRegistrationStatus = async (registrationId, status, approvalNotes, adminId) => {
  try {
    if (!['approved', 'rejected'].includes(status)) {
      throw new Error('Invalid status. Must be either "approved" or "rejected"');
    }

    const registration = await HRRegistration.findById(registrationId);
    if (!registration) {
      throw new Error('Registration not found');
    }

    if (registration.status !== 'pending') {
      throw new Error('Registration has already been processed');
    }

    // Update registration status
    registration.status = status;
    registration.approvalNotes = approvalNotes;
    registration.approvedBy = adminId;
    registration.approvedAt = new Date();
    registration.updatedAt = new Date();

    await registration.save();

    // If approved and companies have been assigned, create the HR account
    if (status === 'approved' && registration.assignedCompanies && registration.assignedCompanies.length > 0) {
      // Generate password setup token
      const crypto = require('crypto');
      const setupToken = crypto.randomBytes(32).toString('hex');
      
      // Generate a unique employee ID
      const employeeId = `HR${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      
      // All approved HR registrations from free trial become Super Admin HR
      let hrRole = 'super_admin_hr';
      let superAdminPermissions = {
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

      // Create HR account with pre-assigned companies
      const hr = new HR({
        firstName: registration.firstName,
        lastName: registration.lastName,
        email: registration.email,
        phone: registration.phone,
        department: registration.department || 'Human Resources', // Default to HR if not provided
        position: registration.position || (hrRole === 'super_admin_hr' ? 'Senior HR Manager' : 'HR Manager'), // Default position
        employeeId: registration.employeeId || employeeId, // Use provided or generate new
        companies: registration.assignedCompanies,
        hrRole: hrRole,
        permissions: superAdminPermissions,
        isActive: true,
        isRegistered: false, // Will be set to true after password setup
        registrationToken: setupToken,
        registrationTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        createdBy: adminId,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await hr.save();
      
      // Update the registration with the HR ID
      registration.hrId = hr._id;
      await registration.save();

      // Send approval email with password setup link and registration details
      try {
        const emailService = require('../../utils/emailService');
        await emailService.sendHRApprovalEmail(
          {
            email: registration.email,
            firstName: registration.firstName,
            lastName: registration.lastName
          },
          setupToken,
          {
            phone: registration.phone,
            createdAt: registration.createdAt,
            companies: registration.companies,
            assignedCompanies: registration.assignedCompanies
          }
        );
        console.log(`✅ Premium approval email sent successfully to ${registration.email}`);
      } catch (emailError) {
        console.error('Failed to send approval email:', emailError);
        // Don't fail the entire operation if email fails
      }
    }

    if (status === 'rejected') {
      // If rejected, also reject the associated pending companies
      await Company.updateMany(
        { sourceRegistration: registrationId },
        { 
          status: 'rejected',
          approvedBy: adminId,
          approvedAt: new Date(),
          approvalNotes: approvalNotes || 'Rejected along with HR registration'
        }
      );

      // Send rejection email
      try {
        const emailService = require('../../utils/emailService');
        await emailService.sendHRRejectionEmail(
          {
            email: registration.email,
            firstName: registration.firstName,
            lastName: registration.lastName
          },
          approvalNotes
        );
      } catch (emailError) {
        console.error('Failed to send rejection email:', emailError);
        // Don't fail the entire operation if email fails
      }
    }

    return {
      success: true,
      message: `Registration ${status} successfully`,
      data: {
        registrationId: registration._id,
        status: registration.status,
        approvedBy: adminId,
        approvedAt: registration.approvedAt
      }
    };

  } catch (error) {
    throw new Error(error.message);
  }
};

// Get registration details
const getRegistrationDetails = async (registrationId) => {
  try {
    const registration = await HRRegistration.findById(registrationId)
      .select('-password')
      .populate('approvedBy', 'firstName lastName email')
      .populate('assignedCompanies', 'name industry companySize color')
      .populate('assignedBy', 'firstName lastName email');

    if (!registration) {
      throw new Error('Registration not found');
    }

    return {
      success: true,
      message: 'Registration details retrieved successfully',
      data: {
        registration
      }
    };

  } catch (error) {
    throw new Error(error.message);
  }
};

// Get pending registrations (updated for new status field)
const getPendingRegistrations = async (page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;
    
    const registrations = await HRRegistration.find({ status: 'pending' })
      .populate('approvedBy', 'firstName lastName email')
      .populate('assignedCompanies', 'name industry companySize color')
      .populate('assignedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-password');

    const total = await HRRegistration.countDocuments({ status: 'pending' });

    return {
      success: true,
      message: 'Pending registrations retrieved successfully',
      data: {
        registrations,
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
};

// Assign companies to a pending registration (before approval)
const assignCompaniesToRegistration = async (registrationId, assignedCompanyIds, notes, adminId) => {
  try {
    const registration = await HRRegistration.findById(registrationId);
    if (!registration) {
      throw new Error('Registration not found');
    }

    if (registration.status !== 'pending') {
      throw new Error('Can only assign companies to pending registrations');
    }

    // Verify all assigned companies exist and are approved
    const assignedCompanies = await Company.find({ 
      _id: { $in: assignedCompanyIds },
      status: 'approved'
    });

    if (assignedCompanies.length !== assignedCompanyIds.length) {
      throw new Error('All assigned companies must be approved');
    }

    // Update the registration with assigned companies
    const updatedRegistration = await HRRegistration.findByIdAndUpdate(
      registrationId,
      {
        assignedCompanies: assignedCompanyIds,
        assignmentNotes: notes,
        assignedAt: new Date(),
        assignedBy: adminId,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('assignedCompanies', 'name industry companySize color')
     .populate('assignedBy', 'firstName lastName email');

    return {
      success: true,
      message: 'Companies assigned to registration successfully',
      data: updatedRegistration
    };

  } catch (error) {
    throw new Error(error.message);
  }
};

// Create HR account from approved registration with assigned companies
const createHRFromRegistration = async (registrationId, assignedCompanyIds, adminId) => {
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
};

// Get approved registrations
const getApprovedRegistrations = async (page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;
    
    const registrations = await HRRegistration.find({ status: 'approved' })
      .populate('approvedBy', 'firstName lastName email')
      .populate('assignedCompanies', 'name industry companySize color')
      .populate('assignedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-password');

    const total = await HRRegistration.countDocuments({ status: 'approved' });

    return {
      success: true,
      message: 'Approved registrations retrieved successfully',
      data: {
        registrations,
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
};

// Get rejected registrations
const getRejectedRegistrations = async (page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;
    
    const registrations = await HRRegistration.find({ status: 'rejected' })
      .populate('approvedBy', 'firstName lastName email')
      .populate('assignedCompanies', 'name industry companySize color')
      .populate('assignedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-password');

    const total = await HRRegistration.countDocuments({ status: 'rejected' });

    return {
      success: true,
      message: 'Rejected registrations retrieved successfully',
      data: {
        registrations,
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
};

// Get all registrations
const getAllRegistrations = async (page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;
    
    const registrations = await HRRegistration.find({})
      .populate('approvedBy', 'firstName lastName email')
      .populate('assignedCompanies', 'name industry companySize color')
      .populate('assignedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-password');

    const total = await HRRegistration.countDocuments({});

    return {
      success: true,
      message: 'All registrations retrieved successfully',
      data: {
        registrations,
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
};

// Get registration statistics
const getRegistrationStatistics = async () => {
  try {
    const total = await HRRegistration.countDocuments();
    const pending = await HRRegistration.countDocuments({ status: 'pending' });
    const approved = await HRRegistration.countDocuments({ status: 'approved' });
    const rejected = await HRRegistration.countDocuments({ status: 'rejected' });

    return {
      success: true,
      data: {
        total,
        pending,
        approved,
        rejected
      }
    };
  } catch (error) {
    throw new Error(error.message);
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
  getPendingRegistrations,
  createHRFromRegistration,
  assignCompaniesToRegistration,
  getApprovedRegistrations,
  getRejectedRegistrations,
  getAllRegistrations,
  getRegistrationStatistics
}; 