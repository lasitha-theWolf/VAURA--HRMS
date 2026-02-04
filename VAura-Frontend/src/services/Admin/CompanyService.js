import apiClient from './index';

class CompanyService {
  // Get all companies
  async getAllCompanies(page = 1, limit = 10, search = '') {
    try {
      const response = await apiClient.get('/system-admin/companies', {
        params: { page, limit, search },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get company by ID
  async getCompanyById(id) {
    try {
      const response = await apiClient.get(`/system-admin/companies/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Create new company
  async createCompany(companyData) {
    try {
      const response = await apiClient.post('/system-admin/companies', companyData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update company
  async updateCompany(id, companyData) {
    try {
      const response = await apiClient.put(`/system-admin/companies/${id}`, companyData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Activate company
  async activateCompany(id) {
    try {
      const response = await apiClient.put(`/system-admin/companies/${id}/activate`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Deactivate company
  async deactivateCompany(id) {
    try {
      const response = await apiClient.put(`/system-admin/companies/${id}/deactivate`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Delete company
  async deleteCompany(id) {
    try {
      const response = await apiClient.delete(`/system-admin/companies/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get company statistics
  async getCompanyStats() {
    try {
      const response = await apiClient.get('/system-admin/companies/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new CompanyService(); 