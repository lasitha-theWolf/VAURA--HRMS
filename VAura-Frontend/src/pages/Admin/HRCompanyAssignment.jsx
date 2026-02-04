import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Users, 
  Building, 
  Building2,
  CheckCircle, 
  XCircle, 
  ArrowLeft,
  ArrowRight,
  User,
  MapPin,
  Briefcase,
  Calendar,
  Phone,
  Mail,
  Search,
  Filter,
  Eye,
  Plus,
  Minus,
  AlertTriangle,
  CheckSquare,
  Square,
  Zap,
  Star,
  Clock,
  Activity,
  Image
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import config from '../../config/config';
import LoadingSpinner from '../../components/LoadingSpinner';
import LogoUpload from '../../components/LogoUpload';

const HRCompanyAssignment = () => {
  const { registrationId } = useParams();
  const navigate = useNavigate();
  
  const [registration, setRegistration] = useState(null);
  const [availableCompanies, setAvailableCompanies] = useState([]);
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentStep, setCurrentStep] = useState(1); // 1: Review, 2: Select Companies, 3: Confirm
  const [notes, setNotes] = useState('');

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  useEffect(() => {
    fetchRegistrationDetails();
    fetchAvailableCompanies();
  }, [registrationId]);



  const fetchRegistrationDetails = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem('token');
      const response = await fetch(
        `${config.API_BASE_URL}/admin/hr-management/registration/${registrationId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      if (response.ok) {
        setRegistration(data.data.registration);
      } else {
        console.error('Error fetching registration:', data.message);
        navigate('/admin/pending-registrations');
      }
    } catch (error) {
      console.error('Error fetching registration:', error);
      navigate('/admin/pending-registrations');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableCompanies = async () => {
    try {
      setCompaniesLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${config.API_BASE_URL}/admin/companies/approved`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      if (response.ok) {
        setAvailableCompanies(data.data);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setCompaniesLoading(false);
    }
  };

  const handleCompanyToggle = (company) => {
    setSelectedCompanies(prev => {
      const isSelected = prev.find(c => c._id === company._id);
      if (isSelected) {
        return prev.filter(c => c._id !== company._id);
      } else {
        return [...prev, company];
      }
    });
  };

  const handleSaveAssignment = async () => {
    if (selectedCompanies.length === 0) {
      toast.error('Please select at least one company to assign');
      return;
    }

    try {
      setProcessing(true);
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${config.API_BASE_URL}/admin/hr-management/registration/${registrationId}/assign-companies`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            assignedCompanyIds: selectedCompanies.map(c => c._id),
            notes: notes
          })
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success('Company assignment saved successfully! You can now approve the registration.');
        navigate('/admin/pending-registrations');
      } else {
        toast.error(data.message || 'Error saving company assignment');
      }
    } catch (error) {
      console.error('Error saving assignment:', error);
      toast.error('Error saving company assignment');
    } finally {
      setProcessing(false);
    }
  };

  const filteredCompanies = availableCompanies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.industry.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const StepIndicator = () => (
    <div className="mb-8">
      {/* Mobile: Horizontal progress bar */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between mb-4">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep >= step 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 dark:bg-gray-600 text-gray-500'
              }`}>
                {currentStep > step ? (
                  <CheckCircle className="h-4 w-4" />
                ) : step === 1 ? (
                  <Eye className="h-4 w-4" />
                ) : step === 2 ? (
                  <Building className="h-4 w-4" />
                ) : (
                  <CheckCircle className="h-4 w-4" />
                )}
              </div>
              <span className={`text-xs font-medium mt-1 ${
                currentStep >= step 
                  ? 'text-blue-600 dark:text-blue-400' 
                  : 'text-gray-500 dark:text-gray-400'
              }`}>
                {step === 1 ? 'Review' : step === 2 ? 'Select' : 'Save'}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center">
          <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-600 rounded-full">
            <div 
              className="h-1 bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Desktop: Horizontal with arrows */}
      <div className="hidden sm:flex items-center justify-center space-x-4 lg:space-x-8">
        {[
          { step: 1, title: 'Review Registration', icon: Eye },
          { step: 2, title: 'Select Companies', icon: Building },
          { step: 3, title: 'Save Assignment', icon: CheckCircle }
        ].map(({ step, title, icon: Icon }, index) => (
          <div key={step} className="flex items-center">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
              currentStep >= step 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 dark:bg-gray-600 text-gray-500'
            }`}>
              {currentStep > step ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <Icon className="h-5 w-5" />
              )}
            </div>
            <span className={`ml-2 text-sm font-medium ${
              currentStep >= step 
                ? 'text-blue-600 dark:text-blue-400' 
                : 'text-gray-500 dark:text-gray-400'
            }`}>
              {title}
            </span>
            {index < 2 && (
              <ArrowRight className={`h-4 w-4 mx-4 ${
                currentStep > step 
                  ? 'text-blue-600 dark:text-blue-400' 
                  : 'text-gray-300 dark:text-gray-600'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const CompanyCard = ({ company, isSelected, onToggle }) => (
    <motion.div
      variants={itemVariants}
      className={`relative bg-white dark:bg-gray-800 rounded-xl shadow-sm border-2 transition-all duration-200 overflow-hidden group cursor-pointer ${
        isSelected 
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
      }`}
      onClick={() => onToggle(company)}
    >
      {/* Selection Indicator */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
        {isSelected ? (
          <CheckSquare className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
        ) : (
          <Square className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-hover:text-gray-600" />
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-6">
        <div className="flex items-start space-x-3 sm:space-x-4">
          {company.logoUrl && company.logoUrl.trim() !== '' ? (
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-600 flex-shrink-0">
              <img 
                src={company.logoUrl} 
                alt={`${company.name} logo`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <div 
                className="w-full h-full flex items-center justify-center"
                style={{ backgroundColor: company.color || '#3B82F6' }}
              >
                <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
            </div>
          ) : (
            <div 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0"
              style={{ backgroundColor: company.color || '#3B82F6' }}
            >
              <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
              {company.name}
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-2 sm:mb-3 truncate">
              {company.industry}
            </p>
            
            <div className="space-y-1 sm:space-y-2">
              <div className="flex items-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="truncate">{company.address?.city}, {company.address?.state}</span>
              </div>
              <div className="flex items-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="truncate">
                  {company.employees ? 
                    `${company.employees} employees` : 
                    company.companySize ? 
                      `${company.companySize} employees` :
                      'Size not specified'
                  }
                </span>
              </div>
              <div className="flex flex-wrap gap-1 sm:gap-2">
                {company.sourceRegistration && (
                  <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                    <Zap className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1" />
                    <span className="hidden sm:inline">From Registration</span>
                    <span className="sm:hidden">Registration</span>
                  </span>
                )}
                {company.logoUrl && company.logoUrl.trim() !== '' && (
                  <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 text-xs font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400">
                    <Image className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1" />
                    <span className="hidden sm:inline">Has Logo</span>
                    <span className="sm:hidden">Logo</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Overlay */}
      {isSelected && (
        <div className="absolute inset-0 bg-blue-500 bg-opacity-10 pointer-events-none" />
      )}
    </motion.div>
  );

  if (loading || !registration) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="text-center py-12">
        <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Registration Not Found</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Registration ID: {registrationId}<br/>
          The requested registration could not be found. Please check the URL and try again.
        </p>
        <button
          onClick={() => navigate('/admin/pending-registrations')}
          className="btn-primary"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Registrations
        </button>
      </div>
    );
  }

  if (!registration.companies) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Invalid Registration Data</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          This registration does not have company information. This might be an older registration format.
        </p>
        <button
          onClick={() => navigate('/admin/pending-registrations')}
          className="btn-primary"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Registrations
        </button>
      </div>
    );
  }

  return (
    <motion.div 
      className="space-y-6 sm:space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 sm:space-x-3 mb-2">
            <button
              onClick={() => navigate('/admin/pending-registrations')}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex-shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-gray-100 truncate">
              HR Company Assignment
            </h1>
          </div>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 truncate">
            Assign approved companies to {registration?.firstName} {registration?.lastName}
          </p>
        </div>
        <div className="flex items-center space-x-3 flex-shrink-0 mt-4 lg:mt-0">
          <span className={`px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium rounded-full ${
            registration?.status === 'pending' 
              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
              : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
          }`}>
            <span className="hidden sm:inline">
              {registration?.status === 'pending' ? 'Pending Review' : 'Registration Approved'}
            </span>
            <span className="sm:hidden">
              {registration?.status === 'pending' ? 'Pending' : 'Approved'}
            </span>
          </span>
        </div>
      </motion.div>

      {/* Step Indicator */}
      <motion.div variants={itemVariants}>
        <StepIndicator />
      </motion.div>

      {/* Step 1: Review Registration */}
      {currentStep === 1 && (
        <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 p-4 sm:p-6 lg:p-8">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4 sm:mb-6 flex items-center">
            <Eye className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-blue-600 dark:text-blue-400" />
            Review Registration Details
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* HR Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                HR Information
              </h3>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                  <p className="text-gray-900 dark:text-gray-100 font-medium">
                    {registration?.firstName} {registration?.lastName}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                  <p className="text-gray-900 dark:text-gray-100">{registration?.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                  <p className="text-gray-900 dark:text-gray-100">{registration?.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Submitted</label>
                  <p className="text-gray-900 dark:text-gray-100">{registration?.createdAt ? formatDate(registration.createdAt) : 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Companies Requested */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                <Building className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                Companies Requested
                <span className="ml-2 px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                  {registration?.companies?.length || 0}
                </span>
              </h3>
              <div className="space-y-3">
                {registration?.companies?.map((company, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">{company.name}</h4>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300">
                        #{index + 1}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center">
                        <Briefcase className="h-3 w-3 mr-1 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{company.industry}</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="h-3 w-3 mr-1 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{company.employees} employees</span>
                      </div>
                      <div className="flex items-center col-span-2">
                        <MapPin className="h-3 w-3 mr-1 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{company.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-8">
            <button
              onClick={() => setCurrentStep(2)}
              className="btn-primary"
            >
              Continue to Company Selection
              <ArrowRight className="h-4 w-4 ml-2" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Step 2: Select Companies */}
      {currentStep === 2 && (
        <motion.div variants={itemVariants} className="space-y-6">
          {/* Selection Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                  <Building className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                  Select Companies to Assign
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Choose from {availableCompanies.length} approved companies
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {selectedCompanies.length}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Companies Selected
                </div>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 p-4 sm:p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search companies by name or industry..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Companies Grid */}
          {companiesLoading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <AnimatePresence>
                {filteredCompanies.map((company) => (
                  <CompanyCard
                    key={company._id}
                    company={company}
                    isSelected={selectedCompanies.find(c => c._id === company._id)}
                    onToggle={handleCompanyToggle}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-0">
            <button
              onClick={() => setCurrentStep(1)}
              className="btn-secondary w-full sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Back to Review</span>
              <span className="sm:hidden">Back</span>
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              disabled={selectedCompanies.length === 0}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
            >
              <span className="hidden sm:inline">Continue to Confirmation</span>
              <span className="sm:hidden">Continue</span>
              <ArrowRight className="h-4 w-4 ml-2" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Step 3: Save Assignment */}
      {currentStep === 3 && (
        <motion.div variants={itemVariants} className="space-y-6">
          {/* Assignment Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 p-4 sm:p-6 lg:p-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6 flex items-center">
              <CheckCircle className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
              Save Company Assignment
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* HR Summary */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">HR Registration Details</h3>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-gray-100">
                        {registration?.firstName} {registration?.lastName}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{registration?.email}</div>
                    </div>
                  </div>
                  <div className="text-sm text-blue-800 dark:text-blue-300">
                    ⭐ Companies will be pre-assigned for this registration
                  </div>
                </div>
              </div>

              {/* Companies Summary */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Assigned Companies ({selectedCompanies.length})
                  {selectedCompanies.filter(c => c.logoUrl && c.logoUrl.trim() !== '').length > 0 && (
                    <span className="ml-2 inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400">
                      <Image className="h-3 w-3 mr-1" />
                      {selectedCompanies.filter(c => c.logoUrl && c.logoUrl.trim() !== '').length} with logos
                    </span>
                  )}
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {selectedCompanies.map((company) => (
                    <div key={company._id} className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                      {company.logoUrl && company.logoUrl.trim() !== '' ? (
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                          <img 
                            src={company.logoUrl} 
                            alt={`${company.name} logo`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                          <div 
                            className="w-full h-full flex items-center justify-center"
                            style={{ backgroundColor: company.color || '#3B82F6' }}
                          >
                            <Building2 className="h-4 w-4 text-white" />
                          </div>
                        </div>
                      ) : (
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: company.color || '#3B82F6' }}
                        >
                          <Building2 className="h-4 w-4 text-white" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-gray-100">{company.name}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">{company.industry}</div>
                      </div>
                      <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Additional Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add any notes about this HR account creation..."
              />
            </div>

            {/* Info */}
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3" />
                <div>
                  <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                    Save Company Assignment
                  </h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    This will save the company assignment to this registration. When you later approve the registration, 
                    the HR account will be created with these pre-assigned companies.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-0">
            <button
              onClick={() => setCurrentStep(2)}
              className="btn-secondary w-full sm:w-auto"
              disabled={processing}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Back to Selection</span>
              <span className="sm:hidden">Back</span>
            </button>
            <button
              onClick={handleSaveAssignment}
              disabled={processing || selectedCompanies.length === 0}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
            >
              {processing ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2 hidden sm:inline">Saving Assignment...</span>
                  <span className="ml-2 sm:hidden">Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Save Company Assignment</span>
                  <span className="sm:hidden">Save Assignment</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default HRCompanyAssignment; 