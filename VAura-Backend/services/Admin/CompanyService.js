const Company = require('../../models/CompanyModel');
const Logger = require('../../utils/logger');

class CompanyService {
  // Create a new company
  async createCompany(companyData, createdBy) {
    try {
      Logger.database('CREATE', 'companies', { name: companyData.name, createdBy });
      
      const company = new Company({
        ...companyData,
        createdBy
      });
      
      const savedCompany = await company.save();
      await savedCompany.populate('createdBy', 'firstName lastName email');
      
      Logger.database('CREATE SUCCESS', 'companies', { 
        companyId: savedCompany._id,
        name: savedCompany.name 
      });
      
      return {
        success: true,
        data: savedCompany,
        message: 'Company created successfully'
      };
    } catch (error) {
      Logger.error('Error creating company', error);
      
      if (error.code === 11000) {
        const field = Object.keys(error.keyValue)[0];
        return {
          success: false,
          message: `Company with this ${field} already exists`
        };
      }
      
      return {
        success: false,
        message: 'Failed to create company'
      };
    }
  }

  // Get all companies with pagination and search
  async getAllCompanies(page = 1, limit = 10, search = '') {
    try {
      const skip = (page - 1) * limit;
      
      // Show all companies (approved, pending, and legacy) in "All Companies" tab
      // Exclude only rejected companies
      let query = { 
        $or: [
          { status: 'approved' },
          { status: 'pending' },
          { status: { $exists: false } },
          { status: null }
        ]
      };
      
      if (search) {
        query = {
          $and: [
            {
              $or: [
                { status: 'approved' },
                { status: 'pending' },
                { status: { $exists: false } },
                { status: null }
              ]
            },
            {
              $or: [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { registrationNumber: { $regex: search, $options: 'i' } },
                { industry: { $regex: search, $options: 'i' } }
              ]
            }
          ]
        };
      }
      
      const companies = await Company.find(query)
        .populate('createdBy', 'firstName lastName email')
        .populate('sourceRegistration', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
        
      const total = await Company.countDocuments(query);
      
      return {
        success: true,
        data: companies,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      };
    } catch (error) {
      Logger.error('Error fetching companies', error);
      return {
        success: false,
        message: 'Failed to fetch companies'
      };
    }
  }

  // Get company by ID
  async getCompanyById(companyId) {
    try {
      const company = await Company.findById(companyId)
        .populate('createdBy', 'firstName lastName email');
        
      if (!company) {
        return {
          success: false,
          message: 'Company not found'
        };
      }
      
      return {
        success: true,
        data: company
      };
    } catch (error) {
      Logger.error('Error fetching company', error, { companyId });
      return {
        success: false,
        message: 'Failed to fetch company'
      };
    }
  }

  // Update company
  async updateCompany(companyId, updateData) {
    try {
      const company = await Company.findByIdAndUpdate(
        companyId,
        updateData,
        { new: true, runValidators: true }
      ).populate('createdBy', 'firstName lastName email');
      
      if (!company) {
        return {
          success: false,
          message: 'Company not found'
        };
      }
      
      Logger.database('UPDATE SUCCESS', 'companies', { 
        companyId: company._id,
        name: company.name 
      });
      
      return {
        success: true,
        data: company,
        message: 'Company updated successfully'
      };
    } catch (error) {
      Logger.error('Error updating company', error, { companyId });
      
      if (error.code === 11000) {
        const field = Object.keys(error.keyValue)[0];
        return {
          success: false,
          message: `Company with this ${field} already exists`
        };
      }
      
      return {
        success: false,
        message: 'Failed to update company'
      };
    }
  }

  // Activate company
  async activateCompany(companyId) {
    try {
      const company = await Company.findByIdAndUpdate(
        companyId,
        { isActive: true },
        { new: true }
      ).populate('createdBy', 'firstName lastName email');
      
      if (!company) {
        return {
          success: false,
          message: 'Company not found'
        };
      }
      
      Logger.database('ACTIVATE', 'companies', { companyId: company._id, name: company.name });
      
      return {
        success: true,
        data: company,
        message: 'Company activated successfully'
      };
    } catch (error) {
      Logger.error('Error activating company', error, { companyId });
      return {
        success: false,
        message: 'Failed to activate company'
      };
    }
  }

  // Deactivate company
  async deactivateCompany(companyId) {
    try {
      const company = await Company.findByIdAndUpdate(
        companyId,
        { isActive: false },
        { new: true }
      ).populate('createdBy', 'firstName lastName email');
      
      if (!company) {
        return {
          success: false,
          message: 'Company not found'
        };
      }
      
      Logger.database('DEACTIVATE', 'companies', { companyId: company._id, name: company.name });
      
      return {
        success: true,
        data: company,
        message: 'Company deactivated successfully'
      };
    } catch (error) {
      Logger.error('Error deactivating company', error, { companyId });
      return {
        success: false,
        message: 'Failed to deactivate company'
      };
    }
  }

  // Delete company
  async deleteCompany(companyId) {
    try {
      const company = await Company.findByIdAndDelete(companyId);
      
      if (!company) {
        return {
          success: false,
          message: 'Company not found'
        };
      }
      
      Logger.database('DELETE', 'companies', { companyId: company._id, name: company.name });
      
      return {
        success: true,
        message: 'Company deleted successfully'
      };
    } catch (error) {
      Logger.error('Error deleting company', error, { companyId });
      return {
        success: false,
        message: 'Failed to delete company'
      };
    }
  }

  // Get company statistics
  async getCompanyStats() {
    try {
      // Count all companies (approved, pending, and legacy) - exclude only rejected
      const allCompaniesQuery = {
        $or: [
          { status: 'approved' },
          { status: 'pending' },
          { status: { $exists: false } },
          { status: null }
        ]
      };
      
      // Only approved companies for active/inactive counts
      const approvedCompaniesQuery = {
        $or: [
          { status: 'approved' },
          { status: { $exists: false } },
          { status: null }
        ]
      };
      
      const totalCompanies = await Company.countDocuments(allCompaniesQuery);
      const activeCompanies = await Company.countDocuments({ 
        ...approvedCompaniesQuery,
        isActive: true 
      });
      const inactiveCompanies = await Company.countDocuments({ 
        ...approvedCompaniesQuery,
        isActive: false 
      });
      
      // Companies by industry (all companies)
      const companiesByIndustry = await Company.aggregate([
        { $match: allCompaniesQuery },
        { $group: { _id: '$industry', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);
      
      // Companies by size (all companies)
      const companiesBySize = await Company.aggregate([
        { $match: allCompaniesQuery },
        { $group: { _id: '$companySize', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);
      
      return {
        success: true,
        data: {
          total: totalCompanies,
          active: activeCompanies,
          inactive: inactiveCompanies,
          byIndustry: companiesByIndustry,
          bySize: companiesBySize
        }
      };
    } catch (error) {
      Logger.error('Error fetching company statistics', error);
      return {
        success: false,
        message: 'Failed to fetch company statistics'
      };
    }
  }

  // Search companies
  async searchCompanies(searchTerm) {
    try {
      if (!searchTerm || searchTerm.trim().length < 2) {
        return {
          success: false,
          message: 'Search term must be at least 2 characters long'
        };
      }

      const query = {
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { email: { $regex: searchTerm, $options: 'i' } },
          { registrationNumber: { $regex: searchTerm, $options: 'i' } },
          { industry: { $regex: searchTerm, $options: 'i' } },
          { 'address.city': { $regex: searchTerm, $options: 'i' } },
          { 'address.state': { $regex: searchTerm, $options: 'i' } }
        ],
        isActive: true
      };

      const companies = await Company.find(query)
        .populate('createdBy', 'firstName lastName email')
        .sort({ name: 1 })
        .limit(20);

      return {
        success: true,
        data: companies,
        message: `Found ${companies.length} companies matching "${searchTerm}"`
      };
    } catch (error) {
      Logger.error('Error searching companies', error);
      return {
        success: false,
        message: 'Failed to search companies'
      };
    }
  }

  // Get pending companies
  async getPendingCompanies(page = 1, limit = 10, search = '') {
    try {
      const skip = (page - 1) * limit;
      
      let query = { status: 'pending' };
      
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { industry: { $regex: search, $options: 'i' } },
          { 'address.city': { $regex: search, $options: 'i' } },
          { 'address.state': { $regex: search, $options: 'i' } }
        ];
      }
      
      const companies = await Company.find(query)
        .populate('createdBy', 'firstName lastName email')
        .populate('sourceRegistration', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
      
      const total = await Company.countDocuments(query);
      
      return {
        success: true,
        data: {
          companies,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit
          }
        }
      };
    } catch (error) {
      Logger.error('Error fetching pending companies', error);
      return {
        success: false,
        message: 'Failed to fetch pending companies'
      };
    }
  }

  // Approve company
  async approveCompany(companyId, approvalNotes, adminId) {
    try {
      const company = await Company.findById(companyId);
      
      if (!company) {
        return {
          success: false,
          message: 'Company not found'
        };
      }
      
      if (company.status !== 'pending') {
        return {
          success: false,
          message: 'Company is not pending approval'
        };
      }
      
      company.status = 'approved';
      company.isActive = true;
      company.approvalNotes = approvalNotes;
      company.approvedBy = adminId;
      company.approvedAt = new Date();
      company.updatedAt = new Date();
      
      // If this is from a registration and has a temporary registration number, generate a proper one
      if (company.sourceRegistration && company.registrationNumber.startsWith('TEMP-')) {
        company.registrationNumber = `REG-${Date.now()}-${company.name.substring(0, 3).toUpperCase()}`;
      }
      
      await company.save();
      
      Logger.database('APPROVE', 'companies', { 
        companyId: company._id, 
        name: company.name,
        approvedBy: adminId 
      });
      
      return {
        success: true,
        data: company,
        message: 'Company approved successfully'
      };
    } catch (error) {
      Logger.error('Error approving company', error, { companyId });
      return {
        success: false,
        message: 'Failed to approve company'
      };
    }
  }

  // Reject company
  async rejectCompany(companyId, approvalNotes, adminId) {
    try {
      const company = await Company.findById(companyId);
      
      if (!company) {
        return {
          success: false,
          message: 'Company not found'
        };
      }
      
      if (company.status !== 'pending') {
        return {
          success: false,
          message: 'Company is not pending approval'
        };
      }
      
      company.status = 'rejected';
      company.isActive = false;
      company.approvalNotes = approvalNotes;
      company.approvedBy = adminId;
      company.approvedAt = new Date();
      company.updatedAt = new Date();
      
      await company.save();
      
      Logger.database('REJECT', 'companies', { 
        companyId: company._id, 
        name: company.name,
        rejectedBy: adminId 
      });
      
      return {
        success: true,
        data: company,
        message: 'Company rejected successfully'
      };
    } catch (error) {
      Logger.error('Error rejecting company', error, { companyId });
      return {
        success: false,
        message: 'Failed to reject company'
      };
    }
  }

  // Get approved companies for assignment
  async getApprovedCompanies() {
    try {
      const companies = await Company.find({ 
        status: 'approved',
        isActive: true 
      })
        .select('name industry companySize employees color logoUrl')
        .sort({ name: 1 });
      
      return {
        success: true,
        data: companies
      };
    } catch (error) {
      Logger.error('Error fetching approved companies', error);
      return {
        success: false,
        message: 'Failed to fetch approved companies'
      };
    }
  }
}

module.exports = new CompanyService(); 