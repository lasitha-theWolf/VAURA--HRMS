import React, { createContext, useContext, useReducer, useEffect } from 'react';
import authService from '../services/Admin/AuthService';
import HRService from '../services/HR/HRService';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

// Initial state
const initialState = {
  user: null, // Can be admin or HR
  token: localStorage.getItem('token'),
  userType: localStorage.getItem('userType'), // 'admin' or 'hr'
  selectedCompany: JSON.parse(localStorage.getItem('selectedCompany') || 'null'),
  isAuthenticated: false,
  isLoading: true,
  error: null,
  needsCompanySelection: false, // New state for HR company selection
};

// Action types
const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  SET_USER: 'SET_USER',
  UPDATE_USER: 'UPDATE_USER',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_COMPANY_SELECTION: 'SET_COMPANY_SELECTION',
  SELECT_COMPANY: 'SELECT_COMPANY',
};

// Reducer function
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        userType: action.payload.userType,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case AUTH_ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        userType: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        userType: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload.user,
        userType: action.payload.userType,
        isAuthenticated: true,
        isLoading: false,
      };
    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: action.payload,
      };
    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    case AUTH_ACTIONS.SET_COMPANY_SELECTION:
      return {
        ...state,
        needsCompanySelection: action.payload,
      };
    case AUTH_ACTIONS.SELECT_COMPANY:
      return {
        ...state,
        selectedCompany: action.payload,
        needsCompanySelection: false,
      };
    default:
      return state;
  }
};

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('token');
      const userType = localStorage.getItem('userType');
      
      if (token && userType) {
        try {
          let response;
          
          if (userType === 'hr') {
            response = await HRService.auth.verifyToken(token);
          } else {
            response = await authService.verifyToken();
          }
          
          if (response.success) {
            dispatch({
              type: AUTH_ACTIONS.SET_USER,
              payload: {
                user: response.data,
                userType: userType
              }
            });
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('userType');
            dispatch({ type: AUTH_ACTIONS.LOGOUT });
          }
        } catch (error) {
          localStorage.removeItem('token');
          localStorage.removeItem('userType');
          dispatch({ type: AUTH_ACTIONS.LOGOUT });
        }
      } else {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      }
    };

    checkAuthStatus();
  }, []);

  // Generic login function that can handle both admin and HR
  const login = (userData, token, userType = 'admin') => {
    localStorage.setItem('token', token);
    localStorage.setItem('userType', userType);
    
    // For HR users, check if they need to select a company
    if (userType === 'hr' && userData.companies && userData.companies.length > 1) {
      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: {
          user: userData,
          token: token,
          userType: userType
        }
      });
      dispatch({
        type: AUTH_ACTIONS.SET_COMPANY_SELECTION,
        payload: true
      });
    } else {
      // For admin or HR with single company, proceed normally
      const selectedCompany = userType === 'hr' && userData.companies && userData.companies.length === 1 
        ? userData.companies[0] 
        : null;
      
      if (selectedCompany) {
        localStorage.setItem('selectedCompany', JSON.stringify(selectedCompany));
      }
      
      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: {
          user: userData,
          token: token,
          userType: userType
        }
      });
      
      if (selectedCompany) {
        dispatch({
          type: AUTH_ACTIONS.SELECT_COMPANY,
          payload: selectedCompany
        });
      }
    }
    
    toast.success('Login successful!');
  };

  // System Admin login function
  const loginSystemAdmin = async (email, password) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      const response = await authService.login(email, password);
      
      if (response.success) {
        login(response.data.systemAdmin, response.data.token, 'admin');
        return { success: true };
      } else {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_FAILURE,
          payload: response.message,
        });
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed';
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: errorMessage,
      });
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // HR login function
  const loginHR = async (email, password) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      const response = await HRService.auth.login(email, password);
      
      if (response.success) {
        login(response.data.hr, response.data.token, 'hr');
        return { success: true };
      } else {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_FAILURE,
          payload: response.message,
        });
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed';
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: errorMessage,
      });
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Select company function
  const selectCompany = async (company) => {
    try {
      // Call backend to update selected company
      if (state.userType === 'hr') {
        await HRService.auth.selectCompany(company._id);
      }
      
      localStorage.setItem('selectedCompany', JSON.stringify(company));
      dispatch({
        type: AUTH_ACTIONS.SELECT_COMPANY,
        payload: company
      });
      toast.success(`Selected ${company.name}`);
    } catch (error) {
      console.error('Error selecting company:', error);
      toast.error('Failed to select company');
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Call logout API if needed
      if (state.userType === 'hr') {
        await HRService.auth.logout();
      } else {
        await authService.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear all stored data
      localStorage.removeItem('token');
      localStorage.removeItem('userType');
      localStorage.removeItem('selectedCompany');
      
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      toast.success('Logged out successfully');
    }
  };

  // Update user profile (works for both systemAdmin and HR)
  const updateUser = (updatedUser) => {
    dispatch({
      type: AUTH_ACTIONS.UPDATE_USER,
      payload: updatedUser
    });
  };

  // Update system admin profile
  const updateProfile = async (profileData) => {
    try {
      let response;
      
      if (state.userType === 'hr') {
        response = await HRService.auth.updateProfile(profileData);
      } else {
        response = await authService.updateProfile(profileData);
      }
      
      if (response.success) {
        dispatch({
          type: AUTH_ACTIONS.UPDATE_USER,
          payload: response.data,
        });
        toast.success('Profile updated successfully!');
        return { success: true };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Profile update failed';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Change password (works for both systemAdmin and HR)
  const changePassword = async (oldPassword, newPassword) => {
    try {
      let response;
      
      if (state.userType === 'hr') {
        response = await HRService.auth.changePassword(oldPassword, newPassword);
      } else {
        response = await authService.changePassword(oldPassword, newPassword);
      }
      
      if (response.success) {
        toast.success('Password changed successfully!');
        return { success: true };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Password change failed';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Request password reset
  const requestPasswordReset = async (email) => {
    try {
      const response = await authService.requestPasswordReset(email);
      
      if (response.success) {
        toast.success(response.message);
        return { success: true, message: response.message };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Password reset request failed';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Reset password using token
  const resetPassword = async (token, newPassword) => {
    try {
      const response = await authService.resetPassword(token, newPassword);
      
      if (response.success) {
        toast.success('Password reset successfully!');
        return { success: true };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Password reset failed';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Update account settings
  const updateAccountSettings = async (settings) => {
    try {
      const response = await authService.updateAccountSettings(settings);
      
      if (response.success) {
        dispatch({
          type: AUTH_ACTIONS.UPDATE_USER,
          payload: response.data,
        });
        toast.success('Account settings updated successfully!');
        return { success: true };
      } else {
        toast.error(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Account settings update failed';
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // Get security information
  const getSecurityInfo = async () => {
    try {
      const response = await authService.getSecurityInfo();
      return response;
    } catch (error) {
      throw error;
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Check if user has specific role
  const hasRole = (role) => {
    if (!state.user) return false;
    
    if (state.userType === 'hr') {
      return role === 'hr';
    } else {
      return state.user.role === role;
    }
  };

  // Check if user has permission (for HR users)
  const hasPermission = (permission) => {
    if (state.userType !== 'hr' || !state.user?.permissions) return false;
    return state.user.permissions[permission] === true;
  };

  const value = {
    // State
    user: state.user,
    systemAdmin: state.userType === 'admin' ? state.user : null,
    admin: state.userType === 'admin' ? state.user : null, // For backward compatibility
    token: state.token,
    userType: state.userType,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    selectedCompany: state.selectedCompany,
    needsCompanySelection: state.needsCompanySelection,
    
    // Functions
    login, // Generic login function
    loginSystemAdmin,
    loginAdmin: loginSystemAdmin, // For backward compatibility
    loginHR,
    selectCompany, // New function
    logout,
    updateUser,
    updateProfile,
    changePassword,
    requestPasswordReset,
    resetPassword,
    updateAccountSettings,
    getSecurityInfo,
    clearError,
    hasRole,
    hasPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext; 