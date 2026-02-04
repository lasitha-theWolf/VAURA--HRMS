import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, isLoading, user, selectedCompany, needsCompanySelection, userType } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="xl" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    // Determine redirect based on current path
    const isHRPath = location.pathname.startsWith('/hr');
    const redirectTo = isHRPath ? '/hr/login' : '/admin/login';
    return <Navigate to={redirectTo} replace />;
  }

  // Check if user has required role
  if (allowedRoles.length > 0) {
    // Use userType from auth context directly instead of trying to guess from user object
    const currentUserType = userType === 'hr' ? 'hr' : 'admin';
    
    if (!allowedRoles.includes(currentUserType)) {
      // Redirect to appropriate dashboard based on user type
      if (currentUserType === 'hr') {
        return <Navigate to="/hr/dashboard" replace />;
      } else {
        return <Navigate to="/admin/dashboard" replace />;
      }
    }
  }

  // For HR users, check if they need to select a company
  if (user.companies && user.companies.length > 1 && !selectedCompany && needsCompanySelection) {
    return <Navigate to="/hr/company-selection" replace />;
  }

  return children;
};

export default ProtectedRoute; 