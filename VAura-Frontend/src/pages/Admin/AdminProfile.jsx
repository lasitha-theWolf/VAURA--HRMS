import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useForm } from 'react-hook-form';
import { 
  UserIcon, 
  MailIcon, 
  CalendarIcon, 
  ShieldIcon,
  EditIcon,
  SaveIcon,
  XIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  Settings,
  Bell,
  Shield,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Key,
  Fingerprint,
  Database,
  Server,
  Network,
  Zap,
  BarChart3,
  Users,
  Building2,
  Globe,
  Star,
  TrendingUp,
  Award,
  FileText,
  Heart,
  Play,
  Phone,
  CheckCircle2,
  Sparkles,
  Cpu,
  Target,
  UserPlus,
  DollarSign,
  GraduationCap,
  ArrowUpRight,
  Sun,
  Moon
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const SystemAdminProfile = () => {
  const { systemAdmin, updateProfile, changePassword, updateAccountSettings, getSecurityInfo, isLoading } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false
  });
  const [securityInfo, setSecurityInfo] = useState(null);
  const [isLoadingSecurity, setIsLoadingSecurity] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: isUpdatingProfile },
  } = useForm({
    defaultValues: {
      firstName: systemAdmin?.firstName || '',
      lastName: systemAdmin?.lastName || '',
      email: systemAdmin?.email || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    watch,
    formState: { errors: passwordErrors, isSubmitting: isUpdatingPassword },
  } = useForm();

  const {
    register: registerSettings,
    handleSubmit: handleSettingsSubmit,
    formState: { errors: settingsErrors, isSubmitting: isUpdatingSettings },
  } = useForm({
    defaultValues: {
      emailNotifications: systemAdmin?.emailNotifications ?? true,
      securityAlerts: systemAdmin?.securityAlerts ?? true,
    },
  });

  const newPassword = watch('newPassword');

  // Load security information
  useEffect(() => {
    const loadSecurityInfo = async () => {
      setIsLoadingSecurity(true);
      try {
        const response = await getSecurityInfo();
        if (response.success) {
          setSecurityInfo(response.data);
        }
      } catch (error) {
        console.error('Error loading security info:', error);
      } finally {
        setIsLoadingSecurity(false);
      }
    };

    if (systemAdmin) {
      loadSecurityInfo();
    }
  }, [systemAdmin, getSecurityInfo]);

  const onUpdateProfile = async (data) => {
    const result = await updateProfile(data);
    if (result.success) {
      setIsEditing(false);
    }
  };

  const onChangePassword = async (data) => {
    const result = await changePassword(data.oldPassword, data.newPassword);
    if (result.success) {
      setIsChangingPassword(false);
      resetPassword();
    }
  };

  const onUpdateSettings = async (data) => {
    const result = await updateAccountSettings(data);
    if (result.success) {
      // Settings updated successfully
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white text-xl font-medium">
                {systemAdmin?.firstName?.charAt(0)}{systemAdmin?.lastName?.charAt(0)}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {systemAdmin?.firstName} {systemAdmin?.lastName}
              </h1>
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <span>•</span>
                  <span>{systemAdmin?.isActive ? 'Active' : 'Inactive'}</span>
                </div>
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setIsChangingPassword(true)}
              className="btn-secondary"
            >
              <LockIcon className="h-5 w-5 mr-2" />
              Change Password
            </button>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="btn-primary"
              >
                <EditIcon className="h-5 w-5 mr-2" />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">Profile Information</h2>
            
            {isEditing ? (
              <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label">First Name</label>
                    <input
                      type="text"
                      className="form-input"
                      {...registerProfile('firstName', { required: 'First name is required' })}
                    />
                    {profileErrors.firstName && (
                      <p className="form-error">{profileErrors.firstName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">Last Name</label>
                    <input
                      type="text"
                      className="form-input"
                      {...registerProfile('lastName', { required: 'Last name is required' })}
                    />
                    {profileErrors.lastName && (
                      <p className="form-error">{profileErrors.lastName.message}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-input"
                      {...registerProfile('email', { required: 'Email is required' })}
                    />
                    {profileErrors.email && (
                      <p className="form-error">{profileErrors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      resetProfile();
                    }}
                    className="btn-secondary"
                  >
                    <XIcon className="h-5 w-5 mr-2" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="btn-primary"
                  >
                    {isUpdatingProfile ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <SaveIcon className="h-5 w-5 mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">First Name</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{systemAdmin?.firstName}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{systemAdmin?.lastName}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <MailIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{systemAdmin?.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <ShieldIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Role</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100 capitalize">
                        {systemAdmin?.role?.replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Member Since</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {systemAdmin?.createdAt ? new Date(systemAdmin.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Login</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {systemAdmin?.lastLogin ? new Date(systemAdmin.lastLogin).toLocaleString() : 'Never'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Account Settings */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">Account Settings</h2>
            
            <form onSubmit={handleSettingsSubmit(onUpdateSettings)} className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Bell className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">Email Notifications</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Receive email notifications for important updates</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      {...registerSettings('emailNotifications')}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">Security Alerts</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Get notified about security-related events</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      {...registerSettings('securityAlerts')}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isUpdatingSettings}
                  className="btn-primary"
                >
                  {isUpdatingSettings ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <SaveIcon className="h-5 w-5 mr-2" />
                      Save Settings
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Security Information */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">Security Information</h2>
            
            {isLoadingSecurity ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner size="md" />
              </div>
            ) : securityInfo ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Last Login</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {securityInfo.lastLogin ? new Date(securityInfo.lastLogin).toLocaleString() : 'Never'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <LockIcon className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Last Password Change</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {securityInfo.lastPasswordChange ? new Date(securityInfo.lastPasswordChange).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <Shield className="h-5 w-5 text-purple-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Two-Factor Auth</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {securityInfo.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <Activity className="h-5 w-5 text-orange-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Failed Login Attempts</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {securityInfo.failedLoginAttempts || 0} recent attempts
                    </p>
                  </div>
                </div>

                {securityInfo.accountLockoutUntil && (
                  <div className="flex items-center space-x-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    <div>
                      <p className="text-sm font-medium text-red-900 dark:text-red-100">Account Locked</p>
                      <p className="text-xs text-red-600 dark:text-red-400">
                        Until {new Date(securityInfo.accountLockoutUntil).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Shield className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm">Security information unavailable</p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">Quick Actions</h2>
            
            <div className="space-y-3">
              <button
                onClick={() => setIsChangingPassword(true)}
                className="w-full flex items-center space-x-3 p-3 text-left bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <LockIcon className="h-5 w-5 text-blue-500" />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Change Password</span>
              </button>

              <button
                className="w-full flex items-center space-x-3 p-3 text-left bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <Shield className="h-5 w-5 text-purple-500" />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Enable 2FA</span>
              </button>

              <button
                className="w-full flex items-center space-x-3 p-3 text-left bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <Activity className="h-5 w-5 text-green-500" />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">View Activity Log</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {isChangingPassword && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Change Password</h3>
            
            <form onSubmit={handlePasswordSubmit(onChangePassword)} className="space-y-4">
              <div>
                <label className="form-label">Current Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.old ? 'text' : 'password'}
                    className="form-input pr-10"
                    {...registerPassword('oldPassword', { required: 'Current password is required' })}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => togglePasswordVisibility('old')}
                  >
                    {showPasswords.old ? (
                      <EyeOffIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    )}
                  </button>
                </div>
                {passwordErrors.oldPassword && (
                  <p className="form-error">{passwordErrors.oldPassword.message}</p>
                )}
              </div>

              <div>
                <label className="form-label">New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? 'text' : 'password'}
                    className="form-input pr-10"
                    {...registerPassword('newPassword', {
                      required: 'New password is required',
                      minLength: {
                        value: 8,
                        message: 'Password must be at least 8 characters',
                      },
                      pattern: {
                        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
                        message: 'Password must contain uppercase, lowercase, number, and special character',
                      },
                    })}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => togglePasswordVisibility('new')}
                  >
                    {showPasswords.new ? (
                      <EyeOffIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    )}
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="form-error">{passwordErrors.newPassword.message}</p>
                )}
              </div>

              <div>
                <label className="form-label">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? 'text' : 'password'}
                    className="form-input pr-10"
                    {...registerPassword('confirmPassword', {
                      required: 'Please confirm your new password',
                      validate: value => value === newPassword || 'Passwords do not match',
                    })}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => togglePasswordVisibility('confirm')}
                  >
                    {showPasswords.confirm ? (
                      <EyeOffIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    )}
                  </button>
                </div>
                {passwordErrors.confirmPassword && (
                  <p className="form-error">{passwordErrors.confirmPassword.message}</p>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangingPassword(false);
                    resetPassword();
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="btn-primary"
                >
                  {isUpdatingPassword ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemAdminProfile; 