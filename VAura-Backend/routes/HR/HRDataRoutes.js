const express = require('express');
const router = express.Router();

// Controllers
const CompanyController = require('../../controllers/HR/CompanyController');
const DepartmentController = require('../../controllers/HR/DepartmentController');
const EmployeeController = require('../../controllers/HR/EmployeeController');
const AttendanceController = require('../../controllers/HR/AttendanceController');
const LeaveController = require('../../controllers/HR/LeaveController');
const PayrollController = require('../../controllers/HR/PayrollController');
const PerformanceController = require('../../controllers/HR/PerformanceController');
const RecruitmentController = require('../../controllers/HR/RecruitmentController');
const ReportsController = require('../../controllers/HR/ReportsController');
const EmployeeHistoryController = require('../../controllers/HR/EmployeeHistoryController');

// Middleware
const { protectHR } = require('../../middleware/HRAuthMiddleware');
const { enforceCompanyFilter, verifyCompanyAccess } = require('../../middleware/CompanyFilterMiddleware');

// ==================== COMPANY ROUTES ====================
// Get all companies (HR can view companies they have access to)
router.get('/companies', protectHR, CompanyController.getAllCompanies);

// Get company by ID
router.get('/companies/:companyId', protectHR, CompanyController.getCompanyById);

// Search companies
router.get('/companies/search', protectHR, CompanyController.searchCompanies);

// ==================== DEPARTMENT ROUTES ====================
// Get all departments (with company filter enforced)
router.get('/departments', protectHR, enforceCompanyFilter, DepartmentController.getAllDepartments);

// Get departments by company (with company access verification)
router.get('/departments/company/:companyId', protectHR, verifyCompanyAccess, DepartmentController.getDepartmentsByCompany);

// Get department by ID (with company filter enforced)
router.get('/departments/:departmentId', protectHR, enforceCompanyFilter, DepartmentController.getDepartmentById);

// Create new department (with company filter enforced)
router.post('/departments', protectHR, enforceCompanyFilter, DepartmentController.createDepartment);

// Update department (with company filter enforced)
router.put('/departments/:departmentId', protectHR, enforceCompanyFilter, DepartmentController.updateDepartment);

// Delete department (with company filter enforced)
router.delete('/departments/:departmentId', protectHR, enforceCompanyFilter, DepartmentController.deleteDepartment);

// Search departments (with company filter enforced)
router.get('/departments/search', protectHR, enforceCompanyFilter, DepartmentController.searchDepartments);

// ==================== EMPLOYEE ROUTES ====================
// Get all employees (with company filter enforced)
router.get('/employees', protectHR, enforceCompanyFilter, EmployeeController.getAllEmployees);

// Get employee by ID (with company filter enforced)
router.get('/employees/:employeeId', protectHR, enforceCompanyFilter, EmployeeController.getEmployeeById);

// Create new employee (with company filter enforced)
router.post('/employees', protectHR, enforceCompanyFilter, EmployeeController.createEmployee);

// Update employee (with company filter enforced)
router.put('/employees/:employeeId', protectHR, enforceCompanyFilter, EmployeeController.updateEmployee);

// Update employee documents (with company filter enforced)
router.put('/employees/:employeeId/documents', protectHR, enforceCompanyFilter, EmployeeController.updateEmployeeDocuments);

// Delete employee (with company filter enforced)
router.delete('/employees/:employeeId', protectHR, enforceCompanyFilter, EmployeeController.deleteEmployee);

// Get employees by company (with company access verification)
router.get('/employees/company/:companyId', protectHR, verifyCompanyAccess, EmployeeController.getEmployeesByCompany);

// Get employees by department (with company filter enforced)
router.get('/employees/department/:departmentId', protectHR, enforceCompanyFilter, EmployeeController.getEmployeesByDepartment);

// Search employees (with company filter enforced)
router.get('/employees/search', protectHR, enforceCompanyFilter, EmployeeController.searchEmployees);

// Get employee statistics (with company filter enforced)
router.get('/employees/statistics', protectHR, enforceCompanyFilter, EmployeeController.getEmployeeStatistics);

// Get employee count by status (with company filter enforced)
router.get('/employees/count-by-status', protectHR, enforceCompanyFilter, EmployeeController.getEmployeeCountByStatus);

// Get employee count by department (with company filter enforced)
router.get('/employees/count-by-department', protectHR, enforceCompanyFilter, EmployeeController.getEmployeeCountByDepartment);

// ==================== EMPLOYEE HISTORY ROUTES ====================
// Promotion History Routes (with company filter enforced)
router.get('/employees/:employeeId/promotions', protectHR, enforceCompanyFilter, EmployeeHistoryController.getPromotionHistory);
router.post('/employees/:employeeId/promotions', protectHR, enforceCompanyFilter, EmployeeHistoryController.createPromotion);
router.put('/promotions/:promotionId', protectHR, enforceCompanyFilter, EmployeeHistoryController.updatePromotion);
router.delete('/promotions/:promotionId', protectHR, enforceCompanyFilter, EmployeeHistoryController.deletePromotion);

// Salary Revision History Routes (with company filter enforced)
router.get('/employees/:employeeId/salary-revisions', protectHR, enforceCompanyFilter, EmployeeHistoryController.getSalaryRevisionHistory);
router.post('/employees/:employeeId/salary-revisions', protectHR, enforceCompanyFilter, EmployeeHistoryController.createSalaryRevision);
router.put('/salary-revisions/:revisionId', protectHR, enforceCompanyFilter, EmployeeHistoryController.updateSalaryRevision);
router.patch('/salary-revisions/:revisionId/approve', protectHR, enforceCompanyFilter, EmployeeHistoryController.approveSalaryRevision);
router.delete('/salary-revisions/:revisionId', protectHR, enforceCompanyFilter, EmployeeHistoryController.deleteSalaryRevision);

// Resignation History Routes (with company filter enforced)
router.get('/employees/:employeeId/resignations', protectHR, enforceCompanyFilter, EmployeeHistoryController.getResignationHistory);
router.post('/employees/:employeeId/resignations', protectHR, enforceCompanyFilter, EmployeeHistoryController.createResignation);
router.put('/resignations/:resignationId', protectHR, enforceCompanyFilter, EmployeeHistoryController.updateResignation);
router.patch('/resignations/:resignationId/accept', protectHR, enforceCompanyFilter, EmployeeHistoryController.acceptResignation);
router.delete('/resignations/:resignationId', protectHR, enforceCompanyFilter, EmployeeHistoryController.deleteResignation);

// ==================== ATTENDANCE ROUTES ====================
// Get attendance records (with company filter enforced)
router.get('/attendance', protectHR, enforceCompanyFilter, AttendanceController.getAttendanceRecords);

// Get attendance by employee (with company filter enforced)
router.get('/attendance/employee/:employeeId', protectHR, enforceCompanyFilter, AttendanceController.getAttendanceByEmployee);

// Create attendance record (with company filter enforced)
router.post('/attendance', protectHR, enforceCompanyFilter, AttendanceController.createAttendanceRecord);

// Update attendance record (with company filter enforced)
router.put('/attendance/:attendanceId', protectHR, enforceCompanyFilter, AttendanceController.updateAttendanceRecord);

// Delete attendance record (with company filter enforced)
router.delete('/attendance/:attendanceId', protectHR, enforceCompanyFilter, AttendanceController.deleteAttendanceRecord);

// Get attendance statistics (with company filter enforced)
router.get('/attendance/statistics', protectHR, enforceCompanyFilter, AttendanceController.getAttendanceStatistics);

// ==================== LEAVE ROUTES ====================
// Get leave requests (with company filter enforced)
router.get('/leave', protectHR, enforceCompanyFilter, LeaveController.getLeaveRequests);

// Get leave by employee (with company filter enforced)
router.get('/leave/employee/:employeeId', protectHR, enforceCompanyFilter, LeaveController.getLeaveByEmployee);

// Create leave request (with company filter enforced)
router.post('/leave', protectHR, enforceCompanyFilter, LeaveController.createLeaveRequest);

// Update leave request (with company filter enforced)
router.put('/leave/:leaveId', protectHR, enforceCompanyFilter, LeaveController.updateLeaveRequest);

// Approve/Reject leave request (with company filter enforced)
router.patch('/leave/:leaveId/status', protectHR, enforceCompanyFilter, LeaveController.updateLeaveStatus);

// Delete leave request (with company filter enforced)
router.delete('/leave/:leaveId', protectHR, enforceCompanyFilter, LeaveController.deleteLeaveRequest);

// Get leave statistics (with company filter enforced)
router.get('/leave/statistics', protectHR, enforceCompanyFilter, LeaveController.getLeaveStatistics);

// ==================== PAYROLL ROUTES ====================
// Get payroll records (with company filter enforced)
router.get('/payroll', protectHR, enforceCompanyFilter, PayrollController.getPayrollRecords);

// Get payroll by employee (with company filter enforced)
router.get('/payroll/employee/:employeeId', protectHR, enforceCompanyFilter, PayrollController.getPayrollByEmployee);

// Create payroll record (with company filter enforced)
router.post('/payroll', protectHR, enforceCompanyFilter, PayrollController.createPayrollRecord);

// Update payroll record (with company filter enforced)
router.put('/payroll/:payrollId', protectHR, enforceCompanyFilter, PayrollController.updatePayrollRecord);

// Delete payroll record (with company filter enforced)
router.delete('/payroll/:payrollId', protectHR, enforceCompanyFilter, PayrollController.deletePayrollRecord);

// Get payroll statistics (with company filter enforced)
router.get('/payroll/statistics', protectHR, enforceCompanyFilter, PayrollController.getPayrollStatistics);

// ==================== PERFORMANCE ROUTES ====================
// Get performance reviews (with company filter enforced)
router.get('/performance', protectHR, enforceCompanyFilter, PerformanceController.getPerformanceReviews);

// Get performance by employee (with company filter enforced)
router.get('/performance/employee/:employeeId', protectHR, enforceCompanyFilter, PerformanceController.getPerformanceByEmployee);

// Create performance review (with company filter enforced)
router.post('/performance', protectHR, enforceCompanyFilter, PerformanceController.createPerformanceReview);

// Update performance review (with company filter enforced)
router.put('/performance/:reviewId', protectHR, enforceCompanyFilter, PerformanceController.updatePerformanceReview);

// Delete performance review (with company filter enforced)
router.delete('/performance/:reviewId', protectHR, enforceCompanyFilter, PerformanceController.deletePerformanceReview);

// Get performance statistics (with company filter enforced)
router.get('/performance/statistics', protectHR, enforceCompanyFilter, PerformanceController.getPerformanceStatistics);

// ==================== RECRUITMENT ROUTES ====================
// Get job postings (with company filter enforced)
router.get('/recruitment/jobs', protectHR, enforceCompanyFilter, RecruitmentController.getJobPostings);

// Get candidates (with company filter enforced)
router.get('/recruitment/candidates', protectHR, enforceCompanyFilter, RecruitmentController.getCandidates);

// Create job posting (with company filter enforced)
router.post('/recruitment/jobs', protectHR, enforceCompanyFilter, RecruitmentController.createJobPosting);

// Update job posting (with company filter enforced)
router.put('/recruitment/jobs/:jobId', protectHR, enforceCompanyFilter, RecruitmentController.updateJobPosting);

// Delete job posting (with company filter enforced)
router.delete('/recruitment/jobs/:jobId', protectHR, enforceCompanyFilter, RecruitmentController.deleteJobPosting);

// Get recruitment statistics (with company filter enforced)
router.get('/recruitment/statistics', protectHR, enforceCompanyFilter, RecruitmentController.getRecruitmentStatistics);

// ==================== REPORTS ROUTES ====================
// Get dashboard reports (with company filter enforced)
router.get('/reports/dashboard', protectHR, enforceCompanyFilter, ReportsController.getDashboardReports);

// Get employee reports (with company filter enforced)
router.get('/reports/employees', protectHR, enforceCompanyFilter, ReportsController.getEmployeeReports);

// Get attendance reports (with company filter enforced)
router.get('/reports/attendance', protectHR, enforceCompanyFilter, ReportsController.getAttendanceReports);

// Get leave reports (with company filter enforced)
router.get('/reports/leave', protectHR, enforceCompanyFilter, ReportsController.getLeaveReports);

// Get payroll reports (with company filter enforced)
router.get('/reports/payroll', protectHR, enforceCompanyFilter, ReportsController.getPayrollReports);

// Get performance reports (with company filter enforced)
router.get('/reports/performance', protectHR, enforceCompanyFilter, ReportsController.getPerformanceReports);

// Export data (with company filter enforced)
router.get('/reports/export', protectHR, enforceCompanyFilter, ReportsController.exportData);

module.exports = router; 