import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { AdminProvider } from './context/AdminContext';
import { CompanyProvider } from './context/CompanyContext';
import { HRProvider } from './context/HRContext';
import { ThemeProvider } from './context/ThemeContext';
import LandingPage from './pages/LandingPage';
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminManagement from './pages/Admin/AdminManagement';
import HRManagement from './pages/Admin/HRManagement';
import CompanyManagement from './pages/Admin/CompanyManagement';
import PendingRegistrations from './pages/Admin/PendingRegistrations';
import HRCompanyAssignment from './pages/Admin/HRCompanyAssignment';
import AdminRegistration from './pages/Admin/AdminRegistration';
import AdminProfile from './pages/Admin/AdminProfile';
import HRLogin from './pages/HR/Authentication/HRLogin';
import HRForgotPassword from './pages/HR/Authentication/HRForgotPassword';
import HRResetPassword from './pages/HR/Authentication/HRResetPassword';
import HRDashboard from './pages/HR/Dashboard/HRDashboard';
import HRRegistration from './pages/HR/Authentication/HRRegistration';
import HRFreeTrialRegistration from './pages/HR/Authentication/HRFreeTrialRegistration';
import HRPasswordSetup from './pages/HR/Authentication/HRPasswordSetup';
import HRProfile from './pages/HR/Profile/HRProfile';
import AddEmployeeEnhanced from './pages/HR/EmployeeManagement/AddEmployeeEnhanced';
import AllEmployees from './pages/HR/EmployeeManagement/AllEmployees';
import EmployeeProfile from './pages/HR/EmployeeManagement/EmployeeProfile';
import EditEmployee from './pages/HR/EmployeeManagement/EditEmployee';
import EmployeeDirectory from './pages/HR/EmployeeManagement/EmployeeDirectory';
import HRTeamManagement from './pages/HR/Dashboard/HRManagement';
import CompanySelection from './components/CompanySelection';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/Layout/AdminLayout';
import HRLayout from './components/Layout/HRLayout';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <AdminProvider>
              <CompanyProvider>
                <HRProvider>
                  <Router>
                <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
                  <Routes>
                    {/* Landing page */}
                    <Route path="/" element={<LandingPage />} />
                    
                    {/* Public routes - Admin */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/register/:token" element={<AdminRegistration />} />
                    
                    {/* Public routes - HR */}
                    <Route path="/hr/login" element={<HRLogin />} />
                    <Route path="/hr/forgot-password" element={<HRForgotPassword />} />
                    <Route path="/hr/reset-password/:token" element={<HRResetPassword />} />
                    <Route path="/hr/company-selection" element={<CompanySelection />} />
                    <Route path="/hr/register/:token" element={<HRRegistration />} />
                    <Route path="/hr/free-trial" element={<HRFreeTrialRegistration />} />
                    <Route path="/hr/setup-password/:token" element={<HRPasswordSetup />} />
                    
                    {/* Protected admin routes */}
                    <Route path="/admin" element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminLayout />
                      </ProtectedRoute>
                    }>
                      <Route index element={<Navigate to="/admin/dashboard" replace />} />
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="management" element={<AdminManagement />} />
                      <Route path="hr-management" element={<HRManagement />} />
                      <Route path="pending-registrations" element={<PendingRegistrations />} />
                      <Route path="hr-assignment/:registrationId" element={<HRCompanyAssignment />} />
                      <Route path="companies" element={<CompanyManagement />} />
                      <Route path="profile" element={<AdminProfile />} />
                    </Route>
                    
                    {/* Protected HR routes */}
                    <Route path="/hr" element={
                      <ProtectedRoute allowedRoles={['hr']}>
                        <HRLayout />
                      </ProtectedRoute>
                    }>
                      <Route index element={<Navigate to="/hr/dashboard" replace />} />
                      <Route path="dashboard" element={<HRDashboard />} />
                      <Route path="hr-management" element={<HRTeamManagement />} />
                      <Route path="employees" element={<AllEmployees />} />
                      <Route path="employees/add" element={<AddEmployeeEnhanced />} />
                      <Route path="employees/:id" element={<EmployeeProfile />} />
                      <Route path="employees/:id/edit" element={<EditEmployee />} />
                      <Route path="employees/directory" element={<EmployeeDirectory />} />
                      <Route path="attendance" element={<div>HR Attendance Page - Coming Soon</div>} />
                      <Route path="attendance/reports" element={<div>Attendance Reports - Coming Soon</div>} />
                      <Route path="attendance/time-tracking" element={<div>Time Tracking - Coming Soon</div>} />
                      <Route path="attendance/overtime" element={<div>Overtime Management - Coming Soon</div>} />
                      <Route path="attendance/settings" element={<div>Attendance Settings - Coming Soon</div>} />
                      <Route path="leave" element={<div>HR Leave Page - Coming Soon</div>} />
                      <Route path="leave/calendar" element={<div>Leave Calendar - Coming Soon</div>} />
                      <Route path="leave/policies" element={<div>Leave Policies - Coming Soon</div>} />
                      <Route path="leave/balance" element={<div>Leave Balance - Coming Soon</div>} />
                      <Route path="leave/reports" element={<div>Leave Reports - Coming Soon</div>} />
                      <Route path="payroll" element={<div>Payroll Management - Coming Soon</div>} />
                      <Route path="payroll/salary" element={<div>Salary Management - Coming Soon</div>} />
                      <Route path="payroll/processing" element={<div>Payroll Processing - Coming Soon</div>} />
                      <Route path="payroll/benefits" element={<div>Benefits Management - Coming Soon</div>} />
                      <Route path="payroll/tax" element={<div>Tax Management - Coming Soon</div>} />
                      <Route path="payroll/reports" element={<div>Payroll Reports - Coming Soon</div>} />
                      <Route path="performance" element={<div>Performance Management - Coming Soon</div>} />
                      <Route path="performance/reviews" element={<div>Performance Reviews - Coming Soon</div>} />
                      <Route path="performance/goals" element={<div>Goal Setting - Coming Soon</div>} />
                      <Route path="performance/kpis" element={<div>KPI Tracking - Coming Soon</div>} />
                      <Route path="performance/feedback" element={<div>360 Feedback - Coming Soon</div>} />
                      <Route path="performance/reports" element={<div>Performance Reports - Coming Soon</div>} />
                      <Route path="recruitment" element={<div>Recruitment - Coming Soon</div>} />
                      <Route path="recruitment/jobs" element={<div>Job Postings - Coming Soon</div>} />
                      <Route path="recruitment/candidates" element={<div>Candidates - Coming Soon</div>} />
                      <Route path="recruitment/interviews" element={<div>Interviews - Coming Soon</div>} />
                      <Route path="recruitment/onboarding" element={<div>Onboarding - Coming Soon</div>} />
                      <Route path="recruitment/reports" element={<div>Recruitment Reports - Coming Soon</div>} />
                      <Route path="reports" element={<div>HR Reports Page - Coming Soon</div>} />
                      <Route path="reports/dashboard" element={<div>HR Dashboard Reports - Coming Soon</div>} />
                      <Route path="reports/employees" element={<div>Employee Reports - Coming Soon</div>} />
                      <Route path="reports/attendance" element={<div>Attendance Reports - Coming Soon</div>} />
                      <Route path="reports/leave" element={<div>Leave Reports - Coming Soon</div>} />
                      <Route path="reports/payroll" element={<div>Payroll Reports - Coming Soon</div>} />
                      <Route path="reports/performance" element={<div>Performance Reports - Coming Soon</div>} />
                      <Route path="reports/custom" element={<div>Custom Reports - Coming Soon</div>} />
                      <Route path="reports/export" element={<div>Export Data - Coming Soon</div>} />
                      <Route path="settings" element={<div>Settings - Coming Soon</div>} />
                      <Route path="settings/company" element={<div>Company Settings - Coming Soon</div>} />
                      <Route path="settings/departments" element={<div>Department Settings - Coming Soon</div>} />
                      <Route path="settings/roles" element={<div>Role Management - Coming Soon</div>} />
                      <Route path="settings/system" element={<div>System Configuration - Coming Soon</div>} />
                      <Route path="settings/data" element={<div>Data Management - Coming Soon</div>} />
                      <Route path="settings/backup" element={<div>Backup & Restore - Coming Soon</div>} />
                      <Route path="settings/api" element={<div>API Settings - Coming Soon</div>} />
                      <Route path="settings/security" element={<div>Security Settings - Coming Soon</div>} />
                      <Route path="profile" element={<HRProfile />} />
                    </Route>
                    
                    {/* Default redirect */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                  
                  {/* Toast notifications */}
                  <Toaster
                    position="top-right"
                    toastOptions={{
                      duration: 4000,
                      style: {
                        background: '#363636',
                        color: '#fff',
                      },
                      success: {
                        duration: 3000,
                        theme: {
                          primary: '#4aed88',
                        },
                      },
                      error: {
                        duration: 5000,
                        theme: {
                          primary: '#f56565',
                        },
                      },
                    }}
                  />
                </div>
                  </Router>
                </HRProvider>
              </CompanyProvider>
            </AdminProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App; 