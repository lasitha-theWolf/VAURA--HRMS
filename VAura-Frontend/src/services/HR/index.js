// HR Services Index - Export all HR-related services
export { default as HRService } from './HRService.js';
export { default as HRDataService } from './HRDataService.js';

// Export individual API modules for direct access
export { 
  hrManagementAPI, 
  hrAuthAPI 
} from './HRService.js';

export {
  companyDataAPI,
  departmentDataAPI,
  employeeDataAPI,
  attendanceDataAPI,
  leaveDataAPI,
  payrollDataAPI,
  performanceDataAPI,
  recruitmentDataAPI,
  reportsDataAPI,
  settingsDataAPI
} from './HRDataService.js'; 