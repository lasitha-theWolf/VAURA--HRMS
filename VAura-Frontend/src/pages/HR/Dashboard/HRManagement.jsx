import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import HRService from '../../../services/HR/HRService';
import LoadingSpinner from '../../../components/LoadingSpinner';
import { toast } from 'react-hot-toast';
import {
  Users,
  Plus,
  Search,
  Edit3,
  UserX,
  Mail,
  Phone,
  Building2,
  Calendar,
  Shield,
  Star,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
  UserPlus
} from 'lucide-react';

const HRManagement = () => {
  const { user, selectedCompany } = useAuth();
  const { isDark } = useTheme();
  const [hrPersonnel, setHrPersonnel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedHR, setSelectedHR] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if current user is Super Admin HR
  const isSuperAdminHR = user?.hrRole === 'super_admin_hr';

  useEffect(() => {
    if (isSuperAdminHR && selectedCompany) {
      fetchHRPersonnel();
    }
  }, [currentPage, searchTerm, selectedCompany]);

  const fetchHRPersonnel = async () => {
    try {
      setLoading(true);
      const response = await HRService.management.getHRPersonnelByCompany(
        selectedCompany._id,
        currentPage,
        10
      );
      
      setHrPersonnel(response.data.hrPersonnel);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      console.error('Error fetching HR personnel:', error);
      toast.error('Failed to load HR personnel');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHR = async (formData) => {
    try {
      setIsSubmitting(true);
      const response = await HRService.management.createHRUserByCompany(
        selectedCompany._id,
        formData
      );
      
      toast.success('HR user created successfully!');
      setShowCreateModal(false);
      fetchHRPersonnel();
      
      // Show temporary password for testing (remove in production)
      if (response.data.tempPassword) {
        toast.success(`Temporary password: ${response.data.tempPassword}`, {
          duration: 10000
        });
      }
    } catch (error) {
      console.error('Error creating HR user:', error);
      toast.error(error.message || 'Failed to create HR user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateHR = async (hrId, formData) => {
    try {
      setIsSubmitting(true);
      await HRService.management.updateHRUserByCompany(
        selectedCompany._id,
        hrId,
        formData
      );
      
      toast.success('HR user updated successfully!');
      setShowEditModal(false);
      setSelectedHR(null);
      fetchHRPersonnel();
    } catch (error) {
      console.error('Error updating HR user:', error);
      toast.error(error.message || 'Failed to update HR user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivateHR = async (hrId) => {
    if (!window.confirm('Are you sure you want to deactivate this HR user?')) return;

    try {
      await HRService.management.deactivateHRUserByCompany(
        selectedCompany._id,
        hrId
      );
      
      toast.success('HR user deactivated successfully!');
      fetchHRPersonnel();
    } catch (error) {
      console.error('Error deactivating HR user:', error);
      toast.error(error.message || 'Failed to deactivate HR user');
    }
  };

  // Don't show HR Management for regular HR users
  if (!isSuperAdminHR) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark 
          ? 'bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900' 
          : 'bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100'
      }`}>
        <div className={`rounded-xl p-8 max-w-md text-center ${
          isDark ? 'bg-gray-800' : 'bg-white shadow-lg'
        }`}>
          <Shield className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h3 className={`text-xl font-semibold mb-2 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>Access Restricted</h3>
          <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>
            Only Super Admin HR users can manage HR personnel.
          </p>
        </div>
      </div>
    );
  }

  if (!selectedCompany) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark 
          ? 'bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900' 
          : 'bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100'
      }`}>
        <div className={`rounded-xl p-8 max-w-md text-center ${
          isDark ? 'bg-gray-800' : 'bg-white shadow-lg'
        }`}>
          <Building2 className="h-16 w-16 text-blue-500 mx-auto mb-4" />
          <h3 className={`text-xl font-semibold mb-2 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>Company Selection Required</h3>
          <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>
            Please select a company to manage HR personnel.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark 
          ? 'bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900' 
          : 'bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100'
      }`}>
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-6 ${
      isDark 
        ? 'bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900' 
        : 'bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className={`rounded-xl p-6 mb-6 ${
          isDark ? 'bg-gray-800' : 'bg-white shadow-lg'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold flex items-center gap-3 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                <Users className="h-8 w-8 text-blue-500" />
                HR Management
              </h1>
              <p className={`mt-1 ${
                isDark ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Manage HR personnel for {selectedCompany.name}
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <UserPlus className="h-5 w-5" />
              Add HR User
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className={`rounded-xl p-4 mb-6 ${
          isDark ? 'bg-gray-800' : 'bg-white shadow-lg'
        }`}>
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`} />
            <input
              type="text"
              placeholder="Search HR personnel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
            />
          </div>
        </div>

        {/* HR Personnel List */}
        <div className={`rounded-xl overflow-hidden ${
          isDark ? 'bg-gray-800' : 'bg-white shadow-lg'
        }`}>
          <div className={`px-6 py-4 border-b ${
            isDark ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <h2 className={`text-lg font-semibold ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>HR Personnel</h2>
          </div>
          
          {hrPersonnel.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="h-16 w-16 text-gray-500 mx-auto mb-4" />
              <h3 className={`text-lg font-medium mb-2 ${
                isDark ? 'text-gray-300' : 'text-gray-600'
              }`}>No HR Personnel Found</h3>
              <p className={`mb-4 ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {searchTerm ? 'No HR personnel match your search criteria.' : 'No HR personnel have been added yet.'}
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto transition-colors"
              >
                <UserPlus className="h-5 w-5" />
                Add First HR User
              </button>
            </div>
          ) : (
            <div className={`divide-y ${
              isDark ? 'divide-gray-700' : 'divide-gray-200'
            }`}>
              {hrPersonnel.map((hr) => (
                <div key={hr._id} className={`p-6 transition-colors ${
                  isDark ? 'hover:bg-gray-750' : 'hover:bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-lg">
                          {hr.firstName.charAt(0)}{hr.lastName.charAt(0)}
                        </span>
                      </div>
                      
                      <div>
                        <h3 className={`text-lg font-semibold ${
                          isDark ? 'text-white' : 'text-gray-900'
                        }`}>
                          {hr.firstName} {hr.lastName}
                        </h3>
                        <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>{hr.position} • {hr.department}</p>
                        <div className={`flex items-center gap-4 mt-1 text-sm ${
                          isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          <span className="flex items-center gap-1">
                            <Mail className="h-4 w-4" />
                            {hr.email}
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="h-4 w-4" />
                            {hr.phone}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(hr.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {/* Status Badge */}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        hr.isActive 
                          ? 'bg-green-900 text-green-300' 
                          : 'bg-red-900 text-red-300'
                      }`}>
                        {hr.isActive ? 'Active' : 'Inactive'}
                      </span>
                      
                      {/* HR Role Badge */}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        hr.hrRole === 'super_admin_hr'
                          ? 'bg-yellow-900 text-yellow-300'
                          : 'bg-blue-900 text-blue-300'
                      }`}>
                        {hr.hrRole === 'super_admin_hr' ? 'Super Admin HR' : 'HR'}
                      </span>
                      
                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedHR(hr);
                            setShowEditModal(true);
                          }}
                          className={`p-2 rounded-lg transition-colors ${
                            isDark 
                              ? 'text-gray-400 hover:text-blue-400 hover:bg-gray-700' 
                              : 'text-gray-500 hover:text-blue-600 hover:bg-gray-100'
                          }`}
                          title="Edit HR"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        
                        {hr.isActive && hr.hrRole !== 'super_admin_hr' && (
                          <button
                            onClick={() => handleDeactivateHR(hr._id)}
                            className={`p-2 rounded-lg transition-colors ${
                              isDark 
                                ? 'text-gray-400 hover:text-red-400 hover:bg-gray-700' 
                                : 'text-gray-500 hover:text-red-600 hover:bg-gray-100'
                            }`}
                            title="Deactivate HR"
                          >
                            <UserX className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                isDark 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              Previous
            </button>
            
            <span className={`px-4 py-2 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                isDark 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Create HR Modal */}
      {showCreateModal && (
        <CreateHRModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateHR}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Edit HR Modal */}
      {showEditModal && selectedHR && (
        <EditHRModal
          hr={selectedHR}
          onClose={() => {
            setShowEditModal(false);
            setSelectedHR(null);
          }}
          onSubmit={(formData) => handleUpdateHR(selectedHR._id, formData)}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
};

// Create HR Modal Component
const CreateHRModal = ({ onClose, onSubmit, isSubmitting }) => {
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: 'Human Resources',
    position: 'HR Officer',
    permissions: {
      canViewAllEmployees: true,
      canManageEmployees: true,
      canViewReports: true,
      canManageAttendance: true,
      canManageLeave: true,
      canManagePayroll: false,
      canViewPayroll: false,
      canManagePerformance: false,
      canViewPerformance: false,
      canManageRecruitment: false,
      canViewRecruitment: false
    }
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Form validation
  const validateField = (name, value) => {
    const newErrors = { ...errors };
    
    switch (name) {
      case 'firstName':
      case 'lastName':
        if (!value.trim()) {
          newErrors[name] = 'This field is required';
        } else if (value.trim().length < 2) {
          newErrors[name] = 'Must be at least 2 characters';
        } else if (!/^[a-zA-Z\s]+$/.test(value.trim())) {
          newErrors[name] = 'Only letters and spaces allowed';
        } else {
          delete newErrors[name];
        }
        break;
        
      case 'email':
        if (!value.trim()) {
          newErrors[name] = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          newErrors[name] = 'Please enter a valid email address';
        } else {
          delete newErrors[name];
        }
        break;
        
      case 'phone':
        if (!value.trim()) {
          newErrors[name] = 'Phone number is required';
        } else {
          delete newErrors[name];
        }
        break;
        
      case 'department':
      case 'position':
        if (!value.trim()) {
          newErrors[name] = 'This field is required';
        } else if (value.trim().length < 2) {
          newErrors[name] = 'Must be at least 2 characters';
        } else {
          delete newErrors[name];
        }
        break;
        
      default:
        break;
    }
    
    setErrors(newErrors);
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, formData[name]);
  };

  const isFormValid = () => {
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'department', 'position'];
    return requiredFields.every(field => formData[field]?.trim()) && Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    const allTouched = {};
    Object.keys(formData).forEach(key => {
      if (typeof formData[key] === 'string') {
        allTouched[key] = true;
        validateField(key, formData[key]);
      }
    });
    setTouched(allTouched);
    
    if (isFormValid()) {
      onSubmit(formData);
    } else {
      toast.error('Please fix the errors before submitting');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className={`rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto ${
        isDark ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-xl font-bold ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>Add New HR User</h2>
          <button
            onClick={onClose}
            className={`transition-colors ${
              isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                onBlur={() => handleBlur('firstName')}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.firstName && touched.firstName
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
                placeholder="Enter first name"
              />
              {errors.firstName && touched.firstName && (
                <p className="text-red-400 text-xs mt-1">{errors.firstName}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                onBlur={() => handleBlur('lastName')}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.lastName && touched.lastName
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
                placeholder="Enter last name"
              />
              {errors.lastName && touched.lastName && (
                <p className="text-red-400 text-xs mt-1">{errors.lastName}</p>
              )}
            </div>
          </div>
          
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Email *
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                errors.email && touched.email
                  ? 'border-red-500 focus:ring-red-500'
                  : 'focus:ring-blue-500'
              } ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="Enter email address"
            />
            {errors.email && touched.email && (
              <p className="text-red-400 text-xs mt-1">{errors.email}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Phone *
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              onBlur={() => handleBlur('phone')}
              className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                errors.phone && touched.phone
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-600 focus:ring-blue-500'
              }`}
              placeholder="Enter phone number"
            />
            {errors.phone && touched.phone && (
              <p className="text-red-400 text-xs mt-1">{errors.phone}</p>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Department *
              </label>
              <select
                value={formData.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                onBlur={() => handleBlur('department')}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.department && touched.department
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
              >
                <option value="Human Resources">Human Resources</option>
                <option value="Administration">Administration</option>
                <option value="Operations">Operations</option>
                <option value="Finance">Finance</option>
                <option value="IT">IT</option>
                <option value="Legal">Legal</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Customer Service">Customer Service</option>
                <option value="Other">Other</option>
              </select>
              {errors.department && touched.department && (
                <p className="text-red-400 text-xs mt-1">{errors.department}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Position *
              </label>
              <select
                value={formData.position}
                onChange={(e) => handleInputChange('position', e.target.value)}
                onBlur={() => handleBlur('position')}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.position && touched.position
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
              >
                <option value="HR Officer">HR Officer</option>
                <option value="HR Manager">HR Manager</option>
                <option value="HR Director">HR Director</option>
                <option value="HR Specialist">HR Specialist</option>
                <option value="HR Coordinator">HR Coordinator</option>
                <option value="HR Assistant">HR Assistant</option>
                <option value="Recruiter">Recruiter</option>
                <option value="Payroll Specialist">Payroll Specialist</option>
                <option value="Benefits Administrator">Benefits Administrator</option>
                <option value="Training Coordinator">Training Coordinator</option>
                <option value="Other">Other</option>
              </select>
              {errors.position && touched.position && (
                <p className="text-red-400 text-xs mt-1">{errors.position}</p>
              )}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Permissions
            </label>
            <div className="bg-gray-700 rounded-lg p-4 space-y-4">
              {/* Employee Management Permissions */}
              <div>
                <h4 className="text-sm font-medium text-blue-400 mb-2">Employee Management</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canViewAllEmployees', 'canManageEmployees'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Payroll Management Permissions */}
              <div>
                <h4 className="text-sm font-medium text-yellow-400 mb-2">Payroll Management</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canManagePayroll', 'canViewPayroll'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Performance Management Permissions */}
              <div>
                <h4 className="text-sm font-medium text-purple-400 mb-2">Performance Management</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canManagePerformance', 'canViewPerformance'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Recruitment Management Permissions */}
              <div>
                <h4 className="text-sm font-medium text-orange-400 mb-2">Recruitment Management</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canManageRecruitment', 'canViewRecruitment'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* General Permissions */}
              <div>
                <h4 className="text-sm font-medium text-green-400 mb-2">General Access</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canViewReports', 'canManageAttendance', 'canManageLeave'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <p className={`text-xs mt-2 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              These permissions will be granted to the new HR user. Payroll, Performance, and Recruitment permissions can be assigned based on the HR user's role and responsibilities.
            </p>
          </div>
          
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isFormValid()}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create HR User
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Edit HR Modal Component
const EditHRModal = ({ hr, onClose, onSubmit, isSubmitting }) => {
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({
    firstName: hr.firstName,
    lastName: hr.lastName,
    phone: hr.phone,
    department: hr.department,
    position: hr.position,
    permissions: hr.permissions,
    isActive: hr.isActive
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Form validation (same as CreateHRModal)
  const validateField = (name, value) => {
    const newErrors = { ...errors };
    
    switch (name) {
      case 'firstName':
      case 'lastName':
        if (!value.trim()) {
          newErrors[name] = 'This field is required';
        } else if (value.trim().length < 2) {
          newErrors[name] = 'Must be at least 2 characters';
        } else if (!/^[a-zA-Z\s]+$/.test(value.trim())) {
          newErrors[name] = 'Only letters and spaces allowed';
        } else {
          delete newErrors[name];
        }
        break;
        
      case 'phone':
        if (!value.trim()) {
          newErrors[name] = 'Phone number is required';
        } else {
          delete newErrors[name];
        }
        break;
        
      case 'department':
      case 'position':
        if (!value.trim()) {
          newErrors[name] = 'This field is required';
        } else if (value.trim().length < 2) {
          newErrors[name] = 'Must be at least 2 characters';
        } else {
          delete newErrors[name];
        }
        break;
        
      default:
        break;
    }
    
    setErrors(newErrors);
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, formData[name]);
  };

  const isFormValid = () => {
    const requiredFields = ['firstName', 'lastName', 'phone', 'department', 'position'];
    return requiredFields.every(field => formData[field]?.trim()) && Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    const allTouched = {};
    Object.keys(formData).forEach(key => {
      if (typeof formData[key] === 'string') {
        allTouched[key] = true;
        validateField(key, formData[key]);
      }
    });
    setTouched(allTouched);
    
    if (isFormValid()) {
      onSubmit(formData);
    } else {
      toast.error('Please fix the errors before submitting');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className={`rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto ${
        isDark ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-xl font-bold ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>Edit HR User</h2>
          <button
            onClick={onClose}
            className={`transition-colors ${
              isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                onBlur={() => handleBlur('firstName')}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.firstName && touched.firstName
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
                placeholder="Enter first name"
              />
              {errors.firstName && touched.firstName && (
                <p className="text-red-400 text-xs mt-1">{errors.firstName}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                onBlur={() => handleBlur('lastName')}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.lastName && touched.lastName
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
                placeholder="Enter last name"
              />
              {errors.lastName && touched.lastName && (
                <p className="text-red-400 text-xs mt-1">{errors.lastName}</p>
              )}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Email
            </label>
            <input
              type="email"
              value={hr.email}
              disabled
              className="w-full px-3 py-2 bg-gray-600 border border-gray-600 rounded-lg text-gray-400 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Phone *
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              onBlur={() => handleBlur('phone')}
              className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                errors.phone && touched.phone
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-600 focus:ring-blue-500'
              }`}
              placeholder="Enter phone number"
            />
            {errors.phone && touched.phone && (
              <p className="text-red-400 text-xs mt-1">{errors.phone}</p>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Department *
              </label>
              <select
                value={formData.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                onBlur={() => handleBlur('department')}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.department && touched.department
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
              >
                <option value="Human Resources">Human Resources</option>
                <option value="Administration">Administration</option>
                <option value="Operations">Operations</option>
                <option value="Finance">Finance</option>
                <option value="IT">IT</option>
                <option value="Legal">Legal</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Customer Service">Customer Service</option>
                <option value="Other">Other</option>
              </select>
              {errors.department && touched.department && (
                <p className="text-red-400 text-xs mt-1">{errors.department}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Position *
              </label>
              <select
                value={formData.position}
                onChange={(e) => handleInputChange('position', e.target.value)}
                onBlur={() => handleBlur('position')}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.position && touched.position
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
              >
                <option value="HR Officer">HR Officer</option>
                <option value="HR Manager">HR Manager</option>
                <option value="HR Director">HR Director</option>
                <option value="HR Specialist">HR Specialist</option>
                <option value="HR Coordinator">HR Coordinator</option>
                <option value="HR Assistant">HR Assistant</option>
                <option value="Recruiter">Recruiter</option>
                <option value="Payroll Specialist">Payroll Specialist</option>
                <option value="Benefits Administrator">Benefits Administrator</option>
                <option value="Training Coordinator">Training Coordinator</option>
                <option value="Other">Other</option>
              </select>
              {errors.position && touched.position && (
                <p className="text-red-400 text-xs mt-1">{errors.position}</p>
              )}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Permissions
            </label>
            <div className="bg-gray-700 rounded-lg p-4 space-y-4">
              {/* Employee Management Permissions */}
              <div>
                <h4 className="text-sm font-medium text-blue-400 mb-2">Employee Management</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canViewAllEmployees', 'canManageEmployees'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Payroll Management Permissions */}
              <div>
                <h4 className="text-sm font-medium text-yellow-400 mb-2">Payroll Management</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canManagePayroll', 'canViewPayroll'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Performance Management Permissions */}
              <div>
                <h4 className="text-sm font-medium text-purple-400 mb-2">Performance Management</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canManagePerformance', 'canViewPerformance'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Recruitment Management Permissions */}
              <div>
                <h4 className="text-sm font-medium text-orange-400 mb-2">Recruitment Management</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canManageRecruitment', 'canViewRecruitment'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* General Permissions */}
              <div>
                <h4 className="text-sm font-medium text-green-400 mb-2">General Access</h4>
                <div className="space-y-2">
                  {Object.entries(formData.permissions)
                    .filter(([key]) => ['canViewReports', 'canManageAttendance', 'canManageLeave'].includes(key))
                    .map(([key, value]) => (
                    <label key={key} className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
                    }`}>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              [key]: e.target.checked
                            }
                          })}
                          className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className={`text-sm ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              These permissions can be modified based on the HR user's role and responsibilities. Payroll, Performance, and Recruitment permissions provide access to specific modules.
            </p>
          </div>
          
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                className="mr-2 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-300">Active</span>
            </label>
          </div>
          
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isFormValid()}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" />
                  Updating...
                </>
              ) : (
                <>
                  <Edit3 className="h-4 w-4" />
                  Update HR User
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HRManagement;
