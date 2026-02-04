// HR Service - API calls for HR management
import config from '../../config/config.js';

const API_BASE_URL = `${config.API_BASE_URL}/hr`;

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'An error occurred');
  }
  
  return data;
};

// HR Management API calls
export const hrManagementAPI = {
  // Get all HR personnel
  getAllHRPersonnel: async (page = 1, limit = 10, search = '') => {
    const response = await fetch(
      `${API_BASE_URL}/management?page=${page}&limit=${limit}&search=${search}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );
    return handleResponse(response);
  },

  // Get HR personnel by ID
  getHRById: async (hrId) => {
    const response = await fetch(`${API_BASE_URL}/management/${hrId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Create new HR personnel
  createHRPersonnel: async (hrData) => {
    const response = await fetch(`${API_BASE_URL}/management`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(hrData)
    });
    return handleResponse(response);
  },

  // Update HR personnel
  updateHRPersonnel: async (hrId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/management/${hrId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData)
    });
    return handleResponse(response);
  },

  // Activate HR personnel
  activateHR: async (hrId) => {
    const response = await fetch(`${API_BASE_URL}/management/${hrId}/activate`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Deactivate HR personnel
  deactivateHR: async (hrId) => {
    const response = await fetch(`${API_BASE_URL}/management/${hrId}/deactivate`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get HR statistics
  getHRStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/management/statistics`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get pending registrations
  getPendingRegistrations: async (page = 1, limit = 10) => {
    const response = await fetch(
      `${API_BASE_URL}/management/pending-registrations?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );
    return handleResponse(response);
  },

  // Get HR by company
  getHRByCompany: async (companyId, page = 1, limit = 10) => {
    const response = await fetch(
      `${API_BASE_URL}/management/company/${companyId}?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );
    return handleResponse(response);
  },

  // Get registration status (public)
  getRegistrationStatus: async (token) => {
    const response = await fetch(`${API_BASE_URL}/management/registration-status/${token}`, {
      method: 'GET'
    });
    return handleResponse(response);
  },

  // Complete registration (public)
  completeRegistration: async (token, password) => {
    const response = await fetch(`${API_BASE_URL}/management/complete-registration/${token}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password })
    });
    return handleResponse(response);
  },

  // Super Admin HR specific APIs
  getCurrentHRInfo: async () => {
    const response = await fetch(`${API_BASE_URL}/management/current-info`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getHRPersonnelByCompany: async (companyId, page = 1, limit = 10) => {
    const response = await fetch(
      `${API_BASE_URL}/management/company/${companyId}/hr-personnel?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );
    return handleResponse(response);
  },

  createHRUserByCompany: async (companyId, hrData) => {
    const response = await fetch(`${API_BASE_URL}/management/company/${companyId}/create-hr`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(hrData)
    });
    return handleResponse(response);
  },

  updateHRUserByCompany: async (companyId, hrId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/management/company/${companyId}/hr/${hrId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData)
    });
    return handleResponse(response);
  },

  deactivateHRUserByCompany: async (companyId, hrId) => {
    const response = await fetch(`${API_BASE_URL}/management/company/${companyId}/hr/${hrId}/deactivate`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// HR Authentication API calls
export const hrAuthAPI = {
  // HR Login
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    return handleResponse(response);
  },

  // Verify token
  verifyToken: async (token) => {
    const response = await fetch(`${API_BASE_URL}/auth/verify-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    return handleResponse(response);
  },

  // Get HR profile
  getProfile: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Update HR profile
  updateProfile: async (updateData) => {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData)
    });
    return handleResponse(response);
  },

  // Change password
  changePassword: async (currentPassword, newPassword) => {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ currentPassword, newPassword })
    });
    return handleResponse(response);
  },

  // Get dashboard data
  getDashboardData: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/dashboard`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get HR companies for selection
  getHRCompanies: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/companies`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Select company
  selectCompany: async (companyId) => {
    const response = await fetch(`${API_BASE_URL}/auth/select-company`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ companyId })
    });
    return handleResponse(response);
  },

  // Logout
  logout: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Combined HR service
const HRService = {
  management: hrManagementAPI,
  auth: hrAuthAPI
};

export default HRService; 