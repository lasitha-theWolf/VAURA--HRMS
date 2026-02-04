import apiClient from './index';

class AuthService {
  // Login system admin
  async login(email, password) {
    try {
      const response = await apiClient.post('/system-admin/auth/login', {
        email,
        password,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Logout system admin
  async logout() {
    try {
      const response = await apiClient.post('/system-admin/auth/logout');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get system admin profile
  async getProfile() {
    try {
      const response = await apiClient.get('/system-admin/auth/profile');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update system admin profile
  async updateProfile(profileData) {
    try {
      const response = await apiClient.put('/system-admin/auth/profile', profileData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Change password
  async changePassword(oldPassword, newPassword) {
    try {
      const response = await apiClient.put('/system-admin/auth/change-password', {
        oldPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Request password reset
  async requestPasswordReset(email) {
    try {
      const response = await apiClient.post('/system-admin/auth/forgot-password', {
        email,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Reset password using token
  async resetPassword(token, newPassword) {
    try {
      const response = await apiClient.post('/system-admin/auth/reset-password', {
        token,
        newPassword,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Verify token
  async verifyToken() {
    try {
      const response = await apiClient.post('/system-admin/auth/verify-token');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get current system admin
  async getCurrentSystemAdmin() {
    try {
      const response = await apiClient.get('/system-admin/auth/current');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update account settings
  async updateAccountSettings(settings) {
    try {
      const response = await apiClient.put('/system-admin/auth/account-settings', settings);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get security information
  async getSecurityInfo() {
    try {
      const response = await apiClient.get('/system-admin/auth/security-info');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Legacy methods for backward compatibility
  async getCurrentAdmin() {
    return this.getCurrentSystemAdmin();
  }
}

export default new AuthService(); 