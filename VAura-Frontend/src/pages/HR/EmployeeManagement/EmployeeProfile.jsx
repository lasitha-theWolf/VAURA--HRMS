import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import LoadingSpinner from '../../../components/LoadingSpinner';
import HRDataService from '../../../services/HR/HRDataService';
import EmployeeProfileDocuments from './EmployeeProfileDocuments';
import EmployeeHistory from './EmployeeHistory';
import toast from 'react-hot-toast';
import { pdf } from '@react-pdf/renderer';
import EmployeeProfilePDF from '../../../components/EmployeeProfilePDF';
import { 
  User, Mail, Phone, MapPin, Calendar, Building2, Briefcase,
  DollarSign, FileText, Upload, Save, ArrowLeft, Edit, Trash2,
  CheckCircle, AlertCircle, Clock, Users, UserCheck, UserX,
  Heart, Award, Globe, Home, CreditCard, File, Download,
  Eye, EyeOff, Plus, X, ChevronRight, ChevronDown, TrendingUp,
  LogOut, AlertTriangle, Shield
} from 'lucide-react';

const EmployeeProfile = () => {
  const { user, selectedCompany } = useAuth();
  const { isDark } = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');
  const [expandedSections, setExpandedSections] = useState({
    personal: true,
    contact: true,
    emergency: true,
    additional: true
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [terminationDate, setTerminationDate] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  const fetchEmployee = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await HRDataService.employees.getEmployeeById(id);
      
      // Validate response structure
      if (!response || !response.data) {
        throw new Error('Invalid response structure');
      }
      
      // Validate employee data
      const employeeData = response.data;
      if (!employeeData._id && !employeeData.employeeId) {
        throw new Error('Invalid employee data');
      }
      
      setEmployee(employeeData);
    } catch (error) {
      console.error('Error fetching employee:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load employee details';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatSalary = (salary) => {
    if (!salary || !salary.baseSalary) return 'N/A';
    return `${salary.baseSalary.toLocaleString()} ${salary.currency || 'USD'}`;
  };

  const handleStatusChange = async () => {
    if (!newStatus) return;
    
    setUpdatingStatus(true);
    try {
      const updateData = { status: newStatus };
      
      // If terminating or resigning, add termination date
      if ((newStatus === 'terminated' || newStatus === 'resigned') && terminationDate) {
        updateData.terminationDate = terminationDate;
      }
      
      const response = await HRDataService.employees.updateEmployee(id, updateData);
      
      if (response.success) {
        setEmployee(prev => ({
          ...prev,
          status: newStatus,
          terminationDate: (newStatus === 'terminated' || newStatus === 'resigned') ? terminationDate : prev.terminationDate
        }));
        setShowStatusModal(false);
        setNewStatus('');
        setTerminationDate('');
        toast.success('Employee status updated successfully');
      } else {
        throw new Error(response.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error(error.message || 'Failed to update employee status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const openStatusModal = (status) => {
    setNewStatus(status);
    setShowStatusModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      case 'terminated':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'resigned':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'on-leave':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'suspended':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <UserCheck className="h-4 w-4" />;
      case 'inactive':
        return <UserX className="h-4 w-4" />;
      case 'terminated':
        return <Trash2 className="h-4 w-4" />;
      case 'resigned':
        return <LogOut className="h-4 w-4" />;
      case 'on-leave':
        return <Clock className="h-4 w-4" />;
      case 'suspended':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <UserCheck className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Employee Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error || 'The employee you are looking for does not exist.'}
          </p>
          <button
            onClick={() => navigate('/hr/employees')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Employees
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 sm:p-6 lg:p-8 space-y-6 transition-colors duration-300 ${
      isDark ? 'text-white' : 'text-gray-900'
    }`}>
       {/* Header */}
       <div className={`rounded-xl shadow-lg p-4 sm:p-6 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
         {/* Mobile Header */}
         <div className="flex flex-col space-y-4 lg:hidden">
           {/* Back Button and Title */}
           <div className="flex items-center space-x-3">
             <button
               onClick={() => navigate('/hr/employees')}
               className={`p-2 rounded-lg transition-colors ${
                 isDark 
                   ? 'hover:bg-gray-700 text-gray-400' 
                   : 'hover:bg-gray-100 text-gray-600'
               }`}
             >
               <ArrowLeft className="h-5 w-5" />
             </button>
             <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
               Employee Profile
             </h1>
           </div>

           {/* Employee Info */}
           <div className="flex items-center space-x-4">
             <div className="relative">
               <div 
                 className="h-16 w-16 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg"
                 style={{ backgroundColor: employee.company?.color || '#3B82F6' }}
               >
                 {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
               </div>
               <div className="absolute -bottom-1 -right-1">
                 <div className={`h-5 w-5 rounded-full flex items-center justify-center ${getStatusColor(employee.status)}`}>
                   {getStatusIcon(employee.status)}
                 </div>
               </div>
             </div>
             <div className="flex-1 min-w-0">
               <h2 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                 {employee.firstName} {employee.lastName}
               </h2>
               <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'} truncate`}>
                 {employee.position}
               </p>
               <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} truncate`}>
                 {employee.employeeId} • {employee.department}
               </p>
             </div>
           </div>

           {/* Mobile Action Buttons */}
           <div className="grid grid-cols-2 gap-2">
             <button
               onClick={() => navigate(`/hr/employees/${employee._id}/edit`)}
               className="px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center space-x-1 text-sm"
             >
               <Edit className="h-4 w-4" />
               <span>Edit</span>
             </button>
             <button
               onClick={() => downloadEmployeeProfile(employee, selectedCompany)}
               className="px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 flex items-center justify-center space-x-1 text-sm"
             >
               <Download className="h-4 w-4" />
               <span>Download</span>
             </button>
             <button
               onClick={() => setShowStatusModal(true)}
               className="px-3 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 transition-all duration-200 flex items-center justify-center space-x-1 text-sm"
             >
               <UserCheck className="h-4 w-4" />
               <span>Status</span>
             </button>
             <button
               onClick={() => {/* Print functionality */}}
               className="px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center space-x-1 text-sm"
             >
               <Download className="h-4 w-4" />
               <span>Export</span>
             </button>
           </div>

           {/* Mobile Employee Details */}
           <div className="space-y-2">
             <div className="flex items-center space-x-2">
               <Building2 className="h-4 w-4 text-gray-500 flex-shrink-0" />
               <span className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'} truncate`}>
                 {employee.company?.name}
               </span>
             </div>
             <div className="flex items-center space-x-2">
               <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
               <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                 Joined {formatDate(employee.hireDate)}
               </span>
             </div>
             <div className="flex items-center space-x-2">
               <Mail className="h-4 w-4 text-gray-500 flex-shrink-0" />
               <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} truncate`}>
                 {employee.email}
               </span>
             </div>
             <div className="flex items-center space-x-2">
               <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
                 {getStatusIcon(employee.status)}
                 <span className="ml-1 capitalize">{employee.status?.replace('-', ' ')}</span>
               </span>
             </div>
           </div>
         </div>

         {/* Desktop Header */}
         <div className="hidden lg:block">
           <div className="space-y-4">
             {/* Top Row - Back Button and Employee Info */}
             <div className="flex items-center space-x-4">
               <button
                 onClick={() => navigate('/hr/employees')}
                 className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                   isDark 
                     ? 'hover:bg-gray-700 text-gray-400' 
                     : 'hover:bg-gray-100 text-gray-600'
                 }`}
               >
                 <ArrowLeft className="h-5 w-5" />
               </button>
               <div className="flex items-center space-x-6 flex-1">
                 <div className="relative flex-shrink-0">
                   <div 
                     className="h-20 w-20 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg"
                     style={{ backgroundColor: employee.company?.color || '#3B82F6' }}
                   >
                     {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                   </div>
                   <div className="absolute -bottom-1 -right-1">
                     <div className={`h-6 w-6 rounded-full flex items-center justify-center ${getStatusColor(employee.status)}`}>
                       {getStatusIcon(employee.status)}
                     </div>
                   </div>
                 </div>
                 <div className="flex-1">
                   <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                     {employee.firstName} {employee.lastName}
                   </h1>
                   <p className={`text-xl font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'} mt-1`}>
                     {employee.position}
                   </p>
                   <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                     {employee.employeeId} • {employee.department}
                   </p>
                 </div>
               </div>
             </div>

             {/* Middle Row - Employee Details */}
             <div className="flex flex-wrap items-center gap-x-4 gap-y-2 ml-16">
               <div className="flex items-center space-x-2">
                 <Building2 className="h-4 w-4 text-gray-500 flex-shrink-0" />
                 <span className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                   {employee.company?.name}
                 </span>
               </div>
               <div className="flex items-center space-x-2">
                 <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                 <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                   Joined {formatDate(employee.hireDate)}
                 </span>
               </div>
               <div className="flex items-center space-x-2">
                 <Mail className="h-4 w-4 text-gray-500 flex-shrink-0" />
                 <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                   {employee.email}
                 </span>
               </div>
               <div className="flex items-center space-x-2">
                 <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)} flex-shrink-0`}>
                   {getStatusIcon(employee.status)}
                   <span className="ml-1 capitalize">{employee.status?.replace('-', ' ')}</span>
                 </span>
               </div>
             </div>

             {/* Bottom Row - Action Buttons */}
             <div className="flex items-center space-x-3 ml-16">
               <button
                 onClick={() => navigate(`/hr/employees/${employee._id}/edit`)}
                 className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center space-x-2 shadow-lg"
               >
                 <Edit className="h-4 w-4" />
                 <span>Edit Employee</span>
               </button>
               <button
                 onClick={() => downloadEmployeeProfile(employee, selectedCompany)}
                 className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 flex items-center space-x-2 shadow-lg"
               >
                 <Download className="h-4 w-4" />
                 <span>Download Profile</span>
               </button>
               <button
                 onClick={() => setShowStatusModal(true)}
                 className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 transition-all duration-200 flex items-center space-x-2 shadow-lg"
               >
                 <UserCheck className="h-4 w-4" />
                 <span>Change Status</span>
               </button>
               <button
                 onClick={() => {/* Print functionality */}}
                 className="px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
               >
                 <Download className="h-4 w-4" />
                 <span>Export</span>
               </button>
             </div>
           </div>
         </div>
       </div>

       {/* Tab Navigation */}
       <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
         {/* Mobile Tab Navigation */}
         <div className="flex space-x-1 p-1 lg:hidden overflow-x-auto">
           {[
             { id: 'overview', label: 'Overview', icon: User },
             { id: 'employment', label: 'Employment', icon: Briefcase },
             { id: 'salary', label: 'Salary', icon: DollarSign },
             { id: 'history', label: 'History', icon: TrendingUp },
             { id: 'documents', label: 'Documents', icon: File },
             { id: 'additional', label: 'Additional', icon: FileText }
           ].map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id)}
               className={`flex-shrink-0 flex items-center justify-center space-x-1 px-3 py-2 rounded-lg transition-all duration-200 text-sm ${
                 activeTab === tab.id
                   ? 'bg-blue-600 text-white shadow-lg'
                   : isDark
                     ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                     : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
               }`}
             >
               <tab.icon className="h-4 w-4" />
               <span className="font-medium whitespace-nowrap">{tab.label}</span>
             </button>
           ))}
         </div>

         {/* Desktop Tab Navigation */}
         <div className="hidden lg:flex space-x-1 p-1">
           {[
             { id: 'overview', label: 'Overview', icon: User },
             { id: 'employment', label: 'Employment', icon: Briefcase },
             { id: 'salary', label: 'Salary', icon: DollarSign },
             { id: 'history', label: 'History', icon: TrendingUp },
             { id: 'documents', label: 'Documents', icon: File },
             { id: 'additional', label: 'Additional', icon: FileText }
           ].map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id)}
               className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition-all duration-200 ${
                 activeTab === tab.id
                   ? 'bg-blue-600 text-white shadow-lg'
                   : isDark
                     ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                     : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
               }`}
             >
               <tab.icon className="h-4 w-4" />
               <span className="font-medium">{tab.label}</span>
             </button>
           ))}
         </div>
       </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* Personal Information */}
      <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
         <div 
           className="flex items-center justify-between p-4 sm:p-6 cursor-pointer"
           onClick={() => toggleSection('personal')}
         >
          <div className="flex items-center space-x-3">
            <User className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-semibold">Personal Information</h2>
          </div>
          {expandedSections.personal ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </div>
         {expandedSections.personal && (
           <div className="px-4 sm:px-6 pb-6 border-t border-gray-200 dark:border-gray-700">
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pt-4 sm:pt-6">
              {employee.initials && (
                <div>
                  <label className="block text-sm font-medium mb-2">Initials</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.initials}
                  </p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-2">First Name</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.firstName || 'N/A'}
                </p>
              </div>
              {employee.middleName && (
                <div>
                  <label className="block text-sm font-medium mb-2">Middle Name</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.middleName}
                  </p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-2">Last Name</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.lastName || 'N/A'}
                </p>
              </div>
              {employee.preferredName && (
                <div>
                  <label className="block text-sm font-medium mb-2">Preferred Name</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.preferredName}
                  </p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-2">Personal Email</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.email || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.phone || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Date of Birth</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {formatDate(employee.dateOfBirth)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Gender</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.gender || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Marital Status</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.maritalStatus || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Nationality</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.nationality || 'N/A'}
                </p>
              </div>
              {employee.religion && (
                <div>
                  <label className="block text-sm font-medium mb-2">Religion</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.religion}
                  </p>
                </div>
              )}
              {employee.race && (
                <div>
                  <label className="block text-sm font-medium mb-2">Race</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.race}
                  </p>
                </div>
              )}
              {employee.nic && (
                <div>
                  <label className="block text-sm font-medium mb-2">NIC</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.nic}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>


      {/* Contact Information */}
      <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
         <div 
           className="flex items-center justify-between p-4 sm:p-6 cursor-pointer"
           onClick={() => toggleSection('contact')}
         >
          <div className="flex items-center space-x-3">
            <Phone className="h-5 w-5 text-purple-600" />
            <h2 className="text-xl font-semibold">Contact Information</h2>
          </div>
          {expandedSections.contact ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </div>
         {expandedSections.contact && (
           <div className="px-4 sm:px-6 pb-6 border-t border-gray-200 dark:border-gray-700">
             <div className="pt-4 sm:pt-6">
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                 <div>
                   <label className="block text-sm font-medium mb-2">Street</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.address?.street || 'N/A'}
                   </p>
                 </div>
                 <div>
                   <label className="block text-sm font-medium mb-2">City</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.address?.city || 'N/A'}
                   </p>
                 </div>
                 <div>
                   <label className="block text-sm font-medium mb-2">State</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.address?.state || 'N/A'}
                   </p>
                 </div>
                 <div>
                   <label className="block text-sm font-medium mb-2">Zip Code</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.address?.zipCode || 'N/A'}
                   </p>
                 </div>
                 <div>
                   <label className="block text-sm font-medium mb-2">Country</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.address?.country || 'N/A'}
                   </p>
                 </div>
               </div>
             </div>
           </div>
         )}
      </div>

      {/* Emergency Contact */}
      <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
         <div 
           className="flex items-center justify-between p-4 sm:p-6 cursor-pointer"
           onClick={() => toggleSection('emergency')}
         >
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <h2 className="text-xl font-semibold">Emergency Contact</h2>
          </div>
          {expandedSections.emergency ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </div>
         {expandedSections.emergency && (
           <div className="px-4 sm:px-6 pb-6 border-t border-gray-200 dark:border-gray-700">
             <div className="pt-4 sm:pt-6">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                 <div>
                   <label className="block text-sm font-medium mb-2">Name</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.emergencyContact?.name || 'N/A'}
                   </p>
                 </div>
                 <div>
                   <label className="block text-sm font-medium mb-2">Relationship</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.emergencyContact?.relationship || 'N/A'}
                   </p>
                 </div>
                 <div>
                   <label className="block text-sm font-medium mb-2">Phone</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.emergencyContact?.phone || 'N/A'}
                   </p>
                 </div>
                 <div>
                   <label className="block text-sm font-medium mb-2">Email</label>
                   <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                     {employee.emergencyContact?.email || 'N/A'}
                   </p>
                 </div>
                 {employee.emergencyContact?.address && (
                   <div className="sm:col-span-2">
                     <label className="block text-sm font-medium mb-2">Address</label>
                     <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                       {employee.emergencyContact.address}
                     </p>
                   </div>
                 )}
               </div>
             </div>
           </div>
         )}
      </div>

      {/* Additional Information */}
      <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
         <div 
           className="flex items-center justify-between p-4 sm:p-6 cursor-pointer"
           onClick={() => toggleSection('additional')}
         >
          <div className="flex items-center space-x-3">
            <FileText className="h-5 w-5 text-indigo-600" />
            <h2 className="text-xl font-semibold">Additional Information</h2>
          </div>
          {expandedSections.additional ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </div>
         {expandedSections.additional && (
           <div className="px-4 sm:px-6 pb-6 border-t border-gray-200 dark:border-gray-700">
             <div className="space-y-4 sm:space-y-6 pt-4 sm:pt-6">
              {/* Skills */}
              {employee.skills && employee.skills.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {employee.skills.map((skill, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm dark:bg-blue-900/30 dark:text-blue-400">
                        {typeof skill === 'object' ? `${skill.name} (${skill.level})` : skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Languages */}
              {employee.languages && employee.languages.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-3">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {employee.languages.map((language, index) => (
                      <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm dark:bg-green-900/30 dark:text-green-400">
                        {typeof language === 'object' ? `${language.name} (${language.proficiency})` : language}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Certifications */}
              {employee.certifications && employee.certifications.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-3">Certifications</h3>
                  <div className="space-y-2">
                    {employee.certifications.map((cert, index) => (
                      <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="font-medium">{cert.name || cert}</div>
                        {typeof cert === 'object' && cert.issuer && (
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Issued by: {cert.issuer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Work Experience */}
              {employee.workExperience && employee.workExperience.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-3">Work Experience</h3>
                  <div className="space-y-3">
                    {employee.workExperience.map((exp, index) => (
                      <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="font-medium">{exp.position || exp}</div>
                        {typeof exp === 'object' && exp.company && (
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {exp.company} • {exp.startDate} - {exp.endDate || 'Present'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {employee.education && employee.education.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-3">Education</h3>
                  <div className="space-y-3">
                    {employee.education.map((edu, index) => (
                      <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="font-medium">{edu.degree || edu}</div>
                        {typeof edu === 'object' && edu.institution && (
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {edu.institution} • {edu.startDate} - {edu.endDate || 'Present'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {employee.notes && (
                <div>
                  <h3 className="text-lg font-medium mb-3">Notes</h3>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
        </>
      )}

       {/* Employment Tab */}
       {activeTab === 'employment' && (
         <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
           <div className="p-4 sm:p-6">
             <h2 className="text-xl font-semibold mb-4 sm:mb-6 flex items-center space-x-2">
               <Briefcase className="h-5 w-5 text-green-600" />
               <span>Employment Details</span>
             </h2>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Employee ID</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.employeeId || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Position</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.position || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Department</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.department || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Job Category</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.jobCategory || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Employment Type</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.employmentType || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Hire Date</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {formatDate(employee.hireDate)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Manager Level</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.managerLevel || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Reports To</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.reportsTo || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Shift</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.shift ? employee.shift.charAt(0).toUpperCase() + employee.shift.slice(1).replace(/([A-Z])/g, ' $1') : 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Contract Type</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.contractType || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Work Location</label>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {employee.workLocation || 'N/A'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Employment Status</label>
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
                    {getStatusIcon(employee.status)}
                    <span className="ml-1 capitalize">{employee.status?.replace('-', ' ')}</span>
                  </span>
                  <button
                    onClick={() => setShowStatusModal(true)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Change Status
                  </button>
                </div>
              </div>
              {employee.terminationDate && (
                <div>
                  <label className="block text-sm font-medium mb-2">Termination Date</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {formatDate(employee.terminationDate)}
                  </p>
                </div>
              )}
            </div>

            {/* Tax and Social Security Information */}
            <div className="mt-8">
              <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                <Shield className="h-5 w-5 text-blue-600" />
                <span>Tax and Social Security Information</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">TIN (Tax Identification Number)</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.tin || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">ETF (Employees' Trust Fund)</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.etf || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">EPF (Employees' Provident Fund)</label>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.epf || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Salary Information Tab */}
      {activeTab === 'salary' && (
        <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="p-4 sm:p-6">
            <h2 className="text-xl font-semibold mb-4 sm:mb-6 flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-yellow-600" />
              <span>Salary Information</span>
            </h2>
            
            <div className="space-y-6">
              {/* Current Salary Overview */}
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span>Current Salary Overview</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Base Salary</label>
                    <p className={`text-lg font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {(() => {
                        const baseSalary = employee.currentSalary?.baseSalary || employee.salary?.baseSalary || 0;
                        const currency = employee.currentSalary?.currency || employee.salary?.currency || 'USD';
                        return baseSalary > 0 ? `${baseSalary.toLocaleString()} ${currency}` : 'N/A';
                      })()}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Pay Frequency</label>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {(() => {
                        const payFrequency = employee.salary?.payFrequency || 'monthly';
                        return payFrequency.charAt(0).toUpperCase() + payFrequency.slice(1);
                      })()}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Currency</label>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {employee.currentSalary?.currency || employee.salary?.currency || 'USD'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Annual Total</label>
                    <p className={`text-lg font-semibold text-green-600`}>
                      {(() => {
                        const baseSalary = employee.currentSalary?.baseSalary || employee.salary?.baseSalary || 0;
                        const currency = employee.currentSalary?.currency || employee.salary?.currency || 'USD';
                        const payFrequency = employee.salary?.payFrequency || 'monthly';
                        
                        if (baseSalary > 0) {
                          let annualTotal = 0;
                          switch(payFrequency) {
                            case 'weekly':
                              annualTotal = baseSalary * 52;
                              break;
                            case 'bi-weekly':
                              annualTotal = baseSalary * 26;
                              break;
                            case 'monthly':
                              annualTotal = baseSalary * 12;
                              break;
                            case 'annual':
                              annualTotal = baseSalary;
                              break;
                            default:
                              annualTotal = baseSalary * 12;
                          }
                          return `${annualTotal.toLocaleString()} ${currency}`;
                        }
                        return 'N/A';
                      })()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Salary Breakdown */}
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <span>Salary Breakdown</span>
                </h3>
                <div className="space-y-4">
                  {/* Base Salary */}
                  <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-600 rounded-lg">
                    <div>
                      <span className="font-medium">Base Salary</span>
                      <p className="text-sm text-gray-500">Monthly base compensation</p>
                    </div>
                    <span className="font-semibold text-lg">
                      {(() => {
                        const baseSalary = employee.currentSalary?.baseSalary || employee.salary?.baseSalary || 0;
                        const currency = employee.currentSalary?.currency || employee.salary?.currency || 'USD';
                        return baseSalary > 0 ? `${baseSalary.toLocaleString()} ${currency}` : 'N/A';
                      })()}
                    </span>
                  </div>

                  {/* Allowances */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-700 dark:text-gray-300">Allowances</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {employee.benefits?.mealAllowance && (
                        <div className="flex items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Meal Allowance</span>
                        </div>
                      )}
                      {employee.benefits?.transportationAllowance && (
                        <div className="flex items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Transportation</span>
                        </div>
                      )}
                      {employee.benefits?.phoneAllowance && (
                        <div className="flex items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Phone Allowance</span>
                        </div>
                      )}
                      {employee.benefits?.internetAllowance && (
                        <div className="flex items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Internet Allowance</span>
                        </div>
                      )}
                      {employee.benefits?.homeOfficeAllowance && (
                        <div className="flex items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Home Office</span>
                        </div>
                      )}
                      {employee.benefits?.housingAllowance && (
                        <div className="flex items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Housing Allowance</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bonuses */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-700 dark:text-gray-300">Bonuses & Incentives</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {employee.benefits?.performanceBonus && (
                        <div className="flex items-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Performance Bonus</span>
                        </div>
                      )}
                      {employee.benefits?.profitSharing && (
                        <div className="flex items-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Profit Sharing</span>
                        </div>
                      )}
                      {employee.benefits?.stockOptions && (
                        <div className="flex items-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span className="text-sm">Stock Options</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Total Compensation */}
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg border-2 border-green-200 dark:border-green-700">
                    <div>
                      <span className="font-bold text-lg">Base Salary</span>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Monthly base compensation</p>
                    </div>
                    <span className="font-bold text-xl text-green-600">
                      {(() => {
                        const baseSalary = employee.currentSalary?.baseSalary || employee.salary?.baseSalary || 0;
                        const currency = employee.currentSalary?.currency || employee.salary?.currency || 'USD';
                        return baseSalary > 0 ? `${baseSalary.toLocaleString()} ${currency}` : 'N/A';
                      })()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Salary History & Growth */}
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <span>Salary History & Growth</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Starting Salary</label>
                    <p className={`text-lg font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {employee.startingSalary?.baseSalary ? 
                        `${employee.startingSalary.baseSalary.toLocaleString()} ${employee.startingSalary.currency || 'USD'}` : 
                        'N/A'
                      }
                    </p>
                    <p className="text-xs text-gray-500">Hire Date: {formatDate(employee.hireDate)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Current Salary</label>
                    <p className={`text-lg font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {employee.currentSalary?.baseSalary ? 
                        `${employee.currentSalary.baseSalary.toLocaleString()} ${employee.currentSalary.currency || 'USD'}` : 
                        'N/A'
                      }
                    </p>
                    <p className="text-xs text-gray-500">As of: {formatDate(new Date())}</p>
                  </div>
                </div>
                
                {/* Salary Growth Calculation */}
                {employee.startingSalary?.baseSalary && employee.currentSalary?.baseSalary && (
                  <div className="mt-4 space-y-3">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-blue-800 dark:text-blue-300">Total Salary Growth</span>
                        <span className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                          {((employee.currentSalary.baseSalary - employee.startingSalary.baseSalary) / employee.startingSalary.baseSalary * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                        +{employee.currentSalary.baseSalary - employee.startingSalary.baseSalary} {employee.currentSalary.currency || 'USD'}
                      </div>
                    </div>
                    
                    {/* Years of Service Calculation */}
                    {employee.hireDate && (
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-green-800 dark:text-green-300">Years of Service</span>
                          <span className="text-sm font-semibold text-green-800 dark:text-green-300">
                            {(() => {
                              const hireDate = new Date(employee.hireDate);
                              const currentDate = new Date();
                              const years = (currentDate - hireDate) / (1000 * 60 * 60 * 24 * 365.25);
                              return years.toFixed(1);
                            })()} years
                          </span>
                        </div>
                        <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                          Average annual growth: {(() => {
                            const hireDate = new Date(employee.hireDate);
                            const currentDate = new Date();
                            const years = (currentDate - hireDate) / (1000 * 60 * 60 * 24 * 365.25);
                            const totalGrowth = ((employee.currentSalary.baseSalary - employee.startingSalary.baseSalary) / employee.startingSalary.baseSalary * 100);
                            return years > 0 ? (totalGrowth / years).toFixed(1) : '0';
                          })()}% per year
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Benefits Status */}
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                  <Heart className="h-4 w-4 text-red-600" />
                  <span>Benefits Status</span>
                </h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {employee.benefits?.healthInsurance && (
                      <div className="flex items-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium">Health Insurance</span>
                        </div>
                      </div>
                    )}
                    {employee.benefits?.dentalInsurance && (
                      <div className="flex items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium">Dental Insurance</span>
                        </div>
                      </div>
                    )}
                    {employee.benefits?.visionInsurance && (
                      <div className="flex items-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium">Vision Insurance</span>
                        </div>
                      </div>
                    )}
                    {employee.benefits?.lifeInsurance && (
                      <div className="flex items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium">Life Insurance</span>
                        </div>
                      </div>
                    )}
                    {employee.benefits?.retirementPlan && (
                      <div className="flex items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium">Retirement Plan</span>
                        </div>
                      </div>
                    )}
                    {employee.benefits?.paidTimeOff && (
                      <div className="flex items-center p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium">Paid Time Off</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Benefits Summary */}
                  <div className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-700 dark:to-blue-900/20 rounded-lg border border-gray-200 dark:border-gray-600">
                    <div className="text-center">
                      <span className="font-bold text-lg text-gray-700 dark:text-gray-300">Benefits Summary</span>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {(() => {
                          let activeBenefits = 0;
                          if (employee.benefits?.healthInsurance) activeBenefits++;
                          if (employee.benefits?.dentalInsurance) activeBenefits++;
                          if (employee.benefits?.visionInsurance) activeBenefits++;
                          if (employee.benefits?.lifeInsurance) activeBenefits++;
                          if (employee.benefits?.retirementPlan) activeBenefits++;
                          if (employee.benefits?.paidTimeOff) activeBenefits++;
                          return `${activeBenefits} active benefits`;
                        })()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Salary Summary */}
              <div className={`p-4 rounded-lg border-2 ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-700 border-gray-600' : 'bg-gradient-to-r from-blue-50 to-green-50 border-blue-200'}`}>
                <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <span>Salary Summary</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-white dark:bg-gray-600 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {(() => {
                        const baseSalary = employee.currentSalary?.baseSalary || employee.salary?.baseSalary || 0;
                        const currency = employee.currentSalary?.currency || employee.salary?.currency || 'USD';
                        return baseSalary > 0 ? `${baseSalary.toLocaleString()} ${currency}` : 'N/A';
                      })()}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Monthly Base</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-gray-600 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {(() => {
                        const baseSalary = employee.currentSalary?.baseSalary || employee.salary?.baseSalary || 0;
                        const currency = employee.currentSalary?.currency || employee.salary?.currency || 'USD';
                        return baseSalary > 0 ? `${(baseSalary * 12).toLocaleString()} ${currency}` : 'N/A';
                      })()}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Annual Base</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-gray-600 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {(() => {
                        let activeBenefits = 0;
                        if (employee.benefits?.healthInsurance) activeBenefits++;
                        if (employee.benefits?.dentalInsurance) activeBenefits++;
                        if (employee.benefits?.visionInsurance) activeBenefits++;
                        if (employee.benefits?.lifeInsurance) activeBenefits++;
                        if (employee.benefits?.retirementPlan) activeBenefits++;
                        if (employee.benefits?.paidTimeOff) activeBenefits++;
                        return activeBenefits > 0 ? `${activeBenefits} Benefits` : 'No Benefits';
                      })()}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Active Benefits</div>
                  </div>
                </div>
              </div>

              {/* Bank Information */}
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                  <CreditCard className="h-4 w-4 text-blue-600" />
                  <span>Bank Information</span>
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Bank Name</label>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                        {employee.bankInfo?.bankName || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Branch Name</label>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                        {employee.bankInfo?.branchName || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Account Number</label>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                        {employee.bankInfo?.accountNumber || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Account Holder Name</label>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                        {employee.bankInfo?.accountHolderName || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Routing Number</label>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                        {employee.bankInfo?.routingNumber || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Account Type</label>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} capitalize`}>
                        {employee.bankInfo?.accountType || 'N/A'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Bank Document Attachment */}
                  {employee.bankInfo?.attachment && employee.bankInfo.attachment.fileUrl && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium mb-2">Bank Document</label>
                      <div className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-600 rounded-lg border border-gray-200 dark:border-gray-500">
                        <File className="h-5 w-5 text-blue-600" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {employee.bankInfo.attachment.fileName || 'Bank Document'}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {employee.bankInfo.attachment.fileSize ? 
                              `${(employee.bankInfo.attachment.fileSize / 1024).toFixed(1)} KB` : 
                              'Document'
                            }
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            // Handle document download/view
                            if (employee.bankInfo.attachment.fileUrl) {
                              window.open(employee.bankInfo.attachment.fileUrl, '_blank');
                            }
                          }}
                          className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {/* Bank Information Summary */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                    <div className="flex items-center space-x-2">
                      <CreditCard className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
                        Payment Information
                      </span>
                    </div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                      {employee.bankInfo?.bankName && employee.bankInfo?.accountNumber ? 
                        `Payments will be processed to ${employee.bankInfo.bankName} account ${employee.bankInfo.accountNumber}` :
                        'Bank information not provided'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Additional Salary Information */}
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-purple-600" />
                  <span>Additional Information</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Last Salary Review</label>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {employee.salary?.lastReviewDate ? 
                        formatDate(employee.salary.lastReviewDate) : 
                        'N/A'
                      }
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Next Review Date</label>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {employee.salary?.nextReviewDate ? 
                        formatDate(employee.salary.nextReviewDate) : 
                        'N/A'
                      }
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Payment Method</label>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {employee.salary?.paymentMethod || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Bank Account</label>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {employee.salary?.bankAccount ? 
                        `****${employee.salary.bankAccount.slice(-4)}` : 
                        'N/A'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Payroll Documents Section */}
              {employee.documents?.paySlips && employee.documents.paySlips.length > 0 && (
                <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                  <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                    <File className="h-4 w-4 text-orange-600" />
                    <span>Payroll Documents</span>
                  </h3>
                  <div className="space-y-2">
                    {employee.documents.paySlips.slice(0, 5).map((payslip, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-white dark:bg-gray-600 rounded border">
                        <div className="flex items-center space-x-2">
                          <File className="h-4 w-4 text-gray-500" />
                          <span className="text-sm font-medium">{payslip.fileName}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {payslip.month}/{payslip.year}
                        </span>
                      </div>
                    ))}
                    {employee.documents.paySlips.length > 5 && (
                      <p className="text-sm text-gray-500 text-center">
                        +{employee.documents.paySlips.length - 5} more documents
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Salary Notes */}
              {employee.salary?.notes && (
                <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                  <h3 className="text-lg font-medium mb-4 flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-gray-600" />
                    <span>Salary Notes</span>
                  </h3>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {employee.salary.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-6">Employee History</h2>
            <EmployeeHistory employee={employee} isDark={isDark} />
          </div>
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-6">Employee Documents</h2>
            <EmployeeProfileDocuments employee={employee} isDark={isDark} />
          </div>
        </div>
      )}

      {/* Additional Tab */}
      {activeTab === 'additional' && (
        <div className={`rounded-xl shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-6">Additional Information</h2>
            {/* Additional content will be moved here */}
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className={`text-lg font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Additional information will be displayed here
              </p>
            </div>
          </div>
        </div>
      )}

       {/* Status Change Modal */}
       {showStatusModal && (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
           <div className={`rounded-lg shadow-xl max-w-md w-full ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
             <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Change Employee Status
                </h3>
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    New Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Select Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on-leave">On Leave</option>
                    <option value="suspended">Suspended</option>
                    <option value="terminated">Terminated</option>
                    <option value="resigned">Resigned</option>
                  </select>
                </div>
                
                {(newStatus === 'terminated' || newStatus === 'resigned') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Termination Date
                    </label>
                    <input
                      type="date"
                      value={terminationDate}
                      onChange={(e) => setTerminationDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                )}
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => setShowStatusModal(false)}
                    className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleStatusChange}
                    disabled={!newStatus || updatingStatus}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {updatingStatus ? 'Updating...' : 'Update Status'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Download Employee Profile as PDF
const downloadEmployeeProfile = async (employee, selectedCompany) => {
  if (!employee) {
    toast.error('No employee data available');
    return;
  }

  try {
    // Validate and sanitize employee data before PDF generation
    const sanitizeString = (value) => {
      if (!value || typeof value !== 'string') return '';
      return value.trim();
    };

    const sanitizeArray = (value) => {
      if (!value) return [];
      if (!Array.isArray(value)) return [];
      return value.filter(item => item !== null && item !== undefined);
    };

    const sanitizeObject = (value) => {
      if (!value || typeof value !== 'object') return null;
      return value;
    };

    const validatedEmployee = {
      _id: sanitizeString(employee._id),
      employeeId: sanitizeString(employee.employeeId),
      firstName: sanitizeString(employee.firstName),
      lastName: sanitizeString(employee.lastName),
      email: sanitizeString(employee.email),
      phone: sanitizeString(employee.phone),
      position: sanitizeString(employee.position),
      jobTitle: sanitizeString(employee.jobTitle),
      department: sanitizeString(employee.department),
      employmentType: sanitizeString(employee.employmentType),
      status: sanitizeString(employee.status),
      hireDate: sanitizeString(employee.hireDate),
      dateOfBirth: sanitizeString(employee.dateOfBirth),
      gender: sanitizeString(employee.gender),
      maritalStatus: sanitizeString(employee.maritalStatus),
      nationality: sanitizeString(employee.nationality),
      address: sanitizeObject(employee.address),
      emergencyContact: sanitizeObject(employee.emergencyContact),
      skills: sanitizeArray(employee.skills),
      education: sanitizeString(employee.education),
      languages: sanitizeString(employee.languages),
      certifications: sanitizeArray(employee.certifications),
      company: sanitizeObject(employee.company),
      bankInfo: sanitizeObject(employee.bankInfo),
      salary: sanitizeObject(employee.salary),
      benefits: sanitizeObject(employee.benefits)
    };

    const validatedCompany = {
      _id: selectedCompany?._id || '',
      name: selectedCompany?.name || 'HR Management System',
      color: selectedCompany?.color || '#3B82F6'
    };

    const blob = await pdf(<EmployeeProfilePDF employee={validatedEmployee} company={validatedCompany} />).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `employee_profile_${employee.employeeId || employee._id}_${new Date().toISOString().split('T')[0]}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast.success('Employee profile downloaded successfully');
  } catch (error) {
    console.error('Employee profile download error:', error);
    toast.error('Failed to download employee profile. Please try again.');
  }
};

export default EmployeeProfile;
