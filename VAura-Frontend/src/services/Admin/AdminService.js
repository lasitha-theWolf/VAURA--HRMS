import apiClient from './index';

class AdminService {
  // Get all system admins
  async getAllAdmins(page = 1, limit = 10, search = '') {
    try {
      const response = await apiClient.get('/system-admin/management/admins', {
        params: { page, limit, search },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get system admin by ID
  async getAdminById(adminId) {
    try {
      const response = await apiClient.get(`/system-admin/management/admins/${adminId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Create new system admin
  async createNewAdmin(adminData) {
    try {
      const response = await apiClient.post('/system-admin/management/admins', adminData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update system admin
  async updateAdmin(adminId, updateData) {
    try {
      const response = await apiClient.put(`/system-admin/management/admins/${adminId}`, updateData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Deactivate system admin
  async deactivateAdmin(adminId) {
    try {
      const response = await apiClient.put(`/system-admin/management/admins/${adminId}/deactivate`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Activate system admin
  async activateAdmin(adminId) {
    try {
      const response = await apiClient.put(`/system-admin/management/admins/${adminId}/activate`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get pending registrations
  async getPendingRegistrations(page = 1, limit = 10) {
    try {
      const response = await apiClient.get('/system-admin/management/pending-registrations', {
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
      const response = await apiClient.get(`/system-admin/management/registration-status/${token}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Complete registration
  async completeRegistration(token, password) {
    try {
      const response = await apiClient.post(`/system-admin/management/complete-registration/${token}`, {
        password
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Regenerate registration token
  async regenerateRegistrationToken(registrationId) {
    try {
      const response = await apiClient.put(`/system-admin/management/pending-registrations/${registrationId}/regenerate`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Delete pending registration
  async deletePendingRegistration(registrationId) {
    try {
      const response = await apiClient.delete(`/system-admin/management/pending-registrations/${registrationId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new AdminService(); 