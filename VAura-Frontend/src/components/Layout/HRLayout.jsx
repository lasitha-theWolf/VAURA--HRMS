import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  Home, 
  Users, 
  ClipboardList,
  Calendar,
  Clock,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Building2,
  Moon,
  Sun,
  ChevronDown,
  ChevronRight,
  FileText,
  BarChart3,
  Bell,
  HelpCircle,
  UserPlus,
  UserMinus,
  Award,
  DollarSign,
  Target,
  PieChart,
  TrendingUp,
  Shield,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Heart,
  AlertTriangle,
  CheckCircle,
  Clock as ClockIcon,
  CalendarDays,
  FileSpreadsheet,
  Download,
  Upload,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  Star,
  Zap,
  Globe,
  Lock,
  Unlock,
  RefreshCw,
  Database,
  Server,
  Activity,
  Wifi,
  WifiOff,
  Calculator
} from 'lucide-react';

const HRLayout = () => {
  const { user, selectedCompany, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Dropdown states for sidebar sections
  const [openDropdowns, setOpenDropdowns] = useState({
    employeeManagement: false,
    attendance: false,
    leaveManagement: false,
    payroll: false,
    performance: false,
    recruitment: false,
    reports: false,
    settings: false
  });

  const toggleDropdown = (dropdownName) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [dropdownName]: !prev[dropdownName]
    }));
  };

  const navigation = [
    {
      name: 'Dashboard',
      href: '/hr/dashboard',
      icon: Home,
      current: location.pathname === '/hr/dashboard'
    },
    // HR Management section - only for Super Admin HR
    ...(user?.hrRole === 'super_admin_hr' ? [{
      name: 'HR Team Management',
      href: '/hr/hr-management',
      icon: Shield,
      current: location.pathname === '/hr/hr-management',
      permission: true
    }] : []),
    {
      name: 'Employee Management',
      icon: Users,
      hasDropdown: true,
      dropdownKey: 'employeeManagement',
      current: location.pathname.startsWith('/hr/employees'),
      permission: user?.permissions?.canViewAllEmployees || user?.permissions?.canManageEmployees,
      subItems: [
        { name: 'All Employees', href: '/hr/employees', icon: Users },
        { name: 'Add Employee', href: '/hr/employees/add', icon: UserPlus },
        { name: 'Employee Directory', href: '/hr/employees/directory', icon: Phone }
      ]
    },
    {
      name: 'Attendance Management',
      icon: Clock,
      hasDropdown: true,
      dropdownKey: 'attendance',
      current: location.pathname.startsWith('/hr/attendance'),
      permission: user?.permissions?.canManageAttendance,
      subItems: [
        { name: 'Daily Attendance', href: '/hr/attendance', icon: ClockIcon },
        { name: 'Attendance Reports', href: '/hr/attendance/reports', icon: BarChart3 },
        { name: 'Time Tracking', href: '/hr/attendance/time-tracking', icon: Activity },
        { name: 'Overtime Management', href: '/hr/attendance/overtime', icon: Clock },
        { name: 'Attendance Settings', href: '/hr/attendance/settings', icon: Settings }
      ]
    },
    {
      name: 'Leave Management',
      icon: Calendar,
      hasDropdown: true,
      dropdownKey: 'leaveManagement',
      current: location.pathname.startsWith('/hr/leave'),
      permission: user?.permissions?.canManageLeave,
      subItems: [
        { name: 'Leave Requests', href: '/hr/leave', icon: CalendarDays },
        { name: 'Leave Calendar', href: '/hr/leave/calendar', icon: Calendar },
        { name: 'Leave Policies', href: '/hr/leave/policies', icon: Shield },
        { name: 'Leave Balance', href: '/hr/leave/balance', icon: PieChart },
        { name: 'Leave Reports', href: '/hr/leave/reports', icon: FileText }
      ]
    },
    {
      name: 'Payroll Management',
      icon: DollarSign,
      hasDropdown: true,
      dropdownKey: 'payroll',
      current: location.pathname.startsWith('/hr/payroll'),
      permission: user?.permissions?.canManagePayroll,
      subItems: [
        { name: 'Salary Management', href: '/hr/payroll/salary', icon: DollarSign },
        { name: 'Payroll Processing', href: '/hr/payroll/processing', icon: RefreshCw },
        { name: 'Benefits Management', href: '/hr/payroll/benefits', icon: Heart },
        { name: 'Tax Management', href: '/hr/payroll/tax', icon: Calculator },
        { name: 'Payroll Reports', href: '/hr/payroll/reports', icon: BarChart3 }
      ]
    },
    {
      name: 'Performance Management',
      icon: Award,
      hasDropdown: true,
      dropdownKey: 'performance',
      current: location.pathname.startsWith('/hr/performance'),
      permission: user?.permissions?.canManagePerformance,
      subItems: [
        { name: 'Performance Reviews', href: '/hr/performance/reviews', icon: Star },
        { name: 'Goal Setting', href: '/hr/performance/goals', icon: Target },
        { name: 'KPI Tracking', href: '/hr/performance/kpis', icon: TrendingUp },
        { name: '360 Feedback', href: '/hr/performance/feedback', icon: Users },
        { name: 'Performance Reports', href: '/hr/performance/reports', icon: BarChart3 }
      ]
    },
    {
      name: 'Recruitment',
      icon: UserPlus,
      hasDropdown: true,
      dropdownKey: 'recruitment',
      current: location.pathname.startsWith('/hr/recruitment'),
      permission: user?.permissions?.canManageRecruitment,
      subItems: [
        { name: 'Job Postings', href: '/hr/recruitment/jobs', icon: Briefcase },
        { name: 'Candidates', href: '/hr/recruitment/candidates', icon: UserPlus },
        { name: 'Interviews', href: '/hr/recruitment/interviews', icon: Phone },
        { name: 'Onboarding', href: '/hr/recruitment/onboarding', icon: GraduationCap },
        { name: 'Recruitment Reports', href: '/hr/recruitment/reports', icon: BarChart3 }
      ]
    },
    {
      name: 'Reports & Analytics',
      icon: BarChart3,
      hasDropdown: true,
      dropdownKey: 'reports',
      current: location.pathname.startsWith('/hr/reports'),
      permission: user?.permissions?.canViewReports,
      subItems: [
        { name: 'HR Dashboard', href: '/hr/reports/dashboard', icon: BarChart3 },
        { name: 'Employee Reports', href: '/hr/reports/employees', icon: Users },
        { name: 'Attendance Reports', href: '/hr/reports/attendance', icon: Clock },
        { name: 'Leave Reports', href: '/hr/reports/leave', icon: Calendar },
        { name: 'Payroll Reports', href: '/hr/reports/payroll', icon: DollarSign },
        { name: 'Performance Reports', href: '/hr/reports/performance', icon: Award },
        { name: 'Custom Reports', href: '/hr/reports/custom', icon: FileText },
        { name: 'Export Data', href: '/hr/reports/export', icon: Download }
      ]
    },
    {
      name: 'Settings & Configuration',
      icon: Settings,
      hasDropdown: true,
      dropdownKey: 'settings',
      current: location.pathname.startsWith('/hr/settings'),
      permission: true,
      subItems: [
        { name: 'Company Settings', href: '/hr/settings/company', icon: Building2 },
        { name: 'Department Settings', href: '/hr/settings/departments', icon: Briefcase },
        { name: 'Role Management', href: '/hr/settings/roles', icon: Shield },
        { name: 'System Configuration', href: '/hr/settings/system', icon: Server },
        { name: 'Data Management', href: '/hr/settings/data', icon: Database },
        { name: 'Backup & Restore', href: '/hr/settings/backup', icon: Upload },
        { name: 'API Settings', href: '/hr/settings/api', icon: Globe },
        { name: 'Security Settings', href: '/hr/settings/security', icon: Lock }
      ]
    }
  ];

  const handleLogout = () => {
    logout();
    navigate('/hr/login');
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };


  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Only close if clicking outside and dropdown is open
      if (isProfileOpen && !event.target.closest('[data-profile-dropdown]')) {
        setIsProfileOpen(false);
      }
    };

    // Add listener with a slight delay to prevent immediate closure
    const timeoutId = setTimeout(() => {
      document.addEventListener('click', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isProfileOpen]);

  return (
    <div className={`min-h-screen flex ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={closeSidebar} />
        </div>
      )}

      {/* Sidebar - Fixed on mobile, static on desktop */}
      <div className={`fixed lg:fixed inset-y-0 left-0 z-50 w-72 h-screen ${
        isDark 
          ? 'bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900' 
          : 'bg-gradient-to-b from-white via-gray-50 to-white border-r border-gray-200'
      } shadow-2xl transform ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0`}>
        <div className="flex flex-col h-full relative">
          {/* Elegant Background decoration */}
          <div className={`absolute inset-0 ${
            isDark 
              ? 'bg-gradient-to-br from-blue-600/5 to-purple-600/5' 
              : 'bg-gradient-to-br from-blue-600/3 to-purple-600/3'
          }`}></div>
          
          {/* Logo */}
          <div className={`relative flex items-center justify-between h-20 px-6 border-b flex-shrink-0 ${
            isDark ? 'border-gray-700/50' : 'border-gray-200'
          }`}>
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  HR Portal
                </span>
                <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Management System
                </span>
              </div>
            </div>
            <button
              onClick={closeSidebar}
              className={`lg:hidden p-2 rounded-lg transition-colors ${
                isDark 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation - Improved with Scrollbar */}
          <nav className="relative flex-1 px-6 py-6 space-y-2 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
            {navigation.map((item) => {
              // Only show menu items if user has permission (or no permission check needed)
              if (item.permission === false) return null;
              
              const Icon = item.icon;
              const isDropdownOpen = openDropdowns[item.dropdownKey];
              
              return (
                <div key={item.name} className="space-y-1">
                  {/* Main Navigation Item */}
                  <button
                    onClick={() => {
                      if (item.hasDropdown) {
                        toggleDropdown(item.dropdownKey);
                      } else {
                        navigate(item.href);
                        closeSidebar();
                      }
                    }}
                    className={`w-full group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                      item.current
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25'
                        : isDark
                        ? 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <div className={`p-2 rounded-lg mr-3 transition-colors ${
                      item.current 
                        ? 'bg-white/20' 
                        : isDark
                        ? 'bg-gray-700/30 group-hover:bg-gray-700/50'
                        : 'bg-gray-200/50 group-hover:bg-gray-200'
                    }`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="flex-1 text-left">{item.name}</span>
                    {item.hasDropdown && (
                      <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${
                        isDropdownOpen ? 'rotate-90' : ''
                      } ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                    )}
                    {item.current && !item.hasDropdown && (
                      <div className="w-2 h-2 bg-white rounded-full ml-2"></div>
                    )}
                  </button>

                  {/* Dropdown Sub-items */}
                  {item.hasDropdown && isDropdownOpen && (
                    <div className="ml-4 space-y-1">
                      {item.subItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = location.pathname === subItem.href;
                        
                        return (
                          <button
                            key={subItem.name}
                            onClick={() => {
                              navigate(subItem.href);
                              closeSidebar();
                            }}
                            className={`w-full group flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                              isSubActive
                                ? 'bg-gradient-to-r from-blue-400 to-blue-500 text-white shadow-md'
                                : isDark
                                ? 'text-gray-400 hover:bg-gray-700/30 hover:text-white'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                          >
                            <div className={`p-1.5 rounded-md mr-2 transition-colors ${
                              isSubActive 
                                ? 'bg-white/20' 
                                : isDark
                                ? 'bg-gray-700/20 group-hover:bg-gray-700/40'
                                : 'bg-gray-200/30 group-hover:bg-gray-200/50'
                            }`}>
                              <SubIcon className="h-3 w-3" />
                            </div>
                            <span className="flex-1 text-left text-xs">{subItem.name}</span>
                            {isSubActive && (
                              <div className="w-1.5 h-1.5 bg-white rounded-full ml-2"></div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Simplified Bottom Menu */}
          <div className={`relative px-6 py-4 border-t space-y-2 flex-shrink-0 ${
            isDark 
              ? 'border-gray-700/50 bg-gray-800/30' 
              : 'border-gray-200 bg-gray-50/30'
          }`}>
            {/* Footer */}
            <div className={`pt-2`}>
              <p className={`text-xs text-center ${
                isDark ? 'text-gray-500' : 'text-gray-400'
              }`}>
                © 2025 HR Portal v2.0
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72">
        {/* Top bar */}
        <div className={`shadow-sm border-b flex-shrink-0 backdrop-blur-sm ${
          isDark 
            ? 'bg-gray-800/95 border-gray-700' 
            : 'bg-white/95 border-gray-200'
        }`}>
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className={`lg:hidden p-2 rounded-lg transition-colors ${
                  isDark 
                    ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Menu className="h-6 w-6" />
              </button>

              {/* Header Title */}
              <div className="hidden sm:flex items-center space-x-3">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                <div className={`text-sm ${
                  isDark ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  Welcome back, <span className={`font-semibold ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>{user?.firstName || 'HR Manager'}</span>
                  {selectedCompany && (
                    <span className={`ml-2 ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}>
                      • Managing {selectedCompany.name}
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg transition-all duration-200 ${
                  isDark 
                    ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDark ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </button>

              {/* Profile Dropdown */}
              <div className="relative" data-profile-dropdown>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsProfileOpen(!isProfileOpen);
                  }}
                  className={`flex items-center space-x-3 p-2 rounded-lg transition-all duration-200 ${
                    isDark 
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <div className="relative">
                    <div className="h-8 w-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md ring-2 ring-blue-500/30">
                      <span className="text-white font-semibold text-sm">
                        {(user?.firstName?.[0] || 'H')}{(user?.lastName?.[0] || 'R')}
                      </span>
                    </div>
                    <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 ${
                      isDark ? 'border-gray-800' : 'border-white'
                    }`}></div>
                  </div>
                  <div className="hidden md:block text-left">
                    <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {user?.firstName || 'HR'} {user?.lastName || 'Manager'}
                    </p>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {user?.email || 'hr@company.com'}
                    </p>
                    {selectedCompany && (
                      <div className="mt-2 flex items-center">
                        <Building2 className="h-3 w-3 mr-1 text-blue-400" />
                        <span className={`text-xs ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                          {selectedCompany.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${
                    isProfileOpen ? 'rotate-180' : ''
                  } ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                </button>

                {/* Profile Dropdown Menu - Using Portal */}
                {isProfileOpen && createPortal(
                  <div 
                    className={`fixed top-16 right-4 w-64 rounded-xl shadow-2xl border z-[999999] ${
                      isDark 
                        ? 'bg-gray-800 border-gray-700' 
                        : 'bg-white border-gray-200'
                    }`}
                    style={{
                      position: 'fixed',
                      top: '4rem',
                      right: '1rem',
                      zIndex: 999999,
                      minHeight: 'auto',
                      width: '280px'
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="py-2">
                      {/* Profile Header */}
                      <div className={`px-4 py-3 border-b ${
                        isDark ? 'border-gray-700' : 'border-gray-200'
                      }`}>
                        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {user?.firstName || 'HR'} {user?.lastName || 'Manager'}
                        </p>
                        <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {user?.email || 'hr@company.com'}
                        </p>
                        {selectedCompany && (
                          <div className="mt-2 flex items-center">
                            <Building2 className="h-3 w-3 mr-1 text-blue-400" />
                            <span className={`text-xs ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                              {selectedCompany.name}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Company Switcher (if user has multiple companies) */}
                      {user?.companies && user.companies.length > 1 && (
                        <button
                          onClick={() => {
                            navigate('/hr/company-selection');
                            setIsProfileOpen(false);
                          }}
                          className={`w-full flex items-center px-4 py-3 text-sm transition-colors ${
                            isDark 
                              ? 'text-gray-300 hover:bg-gray-700 hover:text-white' 
                              : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                          }`}
                        >
                          <Building2 className="h-4 w-4 mr-3" />
                          Switch Company
                        </button>
                      )}

                      {/* Profile Menu Items */}
                      <button
                        onClick={() => {
                          navigate('/hr/profile');
                          setIsProfileOpen(false);
                        }}
                        className={`w-full flex items-center px-4 py-3 text-sm transition-colors ${
                          isDark 
                            ? 'text-gray-300 hover:bg-gray-700 hover:text-white' 
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <User className="h-4 w-4 mr-3" />
                        View Profile
                      </button>

                      <button
                        onClick={() => {
                          navigate('/hr/settings');
                          setIsProfileOpen(false);
                        }}
                        className={`w-full flex items-center px-4 py-3 text-sm transition-colors ${
                          isDark 
                            ? 'text-gray-300 hover:bg-gray-700 hover:text-white' 
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <Settings className="h-4 w-4 mr-3" />
                        Settings
                      </button>

                      <hr className={`my-2 ${isDark ? 'border-gray-700' : 'border-gray-200'}`} />

                      <button
                        onClick={() => {
                          handleLogout();
                          setIsProfileOpen(false);
                        }}
                        className={`w-full flex items-center px-4 py-3 text-sm transition-colors ${
                          isDark 
                            ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300' 
                            : 'text-red-600 hover:bg-red-50 hover:text-red-700'
                        }`}
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Sign Out
                      </button>
                    </div>
                  </div>,
                  document.body
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className={`flex-1 overflow-auto relative z-10 ${
          isDark ? 'bg-gray-900' : 'bg-gray-50'
        }`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default HRLayout; 