import apiClient from './index';

class HRManagementService {
  // Get all HR personnel
  async getAllHRPersonnel(page = 1, limit = 10, search = '') {
    try {
      const response = await apiClient.get('/system-admin/hr-management', {
        params: { page, limit, search },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get HR by ID
  async getHRById(hrId) {
    try {
      const response = await apiClient.get(`/system-admin/hr-management/${hrId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }



  // Update HR personnel
  async updateHRPersonnel(hrId, updateData) {
    try {
      const response = await apiClient.put(`/system-admin/hr-management/${hrId}`, updateData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Activate HR personnel
  async activateHR(hrId) {
    try {
      const response = await apiClient.patch(`/system-admin/hr-management/${hrId}/activate`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Deactivate HR personnel
  async deactivateHR(hrId) {
    try {
      const response = await apiClient.patch(`/system-admin/hr-management/${hrId}/deactivate`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get HR statistics
  async getHRStatistics() {
    try {
      const response = await apiClient.get('/system-admin/hr-management/statistics');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get pending HR registrations
  async getPendingHRRegistrations(page = 1, limit = 10) {
    try {
      const response = await apiClient.get('/system-admin/hr-management/pending-registrations', {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get HR by company
  async getHRByCompany(companyId, page = 1, limit = 10) {
    try {
      const response = await apiClient.get(`/system-admin/hr-management/company/${companyId}`, {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get registration status
  async getRegistrationStatus(token) {
    try {
      const response = await apiClient.get(`/system-admin/hr-management/registration-status/${token}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Complete registration
  async completeRegistration(token, password) {
    try {
      const response = await apiClient.post(`/system-admin/hr-management/complete-registration/${token}`, {
        password,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new HRManagementService(); 