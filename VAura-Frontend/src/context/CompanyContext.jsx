import React, { createContext, useContext, useState, useCallback } from 'react';
import CompanyService from '../services/Admin/CompanyService';
import { toast } from 'react-hot-toast';

const CompanyContext = createContext();

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};

export const CompanyProvider = ({ children }) => {
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [companyStats, setCompanyStats] = useState(null);

  // Get all companies
  const getAllCompanies = useCallback(async (page = 1, limit = 10, search = '') => {
    setIsLoading(true);
    try {
      const response = await CompanyService.getAllCompanies(page, limit, search);
      if (response.success) {
        setCompanies(response.data);
        setPagination(response.pagination);
      } else {
        toast.error(response.message || 'Failed to fetch companies');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch companies');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get company by ID
  const getCompanyById = useCallback(async (id) => {
    setIsLoading(true);
    try {
      const response = await CompanyService.getCompanyById(id);
      if (response.success) {
        return response.data;
      } else {
        toast.error(response.message || 'Failed to fetch company');
        return null;
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch company');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create new company
  const createCompany = useCallback(async (companyData) => {
    setIsLoading(true);
    try {
      const response = await CompanyService.createCompany(companyData);
      if (response.success) {
        toast.success(response.message || 'Company created successfully');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message || 'Failed to create company');
        return { success: false, message: response.message };
      }
    } catch (error) {
      toast.error(error.message || 'Failed to create company');
      return { success: false, message: error.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update company
  const updateCompany = useCallback(async (id, companyData) => {
    setIsLoading(true);
    try {
      const response = await CompanyService.updateCompany(id, companyData);
      if (response.success) {
        toast.success(response.message || 'Company updated successfully');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message || 'Failed to update company');
        return { success: false, message: response.message };
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update company');
      return { success: false, message: error.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Activate company
  const activateCompany = useCallback(async (id) => {
    setIsLoading(true);
    try {
      const response = await CompanyService.activateCompany(id);
      if (response.success) {
        toast.success(response.message || 'Company activated successfully');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message || 'Failed to activate company');
        return { success: false, message: response.message };
      }
    } catch (error) {
      toast.error(error.message || 'Failed to activate company');
      return { success: false, message: error.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Deactivate company
  const deactivateCompany = useCallback(async (id) => {
    setIsLoading(true);
    try {
      const response = await CompanyService.deactivateCompany(id);
      if (response.success) {
        toast.success(response.message || 'Company deactivated successfully');
        return { success: true, data: response.data };
      } else {
        toast.error(response.message || 'Failed to deactivate company');
        return { success: false, message: response.message };
      }
    } catch (error) {
      toast.error(error.message || 'Failed to deactivate company');
      return { success: false, message: error.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Delete company
  const deleteCompany = useCallback(async (id) => {
    setIsLoading(true);
    try {
      const response = await CompanyService.deleteCompany(id);
      if (response.success) {
        toast.success(response.message || 'Company deleted successfully');
        return { success: true };
      } else {
        toast.error(response.message || 'Failed to delete company');
        return { success: false, message: response.message };
      }
    } catch (error) {
      toast.error(error.message || 'Failed to delete company');
      return { success: false, message: error.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get company statistics
  const getCompanyStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await CompanyService.getCompanyStats();
      if (response.success) {
        setCompanyStats(response.data);
        return response.data;
      } else {
        toast.error(response.message || 'Failed to fetch company statistics');
        return null;
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch company statistics');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = {
    companies,
    isLoading,
    pagination,
    companyStats,
    getAllCompanies,
    getCompanyById,
    createCompany,
    updateCompany,
    activateCompany,
    deactivateCompany,
    deleteCompany,
    getCompanyStats,
  };

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}; 