import React, { createContext, useContext, useReducer, useCallback } from 'react';
import adminService from '../services/Admin/AdminService';
import { toast } from 'react-hot-toast';

const AdminContext = createContext();

// Initial state
const initialState = {
  admins: [],
  pendingRegistrations: [],
  currentAdmin: null,
  isLoading: false,
  error: null,
  pagination: {
    current: 1,
    pages: 1,
    total: 0,
    limit: 10,
  },
};

// Action types
const ADMIN_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ADMINS: 'SET_ADMINS',
  SET_PENDING_REGISTRATIONS: 'SET_PENDING_REGISTRATIONS',
  SET_CURRENT_ADMIN: 'SET_CURRENT_ADMIN',
  ADD_ADMIN: 'ADD_ADMIN',
  UPDATE_ADMIN: 'UPDATE_ADMIN',
  REMOVE_ADMIN: 'REMOVE_ADMIN',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_PAGINATION: 'SET_PAGINATION',
};

// Reducer function
const adminReducer = (state, action) => {
  switch (action.type) {
    case ADMIN_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    case ADMIN_ACTIONS.SET_ADMINS:
      return {
        ...state,
        admins: action.payload,
        isLoading: false,
      };
    case ADMIN_ACTIONS.SET_PENDING_REGISTRATIONS:
      return {
        ...state,
        pendingRegistrations: action.payload,
        isLoading: false,
      };
    case ADMIN_ACTIONS.SET_CURRENT_ADMIN:
      return {
        ...state,
        currentAdmin: action.payload,
        isLoading: false,
      };
    case ADMIN_ACTIONS.ADD_ADMIN:
      return {
        ...state,
        admins: [...state.admins, action.payload],
      };
    case ADMIN_ACTIONS.UPDATE_ADMIN:
      return {
        ...state,
        admins: state.admins.map(admin =>
          admin._id === action.payload._id ? action.payload : admin
        ),
      };
    case ADMIN_ACTIONS.REMOVE_ADMIN:
      return {
        ...state,
        admins: state.admins.filter(admin => admin._id !== action.payload),
      };
    case ADMIN_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case ADMIN_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    case ADMIN_ACTIONS.SET_PAGINATION:
      return {
        ...state,
        pagination: action.payload,
      };
    default:
      return state;
  }
};

// AdminProvider component
export const AdminProvider = ({ children }) => {
  const [state, dispatch] = useReducer(adminReducer, initialState);

  // Get all admins
  const getAllAdmins = useCallback(async (page = 1, limit = 10, search = '') => {
    try {
      dispatch({ type: ADMIN_ACTIONS.SET_LOADING, payload: true });
      const response = await adminService.getAllAdmins(page, limit, search);
      
      if (response.success) {
        dispatch({
          type: ADMIN_ACTIONS.SET_ADMINS,
          payload: response.data.admins,
        });
        dispatch({
          type: ADMIN_ACTIONS.SET_PAGINATION,
          payload: response.data.pagination,
        });
        return { success: true, data: response.data };
      } else {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: response.message,
        });
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch admins';
      dispatch({
        type: ADMIN_ACTIONS.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, message: errorMessage };
    }
  }, []);

  // Get admin by ID
  const getAdminById = async (adminId) => {
    try {
      dispatch({ type: ADMIN_ACTIONS.SET_LOADING, payload: true });
      const response = await adminService.getAdminById(adminId);
      
      if (response.success) {
        dispatch({
          type: ADMIN_ACTIONS.SET_CURRENT_ADMIN,
          payload: response.data,
        });
        return { success: true, data: response.data };
      } else {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: response.message,
        });
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch admin';
      dispatch({
        type: ADMIN_ACTIONS.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, message: errorMessage };
    }
  };

  // Create new admin
  const createNewAdmin = async (adminData) => {
    try {
      dispatch({ type: ADMIN_ACTIONS.SET_LOADING, payload: true });
      const response = await adminService.createNewAdmin(adminData);
      
      if (response.success) {
        toast.success('New admin created successfully! Registration link generated.');
        dispatch({ type: ADMIN_ACTIONS.SET_LOADING, payload: false });
        return { success: true, data: response.data };
      } else {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: response.message,
        });
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create admin';
      dispatch({
        type: ADMIN_ACTIONS.SET_ERROR,
        payload: errorMessage,
      });
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Update admin
  const updateAdmin = async (adminId, updateData) => {
    try {
      const response = await adminService.updateAdmin(adminId, updateData);
      
      if (response.success) {
        dispatch({
          type: ADMIN_ACTIONS.UPDATE_ADMIN,
          payload: response.data,
        });
        toast.success('Admin updated successfully!');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update admin';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Deactivate admin
  const deactivateAdmin = async (adminId) => {
    try {
      const response = await adminService.deactivateAdmin(adminId);
      
      if (response.success) {
        dispatch({
          type: ADMIN_ACTIONS.UPDATE_ADMIN,
          payload: response.data,
        });
        toast.success('Admin deactivated successfully!');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to deactivate admin';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Activate admin
  const activateAdmin = async (adminId) => {
    try {
      const response = await adminService.activateAdmin(adminId);
      
      if (response.success) {
        dispatch({
          type: ADMIN_ACTIONS.UPDATE_ADMIN,
          payload: response.data,
        });
        toast.success('Admin activated successfully!');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to activate admin';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Get pending registrations
  const getPendingRegistrations = useCallback(async (page = 1, limit = 10) => {
    try {
      dispatch({ type: ADMIN_ACTIONS.SET_LOADING, payload: true });
      const response = await adminService.getPendingRegistrations(page, limit);
      
      if (response.success) {
        dispatch({
          type: ADMIN_ACTIONS.SET_PENDING_REGISTRATIONS,
          payload: response.data.registrations,
        });
        return { success: true, data: response.data };
      } else {
        dispatch({
          type: ADMIN_ACTIONS.SET_ERROR,
          payload: response.message,
        });
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch pending registrations';
      dispatch({
        type: ADMIN_ACTIONS.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, message: errorMessage };
    }
  }, []);

  // Complete admin registration
  const completeRegistration = async (token, password) => {
    try {
      const response = await adminService.completeRegistration(token, password);
      
      if (response.success) {
        toast.success('Registration completed successfully!');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Get registration status
  const getRegistrationStatus = async (token) => {
    try {
      const response = await adminService.getRegistrationStatus(token);
      return response;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to verify registration token';
      return { success: false, message: errorMessage };
    }
  };

  // Regenerate registration token
  const regenerateRegistrationToken = async (registrationId) => {
    try {
      const response = await adminService.regenerateRegistrationToken(registrationId);
      
      if (response.success) {
        toast.success(response.data.emailSent 
          ? 'Registration token regenerated successfully! New email sent.' 
          : 'Registration token regenerated successfully! (Email sending failed)');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to regenerate token';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Delete pending registration
  const deletePendingRegistration = async (registrationId) => {
    try {
      const response = await adminService.deletePendingRegistration(registrationId);
      
      if (response.success) {
        toast.success('Pending registration deleted successfully!');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete registration';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: ADMIN_ACTIONS.CLEAR_ERROR });
  };

  const value = {
    ...state,
    getAllAdmins,
    getAdminById,
    createNewAdmin,
    updateAdmin,
    deactivateAdmin,
    activateAdmin,
    getPendingRegistrations,
    completeRegistration,
    getRegistrationStatus,
    regenerateRegistrationToken,
    deletePendingRegistration,
    clearError,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

// Custom hook to use admin context
export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export default AdminContext; 