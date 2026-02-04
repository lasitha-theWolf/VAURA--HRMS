import React, { createContext, useContext, useReducer, useEffect } from 'react';
import config from '../config/config';

// HR Context
const HRContext = createContext();

// HR Reducer
const hrReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };
    case 'SET_HR_PERSONNEL':
      return {
        ...state,
        hrPersonnel: action.payload,
        loading: false,
        error: null
      };
    case 'ADD_HR_PERSONNEL':
      return {
        ...state,
        hrPersonnel: [action.payload, ...state.hrPersonnel]
      };
    case 'UPDATE_HR_PERSONNEL':
      return {
        ...state,
        hrPersonnel: state.hrPersonnel.map(hr => 
          hr._id === action.payload._id ? action.payload : hr
        )
      };
    case 'DELETE_HR_PERSONNEL':
      return {
        ...state,
        hrPersonnel: state.hrPersonnel.filter(hr => hr._id !== action.payload)
      };
    case 'SET_PENDING_REGISTRATIONS':
      return {
        ...state,
        pendingRegistrations: action.payload,
        loading: false,
        error: null
      };
    case 'ADD_PENDING_REGISTRATION':
      return {
        ...state,
        pendingRegistrations: [action.payload, ...state.pendingRegistrations]
      };
    case 'REMOVE_PENDING_REGISTRATION':
      return {
        ...state,
        pendingRegistrations: state.pendingRegistrations.filter(
          registration => registration._id !== action.payload
        )
      };
    case 'SET_HR_STATISTICS':
      return {
        ...state,
        statistics: action.payload,
        loading: false,
        error: null
      };
    case 'SET_PAGINATION':
      return {
        ...state,
        pagination: action.payload
      };
    case 'SET_SEARCH_TERM':
      return {
        ...state,
        searchTerm: action.payload
      };
    case 'SET_CURRENT_PAGE':
      return {
        ...state,
        currentPage: action.payload
      };
    default:
      return state;
  }
};

// Initial State
const initialState = {
  hrPersonnel: [],
  pendingRegistrations: [],
  statistics: {
    totalHR: 0,
    activeHR: 0,
    inactiveHR: 0,
    pendingRegistrations: 0
  },
  pagination: {
    current: 1,
    pages: 1,
    total: 0,
    limit: 10
  },
  searchTerm: '',
  currentPage: 1,
  loading: false,
  error: null
};

// HR Provider Component
export const HRProvider = ({ children }) => {
  const [state, dispatch] = useReducer(hrReducer, initialState);

  // Helper function to get auth token
  const getAuthToken = () => localStorage.getItem('token');

  // Helper function to handle API errors
  const handleApiError = (error, dispatch) => {
    console.error('API Error:', error);
    dispatch({ 
      type: 'SET_ERROR', 
      payload: error.message || 'An error occurred' 
    });
  };

  // Fetch all HR personnel
  const fetchHRPersonnel = async (page = 1, limit = 10, search = '') => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const token = getAuthToken();
      const response = await fetch(
        `${config.API_BASE_URL}/hr/management?page=${page}&limit=${limit}&search=${search}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch HR personnel');
      }

      const data = await response.json();
      
      dispatch({ type: 'SET_HR_PERSONNEL', payload: data.data.hrPersonnel });
      dispatch({ type: 'SET_PAGINATION', payload: data.data.pagination });
      dispatch({ type: 'SET_CURRENT_PAGE', payload: page });
      dispatch({ type: 'SET_SEARCH_TERM', payload: search });

    } catch (error) {
      handleApiError(error, dispatch);
    }
  };

  // Create new HR personnel
  const createHRPersonnel = async (hrData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const token = getAuthToken();
      const response = await fetch(`${config.API_BASE_URL}/hr/management`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(hrData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create HR personnel');
      }

      const data = await response.json();
      
      // Add to pending registrations
      dispatch({ type: 'ADD_PENDING_REGISTRATION', payload: data.data.registration });
      
      return data;

    } catch (error) {
      handleApiError(error, dispatch);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Update HR personnel
  const updateHRPersonnel = async (hrId, updateData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const token = getAuthToken();
      const response = await fetch(`${config.API_BASE_URL}/hr/management/${hrId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update HR personnel');
      }

      const data = await response.json();
      
      dispatch({ type: 'UPDATE_HR_PERSONNEL', payload: data.data });
      
      return data;

    } catch (error) {
      handleApiError(error, dispatch);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Toggle HR status (activate/deactivate)
  const toggleHRStatus = async (hrId, isActive) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const token = getAuthToken();
      const action = isActive ? 'deactivate' : 'activate';
      
      const response = await fetch(`${config.API_BASE_URL}/hr/management/${hrId}/${action}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${action} HR personnel`);
      }

      const data = await response.json();
      
      dispatch({ type: 'UPDATE_HR_PERSONNEL', payload: data.data });
      
      return data;

    } catch (error) {
      handleApiError(error, dispatch);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Fetch pending registrations
  const fetchPendingRegistrations = async (page = 1, limit = 10) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const token = getAuthToken();
      const response = await fetch(
        `${config.API_BASE_URL}/hr/management/pending-registrations?page=${page}&limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch pending registrations');
      }

      const data = await response.json();
      
      dispatch({ type: 'SET_PENDING_REGISTRATIONS', payload: data.data.registrations });

    } catch (error) {
      handleApiError(error, dispatch);
    }
  };

  // Fetch HR statistics
  const fetchHRStatistics = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const token = getAuthToken();
      const response = await fetch(`${config.API_BASE_URL}/hr/management/statistics`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch HR statistics');
      }

      const data = await response.json();
      
      dispatch({ type: 'SET_HR_STATISTICS', payload: data.data });

    } catch (error) {
      handleApiError(error, dispatch);
    }
  };

  // Get HR by company
  const fetchHRByCompany = async (companyId, page = 1, limit = 10) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const token = getAuthToken();
      const response = await fetch(
        `${config.API_BASE_URL}/hr/management/company/${companyId}?page=${page}&limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch HR personnel for company');
      }

      const data = await response.json();
      
      dispatch({ type: 'SET_HR_PERSONNEL', payload: data.data.hrPersonnel });
      dispatch({ type: 'SET_PAGINATION', payload: data.data.pagination });

      return data;

    } catch (error) {
      handleApiError(error, dispatch);
      throw error;
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  // Context value
  const value = {
    // State
    ...state,
    
    // Actions
    fetchHRPersonnel,
    createHRPersonnel,
    updateHRPersonnel,
    toggleHRStatus,
    fetchPendingRegistrations,
    fetchHRStatistics,
    fetchHRByCompany,
    clearError
  };

  return (
    <HRContext.Provider value={value}>
      {children}
    </HRContext.Provider>
  );
};

// Custom hook to use HR context
export const useHR = () => {
  const context = useContext(HRContext);
  if (!context) {
    throw new Error('useHR must be used within a HRProvider');
  }
  return context;
};

export default HRContext; 