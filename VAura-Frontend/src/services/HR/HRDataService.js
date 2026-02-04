// HR Data Service - Data fetching for HR module
import config from '../../config/config.js';

const API_BASE_URL = config.API_BASE_URL;

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const selectedCompany = JSON.parse(localStorage.getItem('selectedCompany') || 'null');
  
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
  
  // Add company header if selected
  if (selectedCompany) {
    headers['X-Selected-Company'] = selectedCompany._id;
  }
  
  return headers;
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'An error occurred');
  }
  
  return data;
};

// Helper function to handle file upload responses
const handleFileResponse = async (response) => {
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || 'An error occurred');
  }
  
  return response;
};

// Company Data API calls
export const companyDataAPI = {
  // Get all companies
  getAllCompanies: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/companies`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get company by ID
  getCompanyById: async (companyId) => {
    const response = await fetch(`${API_BASE_URL}/hr/companies/${companyId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get companies by HR user
  getCompaniesByHR: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/companies`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Search companies
  searchCompanies: async (searchTerm) => {
    const response = await fetch(`${API_BASE_URL}/hr/companies/search?q=${searchTerm}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Department Data API calls
export const departmentDataAPI = {
  // Get all departments
  getAllDepartments: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/departments`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get departments by company
  getDepartmentsByCompany: async (companyId) => {
    const response = await fetch(`${API_BASE_URL}/hr/departments/company/${companyId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get department by ID
  getDepartmentById: async (departmentId) => {
    const response = await fetch(`${API_BASE_URL}/hr/departments/${departmentId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Search departments
  searchDepartments: async (searchTerm) => {
    const response = await fetch(`${API_BASE_URL}/hr/departments/search?q=${searchTerm}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Employee Data API calls
export const employeeDataAPI = {
  // Get all employees
  getAllEmployees: async (page = 1, limit = 10, filters = {}) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/employees?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get employee by ID
  getEmployeeById: async (employeeId) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Create new employee
  createEmployee: async (employeeData) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(employeeData)
    });
    return handleResponse(response);
  },

  // Update employee
  updateEmployee: async (employeeId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData)
    });
    return handleResponse(response);
  },

  // Delete employee
  deleteEmployee: async (employeeId) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get employees by company
  getEmployeesByCompany: async (companyId, page = 1, limit = 10) => {
    const response = await fetch(
      `${API_BASE_URL}/hr/employees/company/${companyId}?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );
    return handleResponse(response);
  },

  // Get employees by department
  getEmployeesByDepartment: async (departmentId, page = 1, limit = 10) => {
    const response = await fetch(
      `${API_BASE_URL}/hr/employees/department/${departmentId}?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );
    return handleResponse(response);
  },

  // Search employees
  searchEmployees: async (searchTerm, filters = {}) => {
    const queryParams = new URLSearchParams({
      q: searchTerm,
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/employees/search?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get employee statistics
  getEmployeeStatistics: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/hr/employees/statistics?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get employee count by status
  getEmployeeCountByStatus: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/count-by-status`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get employee count by department
  getEmployeeCountByDepartment: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/count-by-department`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Employee History Data API calls
export const employeeHistoryDataAPI = {
  // Promotion History
  getPromotionHistory: async (employeeId) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}/promotions`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  createPromotion: async (employeeId, promotionData) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}/promotions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(promotionData)
    });
    return handleResponse(response);
  },

  updatePromotion: async (promotionId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/hr/promotions/${promotionId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData)
    });
    return handleResponse(response);
  },

  deletePromotion: async (promotionId) => {
    const response = await fetch(`${API_BASE_URL}/hr/promotions/${promotionId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Salary Revision History
  getSalaryRevisionHistory: async (employeeId, status = null) => {
    const queryParams = status ? `?status=${status}` : '';
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}/salary-revisions${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  createSalaryRevision: async (employeeId, revisionData) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}/salary-revisions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(revisionData)
    });
    return handleResponse(response);
  },

  updateSalaryRevision: async (revisionId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/hr/salary-revisions/${revisionId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData)
    });
    return handleResponse(response);
  },

  approveSalaryRevision: async (revisionId, approvalData) => {
    const response = await fetch(`${API_BASE_URL}/hr/salary-revisions/${revisionId}/approve`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(approvalData)
    });
    return handleResponse(response);
  },

  deleteSalaryRevision: async (revisionId) => {
    const response = await fetch(`${API_BASE_URL}/hr/salary-revisions/${revisionId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Resignation History
  getResignationHistory: async (employeeId) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}/resignations`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  createResignation: async (employeeId, resignationData) => {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${employeeId}/resignations`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(resignationData)
    });
    return handleResponse(response);
  },

  updateResignation: async (resignationId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/hr/resignations/${resignationId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData)
    });
    return handleResponse(response);
  },

  acceptResignation: async (resignationId, acceptanceData) => {
    const response = await fetch(`${API_BASE_URL}/hr/resignations/${resignationId}/accept`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(acceptanceData)
    });
    return handleResponse(response);
  },

  deleteResignation: async (resignationId) => {
    const response = await fetch(`${API_BASE_URL}/hr/resignations/${resignationId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Attendance Data API calls
export const attendanceDataAPI = {
  // Get attendance records
  getAttendanceRecords: async (page = 1, limit = 10, filters = {}) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/attendance?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get attendance by employee
  getAttendanceByEmployee: async (employeeId, startDate, endDate) => {
    const response = await fetch(
      `${API_BASE_URL}/hr/attendance/employee/${employeeId}?startDate=${startDate}&endDate=${endDate}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );
    return handleResponse(response);
  },

  // Get attendance statistics
  getAttendanceStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/attendance/statistics`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Leave Data API calls
export const leaveDataAPI = {
  // Get leave requests
  getLeaveRequests: async (page = 1, limit = 10, filters = {}) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/leave?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get leave by employee
  getLeaveByEmployee: async (employeeId) => {
    const response = await fetch(`${API_BASE_URL}/hr/leave/employee/${employeeId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get leave statistics
  getLeaveStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/leave/statistics`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Payroll Data API calls
export const payrollDataAPI = {
  // Get payroll records
  getPayrollRecords: async (page = 1, limit = 10, filters = {}) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/payroll?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get payroll by employee
  getPayrollByEmployee: async (employeeId) => {
    const response = await fetch(`${API_BASE_URL}/hr/payroll/employee/${employeeId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get payroll statistics
  getPayrollStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/payroll/statistics`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Performance Data API calls
export const performanceDataAPI = {
  // Get performance reviews
  getPerformanceReviews: async (page = 1, limit = 10, filters = {}) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/performance?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get performance by employee
  getPerformanceByEmployee: async (employeeId) => {
    const response = await fetch(`${API_BASE_URL}/hr/performance/employee/${employeeId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get performance statistics
  getPerformanceStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/performance/statistics`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Recruitment Data API calls
export const recruitmentDataAPI = {
  // Get job postings
  getJobPostings: async (page = 1, limit = 10, filters = {}) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/recruitment/jobs?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get candidates
  getCandidates: async (page = 1, limit = 10, filters = {}) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/recruitment/candidates?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get recruitment statistics
  getRecruitmentStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/recruitment/statistics`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Reports Data API calls
export const reportsDataAPI = {
  // Get dashboard reports
  getDashboardReports: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/reports/dashboard`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get employee reports
  getEmployeeReports: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    
    const response = await fetch(`${API_BASE_URL}/hr/reports/employees?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get attendance reports
  getAttendanceReports: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    
    const response = await fetch(`${API_BASE_URL}/hr/reports/attendance?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get leave reports
  getLeaveReports: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    
    const response = await fetch(`${API_BASE_URL}/hr/reports/leave?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get payroll reports
  getPayrollReports: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    
    const response = await fetch(`${API_BASE_URL}/hr/reports/payroll?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get performance reports
  getPerformanceReports: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    
    const response = await fetch(`${API_BASE_URL}/hr/reports/performance?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Export data
  exportData: async (type, filters = {}) => {
    const queryParams = new URLSearchParams({
      type,
      ...filters
    });
    
    const response = await fetch(`${API_BASE_URL}/hr/reports/export?${queryParams}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleFileResponse(response);
  }
};

// Settings Data API calls
export const settingsDataAPI = {
  // Get company settings
  getCompanySettings: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/settings/company`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get department settings
  getDepartmentSettings: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/settings/departments`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get role settings
  getRoleSettings: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/settings/roles`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Get system settings
  getSystemSettings: async () => {
    const response = await fetch(`${API_BASE_URL}/hr/settings/system`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// Combined HR Data Service
const HRDataService = {
  companies: companyDataAPI,
  departments: departmentDataAPI,
  employees: employeeDataAPI,
  employeeHistory: employeeHistoryDataAPI,
  attendance: attendanceDataAPI,
  leave: leaveDataAPI,
  payroll: payrollDataAPI,
  performance: performanceDataAPI,
  recruitment: recruitmentDataAPI,
  reports: reportsDataAPI,
  settings: settingsDataAPI
};

export default HRDataService; 