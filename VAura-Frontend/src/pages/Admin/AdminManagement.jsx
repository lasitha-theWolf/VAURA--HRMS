import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAdmin } from '../../context/AdminContext';
import { useForm } from 'react-hook-form';
import { 
  PlusIcon, 
  SearchIcon, 
  MoreVerticalIcon,
  UserIcon,
  MailIcon,
  ShieldCheckIcon,
  UserCheckIcon,
  UserXIcon,
  EyeIcon,
  EditIcon,
  ClockIcon,
  RefreshCwIcon,
  CopyIcon,
  TrashIcon
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-hot-toast';

const AdminManagement = () => {
  const { admin } = useAuth();
  const { 
    admins, 
    pendingRegistrations,
    getAllAdmins, 
    getPendingRegistrations,
    createNewAdmin, 
    updateAdmin, 
    activateAdmin, 
    deactivateAdmin,
    regenerateRegistrationToken,
    deletePendingRegistration,
    isLoading,
    pagination 
  } = useAdmin();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [actionDropdown, setActionDropdown] = useState(null);
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'pending'

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (activeTab === 'active') {
      getAllAdmins(currentPage, 10, searchTerm);
    } else {
      getPendingRegistrations(currentPage, 10);
    }
  }, [getAllAdmins, getPendingRegistrations, currentPage, searchTerm, activeTab]);

  const onCreateAdmin = async (data) => {
    const result = await createNewAdmin(data);
    if (result.success) {
      setShowCreateModal(false);
      reset();
      getAllAdmins(currentPage, 10, searchTerm);
      
      // Show success message with email status
      if (result.data.emailSent) {
        toast.success(
          <div>
            <p className="font-semibold">✅ Admin created successfully!</p>
            <p className="text-sm mt-1">Registration email sent to {data.email}</p>
            <p className="text-xs mt-1 text-gray-600">The admin will receive an email with a secure registration link.</p>
          </div>,
          { duration: 6000 }
        );
      } else {
        // Fallback if email failed
        toast.success(
          <div>
            <p className="font-semibold">✅ Admin created successfully!</p>
            <p className="text-sm mt-1">Registration link: {result.data.registrationLink}</p>
            <p className="text-xs mt-1 text-yellow-600">Note: Email sending failed. Please share the link manually.</p>
          </div>,
          { duration: 8000 }
        );
      }
    }
  };

  const handleAdminAction = async (action, adminId) => {
    setActionDropdown(null);
    
    if (action === 'activate') {
      await activateAdmin(adminId);
    } else if (action === 'deactivate') {
      await deactivateAdmin(adminId);
    }
    
    getAllAdmins(currentPage, 10, searchTerm);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Handler for copying registration link
  const handleCopyRegistrationLink = (registrationLink) => {
    navigator.clipboard.writeText(registrationLink);
    toast.success('Registration link copied to clipboard!');
  };

  // Handler for regenerating expired token
  const handleRegenerateToken = async (registrationId) => {
    try {
      const result = await regenerateRegistrationToken(registrationId);
      if (result.success) {
        getPendingRegistrations(currentPage, 10);
      }
    } catch (error) {
      toast.error('Failed to regenerate token');
    }
  };

  // Handler for deleting registration
  const handleDeleteRegistration = async (registrationId) => {
    if (window.confirm('Are you sure you want to delete this registration?')) {
      try {
        const result = await deletePendingRegistration(registrationId);
        if (result.success) {
          getPendingRegistrations(currentPage, 10);
        }
      } catch (error) {
        toast.error('Failed to delete registration');
      }
    }
  };

  if (isLoading && !admins.length && !pendingRegistrations.length) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Admin Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage admin users and their permissions</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add New Admin
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
        <div className="border-b border-gray-200 dark:border-gray-600">
          <nav className="flex space-x-8 px-4" aria-label="Tabs">
            <button
              onClick={() => {
                setActiveTab('active');
                setCurrentPage(1);
              }}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'active'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center">
                <UserCheckIcon className="h-5 w-5 mr-2" />
                Active Admins
                <span className="ml-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 py-0.5 px-2 rounded-full text-xs">
                  {admins.length}
                </span>
              </div>
            </button>
            <button
              onClick={() => {
                setActiveTab('pending');
                setCurrentPage(1);
              }}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'pending'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center">
                <ClockIcon className="h-5 w-5 mr-2" />
                Pending Registrations
                <span className="ml-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 py-0.5 px-2 rounded-full text-xs">
                  {pendingRegistrations.length}
                </span>
              </div>
            </button>
          </nav>
        </div>

        {/* Search and Filters */}
        <div className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder={activeTab === 'active' ? 'Search admins...' : 'Search pending registrations...'}
                  className="form-input pl-10"
                  value={searchTerm}
                  onChange={handleSearch}
                  disabled={activeTab === 'pending'}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Admins Table */}
      {activeTab === 'active' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700">
                  <th className="table-header dark:text-gray-300">Admin</th>
                  <th className="table-header dark:text-gray-300">Email</th>
                  <th className="table-header dark:text-gray-300">Role</th>
                  <th className="table-header dark:text-gray-300">Status</th>
                  <th className="table-header dark:text-gray-300">Created</th>
                  <th className="table-header dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                {admins.map((adminUser) => (
                  <tr key={adminUser._id}>
                    <td className="table-cell">
                      <div className="flex items-center">
                        <div className="h-10 w-10 bg-primary-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {adminUser.firstName?.charAt(0)}{adminUser.lastName?.charAt(0)}
                          </span>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {adminUser.firstName} {adminUser.lastName}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            ID: {adminUser._id.slice(-6)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center text-gray-900 dark:text-gray-100">
                        <MailIcon className="h-4 w-4 text-gray-400 dark:text-gray-500 mr-2" />
                        {adminUser.email}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          adminUser.isActive 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {adminUser.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center text-gray-900 dark:text-gray-100">
                        <ClockIcon className="h-4 w-4 text-gray-400 dark:text-gray-500 mr-2" />
                        {new Date(adminUser.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => setSelectedAdmin(adminUser)}
                        className="inline-flex items-center px-3 py-1.5 text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        <EyeIcon className="h-4 w-4 mr-1.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-600">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Showing {(currentPage - 1) * pagination.limit + 1} to{' '}
                  {Math.min(currentPage * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} results
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn-secondary px-3 py-1 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === pagination.pages}
                    className="btn-secondary px-3 py-1 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pending Registrations Table */}
      {activeTab === 'pending' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700">
                  <th className="table-header dark:text-gray-300">Admin Details</th>
                  <th className="table-header dark:text-gray-300">Email</th>
                  <th className="table-header dark:text-gray-300">Status</th>
                  <th className="table-header dark:text-gray-300">Created</th>
                  <th className="table-header dark:text-gray-300">Expires</th>
                  <th className="table-header dark:text-gray-300">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                {pendingRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="table-cell text-center py-8">
                      <div className="flex flex-col items-center">
                        <ClockIcon className="h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">No pending registrations found</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pendingRegistrations.map((pendingAdmin) => {
                    const isExpired = new Date() > new Date(pendingAdmin.registrationTokenExpiry);
                    const expiresInHours = Math.ceil((new Date(pendingAdmin.registrationTokenExpiry) - new Date()) / (1000 * 60 * 60)); // hours
                    const expiresInDays = Math.ceil(expiresInHours / 24); // days
                    
                    return (
                      <tr key={pendingAdmin._id} className={isExpired ? 'opacity-75 bg-red-50 dark:bg-red-900/10' : ''}>
                        <td className="table-cell">
                          <div className="flex items-center">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                              isExpired ? 'bg-red-500' : 'bg-orange-500'
                            }`}>
                              <span className="text-white text-sm font-medium">
                                {pendingAdmin.firstName?.charAt(0)}{pendingAdmin.lastName?.charAt(0)}
                              </span>
                            </div>
                            <div className="ml-3">
                              <div className="flex items-center space-x-2">
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                  {pendingAdmin.firstName} {pendingAdmin.lastName}
                                </p>
                                {isExpired && (
                                  <span className="inline-flex px-1.5 py-0.5 text-xs font-medium rounded bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400">
                                    EXPIRED
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Token: {pendingAdmin.tokenPreview || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center text-gray-900 dark:text-gray-100">
                            <MailIcon className="h-4 w-4 text-gray-400 dark:text-gray-500 mr-2" />
                            {pendingAdmin.email}
                          </div>
                        </td>
                        <td className="table-cell">
                          <div className="flex flex-col space-y-1">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              isExpired 
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                                : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                            }`}>
                              <ClockIcon className="h-3 w-3 mr-1" />
                              {isExpired ? 'Expired' : 'Pending'}
                            </span>
                            {!isExpired && expiresInDays > 0 && (
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {expiresInDays > 1 ? `${expiresInDays} days left` : 
                                 expiresInHours > 1 ? `${expiresInHours} hours left` : 'Less than 1 hour left'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center text-gray-900 dark:text-gray-100">
                            <ClockIcon className="h-4 w-4 text-gray-400 dark:text-gray-500 mr-2" />
                            <div>
                              <p className="text-sm text-gray-900 dark:text-gray-100">
                                {new Date(pendingAdmin.createdAt).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {new Date(pendingAdmin.createdAt).toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center text-gray-900 dark:text-gray-100">
                            <ClockIcon className="h-4 w-4 text-gray-400 dark:text-gray-500 mr-2" />
                            <div>
                              <p className={`text-sm ${
                                isExpired 
                                  ? 'text-red-600 dark:text-red-400 font-medium' 
                                  : 'text-gray-900 dark:text-gray-100'
                              }`}>
                                {new Date(pendingAdmin.registrationTokenExpiry).toLocaleDateString()}
                              </p>
                              <p className={`text-xs ${
                                isExpired 
                                  ? 'text-red-500 dark:text-red-400' 
                                  : 'text-gray-500 dark:text-gray-400'
                              }`}>
                                {new Date(pendingAdmin.registrationTokenExpiry).toLocaleTimeString()}
                              </p>
                              {isExpired && (
                                <p className="text-xs text-red-600 dark:text-red-400 font-medium mt-1">
                                  Registration link expired
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center space-x-2">
                            {isExpired ? (
                              <button
                                onClick={() => handleRegenerateToken(pendingAdmin._id)}
                                className="inline-flex items-center px-3 py-1.5 text-sm bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-lg transition-colors"
                              >
                                <RefreshCwIcon className="h-4 w-4 mr-1.5" />
                                Regenerate
                              </button>
                            ) : (
                              <button
                                onClick={() => handleCopyRegistrationLink(pendingAdmin.registrationLink)}
                                className="inline-flex items-center px-3 py-1.5 text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                              >
                                <CopyIcon className="h-4 w-4 mr-1.5" />
                                Copy Link
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteRegistration(pendingAdmin._id)}
                              className="inline-flex items-center px-3 py-1.5 text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                            >
                              <TrashIcon className="h-4 w-4 mr-1.5" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination for Pending Registrations */}
          {pagination && pagination.pages > 1 && (
            <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-600">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Showing {(currentPage - 1) * pagination.limit + 1} to{' '}
                  {Math.min(currentPage * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} pending registrations
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn-secondary px-3 py-1 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === pagination.pages}
                    className="btn-secondary px-3 py-1 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Admin Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Create New Admin</h3>
            <form onSubmit={handleSubmit(onCreateAdmin)} className="space-y-4">
              <div>
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  className="form-input"
                  {...register('firstName', { required: 'First name is required' })}
                />
                {errors.firstName && (
                  <p className="form-error">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  className="form-input"
                  {...register('lastName', { required: 'Last name is required' })}
                />
                {errors.lastName && (
                  <p className="form-error">{errors.lastName.message}</p>
                )}
              </div>

              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  {...register('email', { required: 'Email is required' })}
                />
                {errors.email && (
                  <p className="form-error">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="form-label">Role</label>
                <select className="form-input" {...register('role')}>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    reset();
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary"
                >
                  {isSubmitting ? 'Creating...' : 'Create Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Admin Modal */}
      {selectedAdmin && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Admin Details</h3>
              <button
                onClick={() => setSelectedAdmin(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-6">
              {/* Admin Avatar and Basic Info */}
              <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="h-16 w-16 bg-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xl font-medium">
                    {selectedAdmin.firstName?.charAt(0)}{selectedAdmin.lastName?.charAt(0)}
                  </span>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {selectedAdmin.firstName} {selectedAdmin.lastName}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedAdmin.email}
                  </p>
                  <div className="flex items-center space-x-3 mt-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      selectedAdmin.isActive 
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' 
                        : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                    }`}>
                      {selectedAdmin.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Detailed Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Personal Information
                  </h5>
                  
                  <div className="flex items-center space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">First Name</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{selectedAdmin.firstName}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{selectedAdmin.lastName}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <MailIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{selectedAdmin.email}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Account Information
                  </h5>
                  
                  <div className="flex items-center space-x-3">
                    <UserCheckIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {selectedAdmin.isActive ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <ClockIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Created</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {new Date(selectedAdmin.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <ClockIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Updated</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {new Date(selectedAdmin.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Admin ID</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100 font-mono">
                        {selectedAdmin._id}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                {selectedAdmin.isActive ? (
                  <button
                    onClick={() => {
                      handleAdminAction('deactivate', selectedAdmin._id);
                      setSelectedAdmin(null);
                    }}
                    className="inline-flex items-center px-4 py-2 text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  >
                    <UserXIcon className="h-4 w-4 mr-2" />
                    Deactivate Admin
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleAdminAction('activate', selectedAdmin._id);
                      setSelectedAdmin(null);
                    }}
                    className="inline-flex items-center px-4 py-2 text-sm bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                  >
                    <UserCheckIcon className="h-4 w-4 mr-2" />
                    Activate Admin
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagement; 