import { useState, useEffect } from 'react';
import HRDataService from '../services/HR/HRDataService';

// Custom hook for fetching companies
export const useCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCompanies = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await HRDataService.companies.getAllCompanies();
      setCompanies(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  return { companies, loading, error, refetch: fetchCompanies };
};

// Custom hook for fetching departments
export const useDepartments = (companyId = null) => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDepartments = async () => {
    setLoading(true);
    setError(null);
    try {
      let response;
      if (companyId) {
        response = await HRDataService.departments.getDepartmentsByCompany(companyId);
      } else {
        response = await HRDataService.departments.getAllDepartments();
      }
      setDepartments(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [companyId]);

  return { departments, loading, error, refetch: fetchDepartments };
};

// Custom hook for fetching employees
export const useEmployees = (filters = {}) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  const fetchEmployees = async (page = 1, limit = 10) => {
    setLoading(true);
    setError(null);
    try {
      // Get selected company from localStorage
      const selectedCompany = JSON.parse(localStorage.getItem('selectedCompany') || 'null');
      
      // Add company filter if available
      const filtersWithCompany = {
        ...filters,
        ...(selectedCompany && { company: selectedCompany._id })
      };
      
      const response = await HRDataService.employees.getAllEmployees(page, limit, filtersWithCompany);
      setEmployees(response.data || []);
      setPagination({
        page: response.page || 1,
        limit: response.limit || 10,
        total: response.total || 0,
        totalPages: response.totalPages || 0
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [filters]);

  return { 
    employees, 
    loading, 
    error, 
    pagination,
    refetch: fetchEmployees 
  };
};

// Custom hook for fetching employee statistics
export const useEmployeeStatistics = () => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStatistics = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get selected company from localStorage
      const selectedCompany = JSON.parse(localStorage.getItem('selectedCompany') || 'null');
      
      // Add company filter if available
      const filters = selectedCompany ? { company: selectedCompany._id } : {};
      
      const response = await HRDataService.employees.getEmployeeStatistics(filters);
      setStatistics(response.data || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  return { statistics, loading, error, refetch: fetchStatistics };
};

// Custom hook for fetching attendance data
export const useAttendance = (filters = {}) => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAttendance = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await HRDataService.attendance.getAttendanceRecords(1, 10, filters);
      setAttendance(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [filters]);

  return { attendance, loading, error, refetch: fetchAttendance };
};

// Custom hook for fetching leave data
export const useLeave = (filters = {}) => {
  const [leave, setLeave] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLeave = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await HRDataService.leave.getLeaveRequests(1, 10, filters);
      setLeave(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeave();
  }, [filters]);

  return { leave, loading, error, refetch: fetchLeave };
};

// Custom hook for fetching payroll data
export const usePayroll = (filters = {}) => {
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPayroll = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await HRDataService.payroll.getPayrollRecords(1, 10, filters);
      setPayroll(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, [filters]);

  return { payroll, loading, error, refetch: fetchPayroll };
};

// Custom hook for fetching performance data
export const usePerformance = (filters = {}) => {
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPerformance = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await HRDataService.performance.getPerformanceReviews(1, 10, filters);
      setPerformance(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, [filters]);

  return { performance, loading, error, refetch: fetchPerformance };
};

// Custom hook for fetching reports data
export const useReports = (reportType = 'dashboard', filters = {}) => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      let response;
      switch (reportType) {
        case 'dashboard':
          response = await HRDataService.reports.getDashboardReports();
          break;
        case 'employees':
          response = await HRDataService.reports.getEmployeeReports(filters);
          break;
        case 'attendance':
          response = await HRDataService.reports.getAttendanceReports(filters);
          break;
        case 'leave':
          response = await HRDataService.reports.getLeaveReports(filters);
          break;
        case 'payroll':
          response = await HRDataService.reports.getPayrollReports(filters);
          break;
        case 'performance':
          response = await HRDataService.reports.getPerformanceReports(filters);
          break;
        default:
          response = await HRDataService.reports.getDashboardReports();
      }
      setReports(response.data || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [reportType, filters]);

  return { reports, loading, error, refetch: fetchReports };
}; 