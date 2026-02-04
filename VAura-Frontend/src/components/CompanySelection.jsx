import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCompanies } from '../hooks/useHRData';
import LoadingSpinner from './LoadingSpinner';
import { 
  Building2, 
  CheckCircle, 
  ArrowRight, 
  Users, 
  MapPin, 
  Globe,
  Star,
  TrendingUp,
  Calendar,
  Shield,
  Zap
} from 'lucide-react';

const CompanySelection = () => {
  const { user, selectCompany } = useAuth();
  const navigate = useNavigate();
  const { companies, loading, error } = useCompanies();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCompanySelect = async (company) => {
    try {
      setIsSubmitting(true);
      await selectCompany(company);
      navigate('/hr/dashboard', { replace: true });
    } catch (error) {
      console.error('Error selecting company:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCompanyId) return;

    const company = companies.find(c => c._id === selectedCompanyId);
    if (company) {
      await handleCompanySelect(company);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900">
        <div className="text-center">
          <LoadingSpinner size="xl" />
          <p className="mt-4 text-gray-300">Loading your companies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Access Error</h2>
          <p className="text-gray-300 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float-delayed"></div>
        <div className="absolute bottom-20 left-1/4 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-float-delayed-2"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mr-4 shadow-xl">
                <Building2 className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  VAura
                </h1>
                <p className="text-sm font-medium text-gray-300">Human Resources Management</p>
              </div>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-4">
              Welcome back, {user?.firstName}! 👋
            </h2>
            <p className="text-xl text-gray-300 mb-2">
              Please select a company to continue
            </p>
            <p className="text-gray-400">
              You have access to {companies.length} compan{companies.length === 1 ? 'y' : 'ies'}
            </p>
          </div>

          {/* Company Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company) => (
              <div
                key={company._id}
                className={`group relative overflow-hidden rounded-2xl border-2 transition-all duration-300 cursor-pointer transform hover:scale-105 ${
                  selectedCompanyId === company._id
                    ? 'border-blue-500 bg-blue-500/10 shadow-xl shadow-blue-500/20'
                    : 'border-gray-700 bg-gray-800/50 hover:border-gray-600 hover:bg-gray-800/70'
                }`}
                onClick={() => setSelectedCompanyId(company._id)}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `
                      radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.3) 1px, transparent 1px),
                      radial-gradient(circle at 75% 75%, rgba(147, 51, 234, 0.3) 1px, transparent 1px)
                    `,
                    backgroundSize: '30px 30px, 20px 20px'
                  }}></div>
                </div>

                <div className="relative p-6">
                  {/* Company Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                        {company.name}
                      </h3>
                      <p className="text-gray-400 text-sm mb-3">{company.industry}</p>
                    </div>
                    {selectedCompanyId === company._id && (
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Company Details */}
                  <div className="space-y-3 mb-6">
                    {company.location && (
                      <div className="flex items-center text-gray-300">
                        <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="text-sm">{company.location}</span>
                      </div>
                    )}
                    
                    {company.website && (
                      <div className="flex items-center text-gray-300">
                        <Globe className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="text-sm">{company.website}</span>
                      </div>
                    )}

                    <div className="flex items-center text-gray-300">
                      <Users className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="text-sm">{company.employeeCount || 'N/A'} employees</span>
                    </div>
                  </div>

                  {/* Company Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center p-3 bg-gray-700/50 rounded-lg">
                      <div className="text-lg font-bold text-blue-400">12</div>
                      <div className="text-xs text-gray-400">Departments</div>
                    </div>
                    <div className="text-center p-3 bg-gray-700/50 rounded-lg">
                      <div className="text-lg font-bold text-green-400">94%</div>
                      <div className="text-xs text-gray-400">Active</div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCompanySelect(company);
                    }}
                    disabled={isSubmitting}
                    className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center ${
                      selectedCompanyId === company._id
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isSubmitting ? (
                      <LoadingSpinner size="sm" className="mr-2" />
                    ) : (
                      <ArrowRight className="h-4 w-4 mr-2" />
                    )}
                    {isSubmitting ? 'Selecting...' : 'Select Company'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gray-800/50 rounded-xl border border-gray-700">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">+12.5%</div>
              <div className="text-sm text-gray-400">Growth Rate</div>
            </div>
            
            <div className="text-center p-6 bg-gray-800/50 rounded-xl border border-gray-700">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Calendar className="h-6 w-6 text-green-400" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">24/7</div>
              <div className="text-sm text-gray-400">Support</div>
            </div>
            
            <div className="text-center p-6 bg-gray-800/50 rounded-xl border border-gray-700">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Zap className="h-6 w-6 text-purple-400" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">99.9%</div>
              <div className="text-sm text-gray-400">Uptime</div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 text-center">
            <p className="text-gray-400 text-sm">
              Need help? Contact support at{' '}
              <a href="mailto:support@vaura.com" className="text-blue-400 hover:text-blue-300">
                support@vaura.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanySelection;