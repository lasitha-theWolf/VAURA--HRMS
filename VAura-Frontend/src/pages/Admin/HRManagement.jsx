import React, { useState, useEffect } from 'react';
import { SearchIcon, EyeIcon, EditIcon, TrashIcon, CheckIcon, XIcon, BuildingIcon, UsersIcon, UserCheckIcon, UserXIcon, ChevronUpIcon, ChevronDownIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import config from '../../config/config';
import LoadingSpinner from '../../components/LoadingSpinner';

const HRManagement = () => {
  const { user } = useAuth();
  const [hrPersonnel, setHRPersonnel] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedHR, setSelectedHR] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
    position: '',
    employeeId: '',
    companies: [],
    permissions: {
      canViewAllEmployees: true,
      canManageEmployees: true,
      canViewReports: true,
      canManageAttendance: true,
      canManageLeave: true
    }
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [expandedSections, setExpandedSections] = useState({
    activeHR: true
  });
  const [selectAll, setSelectAll] = useState(false);

  // Fetch data
  useEffect(() => {
    fetchData();
  }, [currentPage, searchTerm]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch HR personnel
      const hrResponse = await fetch(`${config.API_BASE_URL}/admin/hr-management?page=${currentPage}&limit=10&search=${searchTerm}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (hrResponse.ok) {
        const hrResult = await hrResponse.json();
        setHRPersonnel(hrResult.data?.hrPersonnel || []);
        setTotalPages(hrResult.data?.pagination?.pages || 1);
      } else {
        console.error('Failed to fetch HR personnel:', hrResponse.status);
      }

      // Fetch companies
      const companiesResponse = await fetch(`${config.API_BASE_URL}/admin/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (companiesResponse.ok) {
        const companiesResult = await companiesResponse.json();
        const companiesData = companiesResult.data || [];
        setCompanies(companiesData);
      } else {
        console.error('Failed to fetch companies:', companiesResponse.status);
        const errorText = await companiesResponse.text();
        console.error('Companies error response:', errorText);
        setMessage({ type: 'error', text: 'Failed to load companies' });
      }



    } catch (error) {
      console.error('Error fetching data:', error);
      setMessage({ type: 'error', text: 'Failed to fetch data' });
    } finally {
      setLoading(false);
    }
  };

  // Fetch companies separately when form is opened
  const fetchCompanies = async () => {
    try {
      setCompaniesLoading(true);
      const token = localStorage.getItem('token');
      
      const companiesResponse = await fetch(`${config.API_BASE_URL}/admin/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (companiesResponse.ok) {
        const companiesResult = await companiesResponse.json();
        const companiesData = companiesResult.data || [];
        setCompanies(companiesData);
      } else {
        console.error('Failed to fetch companies:', companiesResponse.status);
        const errorText = await companiesResponse.text();
        console.error('Companies error response:', errorText);
        setMessage({ type: 'error', text: 'Failed to load companies for form' });
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
      setMessage({ type: 'error', text: 'Failed to fetch companies' });
    } finally {
      setCompaniesLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('permissions.')) {
      const permissionKey = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        permissions: {
          ...prev.permissions,
          [permissionKey]: checked
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
    
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle company selection
  const handleCompanyChange = (companyId) => {
    setFormData(prev => ({
      ...prev,
      companies: prev.companies.includes(companyId)
        ? prev.companies.filter(id => id !== companyId)
        : [...prev.companies, companyId]
    }));
  };

  // Handle select all companies
  const handleSelectAllCompanies = () => {
    if (selectAll) {
      setFormData(prev => ({ ...prev, companies: [] }));
    } else {
      setFormData(prev => ({ ...prev, companies: companies.map(company => company._id) }));
    }
    setSelectAll(!selectAll);
  };

  // Update select all state when companies change
  useEffect(() => {
    setSelectAll(formData.companies.length === companies.length && companies.length > 0);
  }, [formData.companies, companies]);

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!formData.firstName.trim()) errors.firstName = 'First name is required';
    if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    if (!formData.phone.trim()) errors.phone = 'Phone is required';
    if (!formData.department.trim()) errors.department = 'Department is required';
    if (!formData.position.trim()) errors.position = 'Position is required';
    if (!formData.employeeId.trim()) errors.employeeId = 'Employee ID is required';
    if (formData.companies.length === 0) errors.companies = 'At least one company must be selected';
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      setSubmitLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${config.API_BASE_URL}/admin/hr-management/${selectedHR._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: 'HR personnel updated successfully'
        });
        resetForm();
        fetchData();
      } else {
        setMessage({ type: 'error', text: result.message });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setMessage({ type: 'error', text: 'Failed to update HR personnel' });
    } finally {
      setSubmitLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: '',
      position: '',
      employeeId: '',
      companies: [],
      permissions: {
        canViewAllEmployees: true,
        canManageEmployees: true,
        canViewReports: true,
        canManageAttendance: true,
        canManageLeave: true
      }
    });
    setFormErrors({});
    setShowEditForm(false);
    setSelectedHR(null);
    setSelectAll(false);
  };

  // Handle edit
  const handleEdit = (hr) => {
    setSelectedHR(hr);
    setFormData({
      firstName: hr.firstName,
      lastName: hr.lastName,
      email: hr.email,
      phone: hr.phone,
      department: hr.department,
      position: hr.position,
      employeeId: hr.employeeId,
      companies: hr.companies.map(company => company._id),
      permissions: hr.permissions,
      hrRole: hr.hrRole // Store the HR role
    });
    setShowEditForm(true);
    fetchCompanies(); // Fetch companies when editing
  };

  // Handle status toggle
  const handleStatusToggle = async (hr) => {
    try {
      const token = localStorage.getItem('token');
      const action = hr.isActive ? 'deactivate' : 'activate';
      
      const response = await fetch(`${config.API_BASE_URL}/admin/hr-management/${hr._id}/${action}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: `HR personnel ${action}d successfully` 
        });
        fetchData();
      } else {
        const result = await response.json();
        setMessage({ type: 'error', text: result.message });
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      setMessage({ type: 'error', text: 'Failed to update status' });
    }
  };



  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">HR Management</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Manage HR personnel and their company assignments</p>
        </div>
      </div>

      {/* Message */}
      {message.text && (
        <div className={`p-4 rounded-md ${
          message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-700' : 
          'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700'
        }`}>
          <div className="flex justify-between items-center">
            <span>{message.text}</span>
            <button onClick={() => setMessage({ type: '', text: '' })}>
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Edit Form */}
      {showEditForm && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Edit HR Personnel
            </h2>
            <button onClick={resetForm} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
              <XIcon className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 ${formErrors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter first name"
                />
                {formErrors.firstName && <p className="text-red-500 text-sm mt-1">{formErrors.firstName}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 ${formErrors.lastName ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter last name"
                />
                {formErrors.lastName && <p className="text-red-500 text-sm mt-1">{formErrors.lastName}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 ${formErrors.email ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter email address"
                />
                {formErrors.email && <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 ${formErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter phone number"
                />
                {formErrors.phone && <p className="text-red-500 text-sm mt-1">{formErrors.phone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department *</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 ${formErrors.department ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter department"
                />
                {formErrors.department && <p className="text-red-500 text-sm mt-1">{formErrors.department}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Position *</label>
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 ${formErrors.position ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter position"
                />
                {formErrors.position && <p className="text-red-500 text-sm mt-1">{formErrors.position}</p>}
              </div>

              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Employee ID *</label>
                <input
                  type="text"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 ${formErrors.employeeId ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter employee ID"
                />
                {formErrors.employeeId && <p className="text-red-500 text-sm mt-1">{formErrors.employeeId}</p>}
              </div>
            </div>

            {/* Company Assignment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Assign Companies *
                {selectedHR?.hrRole === 'regular_hr' && (
                  <span className="ml-2 text-xs text-orange-600 dark:text-orange-400 font-normal">
                    (Read-only for Regular HR)
                  </span>
                )}
              </label>
              
              {/* Warning for Regular HR */}
              {selectedHR?.hrRole === 'regular_hr' && (
                <div className="mb-3 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 rounded-md">
                  <div className="flex items-start">
                    <div className="text-orange-600 dark:text-orange-400 mr-2">🔒</div>
                    <div>
                      <p className="text-sm text-orange-800 dark:text-orange-300 font-medium">Company Assignment Locked</p>
                      <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                        Regular HR users cannot have their company assignments changed. Only Super Admin HR can have new companies assigned.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {companiesLoading ? (
                  <div className="flex items-center justify-center p-4">
                    <LoadingSpinner size="sm" className="mr-2" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Loading companies...</span>
                  </div>
                ) : companies.length === 0 ? (
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-md">
                    <div className="flex items-center">
                      <div className="text-yellow-600 dark:text-yellow-400 mr-2">⚠️</div>
                      <div>
                        <p className="text-sm text-yellow-800 dark:text-yellow-300">No companies available</p>
                        <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                          You need to create companies first before assigning HR personnel.
                        </p>
                        <button
                          type="button"
                          onClick={fetchCompanies}
                          className="mt-2 text-xs text-yellow-800 dark:text-yellow-300 underline hover:no-underline"
                        >
                          Refresh companies
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="selectAll"
                        checked={selectAll}
                        onChange={handleSelectAllCompanies}
                        disabled={selectedHR?.hrRole === 'regular_hr'}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <label htmlFor="selectAll" className={`ml-2 text-sm font-medium ${selectedHR?.hrRole === 'regular_hr' ? 'text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                        Select All Companies ({companies.length})
                      </label>
                    </div>
                    
                    <div className={`max-h-40 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-md p-3 space-y-2 ${selectedHR?.hrRole === 'regular_hr' ? 'bg-gray-100 dark:bg-gray-700/50' : 'bg-gray-50 dark:bg-gray-700'}`}>
                      {companies.map((company) => (
                        <div key={company._id} className="flex items-center">
                          <input
                            type="checkbox"
                            id={company._id}
                            checked={formData.companies.includes(company._id)}
                            onChange={() => handleCompanyChange(company._id)}
                            disabled={selectedHR?.hrRole === 'regular_hr'}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                          />
                          <label htmlFor={company._id} className={`ml-2 text-sm ${selectedHR?.hrRole === 'regular_hr' ? 'text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                            {company.name} - {company.industry}
                          </label>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
              {formErrors.companies && <p className="text-red-500 text-sm mt-1">{formErrors.companies}</p>}
            </div>

            {/* Permissions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Permissions</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries({
                  canViewAllEmployees: 'View All Employees',
                  canManageEmployees: 'Manage Employees',
                  canViewReports: 'View Reports',
                  canManageAttendance: 'Manage Attendance',
                  canManageLeave: 'Manage Leave'
                }).map(([key, label]) => (
                  <div key={key} className="flex items-center">
                    <input
                      type="checkbox"
                      id={key}
                      name={`permissions.${key}`}
                      checked={formData.permissions[key]}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded"
                    />
                    <label htmlFor={key} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      {label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-600">
              <button
                type="button"
                onClick={resetForm}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitLoading || (companies.length === 0 && !companiesLoading)}
                className="btn-primary disabled:opacity-50"
              >
                {submitLoading ? (
                  <div className="flex items-center">
                    <LoadingSpinner size="sm" className="mr-2" />
                    Updating...
                  </div>
                ) : (
                  'Update HR Personnel'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-5 w-5" />
          <input
            type="text"
            placeholder="Search HR personnel..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
          />
        </div>
      </div>

      {/* Active HR Personnel */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div 
          className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
          onClick={() => toggleSection('activeHR')}
        >
          <div className="flex items-center space-x-3">
            <UsersIcon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Active HR Personnel</h2>
            <span className="bg-primary-100 dark:bg-primary-900/50 text-primary-800 dark:text-primary-300 px-2 py-1 rounded-full text-sm font-medium">
              {hrPersonnel.length}
            </span>
          </div>
          {expandedSections.activeHR ? (
            <ChevronUpIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
          ) : (
            <ChevronDownIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
          )}
        </div>

        {expandedSections.activeHR && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    HR Personnel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Position
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    HR Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Companies
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                {hrPersonnel.map((hr) => (
                  <tr key={hr._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center">
                            <span className="text-primary-600 dark:text-primary-300 font-medium text-sm">
                              {hr.firstName[0]}{hr.lastName[0]}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {hr.firstName} {hr.lastName}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            ID: {hr.employeeId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">{hr.email}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{hr.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">{hr.position}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{hr.department}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        hr.hrRole === 'super_admin_hr'
                          ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
                      }`}>
                        {hr.hrRole === 'super_admin_hr' ? '👑 Super Admin' : '👤 Regular HR'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {hr.companies.map((company) => (
                          <span
                            key={company._id}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300"
                          >
                            {company.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleStatusToggle(hr)}
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          hr.isActive
                            ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/70'
                            : 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/70'
                        }`}
                      >
                        {hr.isActive ? (
                          <>
                            <UserCheckIcon className="h-3 w-3 mr-1" />
                            Active
                          </>
                        ) : (
                          <>
                            <UserXIcon className="h-3 w-3 mr-1" />
                            Inactive
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleEdit(hr)}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300"
                      >
                        <EditIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>



      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
            >
              Previous
            </button>
            
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium ${
                  currentPage === i + 1
                    ? 'bg-primary-600 text-white border-primary-600 dark:bg-primary-500 dark:border-primary-500'
                    : 'text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {i + 1}
              </button>
            ))}
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRManagement; 