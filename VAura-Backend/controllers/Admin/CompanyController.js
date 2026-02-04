const CompanyService = require('../../services/Admin/CompanyService');
const Logger = require('../../utils/logger');

class CompanyController {
  // Create a new company
  async createCompany(req, res) {
    try {
      Logger.info('POST /api/admin/companies - Create company', { admin: req.admin?.email });
      
      const companyData = req.body;
      const createdBy = req.admin._id;
      
      const result = await CompanyService.createCompany(companyData, createdBy);
      
      if (result.success) {
        Logger.success('Company created successfully', { admin: req.admin?.email });
        return res.status(201).json(result);
      } else {
        Logger.warning('Company creation failed', { admin: req.admin?.email });
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in createCompany', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get all companies
  async getAllCompanies(req, res) {
    try {
      Logger.info('GET /api/admin/companies - Get all companies', { admin: req.admin?.email });
      
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || '';
      
      const result = await CompanyService.getAllCompanies(page, limit, search);
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in getAllCompanies', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get company by ID
  async getCompanyById(req, res) {
    try {
      Logger.info('GET /api/admin/companies/:id - Get company by ID', { admin: req.admin?.email });
      
      const { id } = req.params;
      const result = await CompanyService.getCompanyById(id);
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(404).json(result);
      }
    } catch (error) {
      Logger.error('Error in getCompanyById', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Update company
  async updateCompany(req, res) {
    try {
      Logger.info('PUT /api/admin/companies/:id - Update company', { admin: req.admin?.email });
      
      const { id } = req.params;
      const updateData = req.body;
      
      const result = await CompanyService.updateCompany(id, updateData);
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in updateCompany', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Activate company
  async activateCompany(req, res) {
    try {
      Logger.info('PUT /api/admin/companies/:id/activate - Activate company', { admin: req.admin?.email });
      
      const { id } = req.params;
      const result = await CompanyService.activateCompany(id);
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in activateCompany', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Deactivate company
  async deactivateCompany(req, res) {
    try {
      Logger.info('PUT /api/admin/companies/:id/deactivate - Deactivate company', { admin: req.admin?.email });
      
      const { id } = req.params;
      const result = await CompanyService.deactivateCompany(id);
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in deactivateCompany', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Delete company
  async deleteCompany(req, res) {
    try {
      Logger.info('DELETE /api/admin/companies/:id - Delete company', { admin: req.admin?.email });
      
      const { id } = req.params;
      const result = await CompanyService.deleteCompany(id);
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in deleteCompany', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get company statistics
  async getCompanyStats(req, res) {
    try {
      Logger.info('GET /api/admin/companies/stats - Get company statistics', { admin: req.admin?.email });
      
      const result = await CompanyService.getCompanyStats();
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in getCompanyStats', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Search companies
  async searchCompanies(req, res) {
    try {
      Logger.info('GET /api/admin/companies/search - Search companies', { admin: req.admin?.email });
      
      const { q: searchTerm } = req.query;
      
      if (!searchTerm) {
        return res.status(400).json({
          success: false,
          message: 'Search term is required'
        });
      }
      
      const result = await CompanyService.searchCompanies(searchTerm);
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in searchCompanies', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get pending companies
  async getPendingCompanies(req, res) {
    try {
      Logger.info('GET /api/admin/companies/pending - Get pending companies', { admin: req.admin?.email });
      
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || '';
      
      const result = await CompanyService.getPendingCompanies(page, limit, search);
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in getPendingCompanies', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Approve company
  async approveCompany(req, res) {
    try {
      Logger.info('PATCH /api/admin/companies/:id/approve - Approve company', { 
        admin: req.admin?.email,
        companyId: req.params.id 
      });
      
      const { approvalNotes } = req.body;
      const companyId = req.params.id;
      const adminId = req.admin._id;
      
      const result = await CompanyService.approveCompany(companyId, approvalNotes, adminId);
      
      if (result.success) {
        Logger.success('Company approved successfully', { 
          admin: req.admin?.email,
          companyId: companyId 
        });
        return res.status(200).json(result);
      } else {
        Logger.warning('Company approval failed', { 
          admin: req.admin?.email,
          companyId: companyId 
        });
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in approveCompany', error, { 
        admin: req.admin?.email,
        companyId: req.params.id 
      });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Reject company
  async rejectCompany(req, res) {
    try {
      Logger.info('PATCH /api/admin/companies/:id/reject - Reject company', { 
        admin: req.admin?.email,
        companyId: req.params.id 
      });
      
      const { approvalNotes } = req.body;
      const companyId = req.params.id;
      const adminId = req.admin._id;
      
      const result = await CompanyService.rejectCompany(companyId, approvalNotes, adminId);
      
      if (result.success) {
        Logger.success('Company rejected successfully', { 
          admin: req.admin?.email,
          companyId: companyId 
        });
        return res.status(200).json(result);
      } else {
        Logger.warning('Company rejection failed', { 
          admin: req.admin?.email,
          companyId: companyId 
        });
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in rejectCompany', error, { 
        admin: req.admin?.email,
        companyId: req.params.id 
      });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get approved companies for assignment
  async getApprovedCompanies(req, res) {
    try {
      Logger.info('GET /api/admin/companies/approved - Get approved companies', { admin: req.admin?.email });
      
      const result = await CompanyService.getApprovedCompanies();
      
      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      Logger.error('Error in getApprovedCompanies', error, { admin: req.admin?.email });
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new CompanyController(); 