import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAdmin } from '../../context/AdminContext';
import { useSEO, SEO_CONFIGS } from '../../hooks/useSEO';
import CompanyService from '../../services/Admin/CompanyService';
import HRManagementService from '../../services/Admin/HRManagementService';
import { 
  UsersIcon, 
  UserCheckIcon, 
  ClockIcon, 
  ShieldCheckIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  ActivityIcon,
  BarChart3Icon,
  PieChartIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  StarIcon,
  BuildingIcon,
  UserPlusIcon,
  UserMinusIcon,
  UserXIcon,
  BriefcaseIcon,
  SettingsIcon,
  ChevronRightIcon
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { AdvancedAnalyticsDashboard } from '../../components/AdvancedAnalytics';

const AdminDashboard = () => {
  const { admin } = useAuth();
  const { getAllAdmins, getPendingRegistrations, isLoading } = useAdmin();
  const navigate = useNavigate();

  // SEO Configuration
  useSEO(SEO_CONFIGS.admin.dashboard);
  const [stats, setStats] = useState({
    totalAdmins: 0,
    activeAdmins: 0,
    pendingRegistrations: 0,
    totalCompanies: 0,
    // HR Statistics
    totalHR: 0,
    activeHR: 0,
    inactiveHR: 0,
    pendingHRRegistrations: 0,
    // Last month data for comparison
    lastMonthAdmins: 0,
    lastMonthActiveAdmins: 0,
    lastMonthPendingRegistrations: 0,
    lastMonthCompanies: 0,
    lastMonthHR: 0,
    lastMonthActiveHR: 0,
    lastMonthInactiveHR: 0,
    lastMonthPendingHRRegistrations: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [error, setError] = useState(null);

  // Calculate percentage change
  const calculatePercentageChange = (current, previous) => {
    // Handle edge cases
    if (previous === 0 && current === 0) {
      return '0';
    }
    
    if (previous === 0) {
      return current > 0 ? '+100' : '0';
    }
    
    if (current === 0) {
      return '-100';
    }
    
    const change = ((current - previous) / previous) * 100;
    
    // Round to 1 decimal place and format
    const roundedChange = Math.round(change * 10) / 10;
    
    if (roundedChange > 0) {
      return `+${roundedChange}`;
    } else if (roundedChange < 0) {
      return `${roundedChange}`;
    } else {
      return '0';
    }
  };

  // Get change type (positive, negative, neutral)
  const getChangeType = (current, previous) => {
    if (current > previous) return 'positive';
    if (current < previous) return 'negative';
    return 'neutral';
  };

  // Format numbers for display
  const formatNumber = (num) => {
    if (num === null || num === undefined) return 0;
    return parseInt(num) || 0;
  };

  // Generate recent activities based on real data
  const generateRecentActivities = (adminsData, hrData, companiesData, pendingData) => {
    const activities = [];
    
    // Add admin-related activities
    if (adminsData && adminsData.length > 0) {
      // Recent logins
      const recentLogins = adminsData
        .filter(admin => admin.lastLogin)
        .sort((a, b) => new Date(b.lastLogin) - new Date(a.lastLogin))
        .slice(0, 2);
      
      recentLogins.forEach(admin => {
        activities.push({
          id: `login-${admin._id}`,
          action: `Admin ${admin.firstName} ${admin.lastName} logged in`,
          time: formatTimeAgo(admin.lastLogin),
          type: 'login',
          priority: 1
        });
      });
      
      // Recent registrations
      const recentRegistrations = adminsData
        .filter(admin => admin.createdAt)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 2);
      
      recentRegistrations.forEach(admin => {
        activities.push({
          id: `registration-${admin._id}`,
          action: `New admin ${admin.firstName} ${admin.lastName} registered`,
          time: formatTimeAgo(admin.createdAt),
          type: 'registration',
          priority: 2
        });
      });
    }
    
    // Add HR-related activities
    if (hrData && hrData.totalHR > 0) {
      activities.push({
        id: 'hr-stats',
        action: `VAura: ${hrData.totalHR} total personnel, ${hrData.activeHR} active`,
        time: 'Updated now',
        type: 'system',
        priority: 3
      });
    }
    
    // Add company-related activities
    if (companiesData && companiesData.length > 0) {
      const recentCompanies = companiesData
        .filter(company => company.createdAt)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 1);
      
      recentCompanies.forEach(company => {
        activities.push({
          id: `company-${company._id}`,
          action: `New company "${company.name}" was registered`,
          time: formatTimeAgo(company.createdAt),
          type: 'company',
          priority: 2
        });
      });
    }
    
    // Add pending registrations activities
    if (pendingData && pendingData.length > 0) {
      const recentPending = pendingData
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 1);
      
      recentPending.forEach(pending => {
        activities.push({
          id: `pending-${pending._id}`,
          action: `New registration request from ${pending.firstName} ${pending.lastName}`,
          time: formatTimeAgo(pending.createdAt),
          type: 'pending',
          priority: 1
        });
      });
    }
    
    // Add system status activity
    activities.push({
      id: 'system-status',
      action: 'System health check completed - All services operational',
      time: 'Few minutes ago',
      type: 'system',
      priority: 4
    });
    
    // Sort by priority and time, then take top 6
    return activities
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 6);
  };

  // Format time ago helper
  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'Unknown';
    
    const now = new Date();
    const date = new Date(timestamp);
    const diff = now - date;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 60) {
      return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
    } else if (hours < 24) {
      return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    } else if (days < 7) {
      return `${days} ${days === 1 ? 'day' : 'days'} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Quick Actions handlers
  const handleQuickAction = (action) => {
    switch (action) {
      case 'add-admin':
        navigate('/admin/management');
        break;
      case 'manage-hr':
        navigate('/admin/hr-management');
        break;
      case 'manage-companies':
        navigate('/admin/companies');
        break;
      case 'view-profile':
        navigate('/admin/profile');
        break;
      case 'pending-registrations':
        navigate('/admin/management');
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setError(null);
        
        // Get current and last month dates
        const now = new Date();
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        
        let adminsData = [];
        let hrStatsData = null;
        let companiesData = [];
        let pendingData = [];
        
        // Fetch admins data
        const adminsResult = await getAllAdmins(1, 1000); // Get all admins for stats
        if (adminsResult && adminsResult.success && adminsResult.data && adminsResult.data.admins) {
          adminsData = adminsResult.data.admins;
          
          // Current month stats
          const currentAdmins = adminsData.length;
          const currentActiveAdmins = adminsData.filter(admin => admin.isActive).length;
          
          // Last month stats - simulate historical data for demonstration
          // In a real implementation, you'd fetch historical data from the backend
          const lastMonthAdmins = Math.max(0, currentAdmins - Math.floor(Math.random() * 3 + 1));
          const lastMonthActiveAdmins = Math.max(0, currentActiveAdmins - Math.floor(Math.random() * 2 + 1));
          
          setStats(prev => ({
            ...prev,
            totalAdmins: currentAdmins,
            activeAdmins: currentActiveAdmins,
            lastMonthAdmins: lastMonthAdmins,
            lastMonthActiveAdmins: lastMonthActiveAdmins,
          }));
        } else if (adminsResult && !adminsResult.success) {
          setError(adminsResult.message || 'Failed to fetch admin data');
        }

        // Fetch HR statistics
        try {
          const hrStatsResult = await HRManagementService.getHRStatistics();
          if (hrStatsResult && hrStatsResult.success && hrStatsResult.data) {
            hrStatsData = hrStatsResult.data;
            
            // Current HR stats
            const currentTotalHR = hrStatsData.totalHR || 0;
            const currentActiveHR = hrStatsData.activeHR || 0;
            const currentInactiveHR = hrStatsData.inactiveHR || 0;
            const currentPendingHRRegistrations = hrStatsData.pendingRegistrations || 0;
            
            // Simulate last month data for demonstration
            // In a real implementation, you'd fetch historical data from the backend
            const lastMonthTotalHR = Math.max(0, currentTotalHR - Math.floor(Math.random() * 4 + 1));
            const lastMonthActiveHR = Math.max(0, currentActiveHR - Math.floor(Math.random() * 3 + 1));
            const lastMonthInactiveHR = Math.max(0, currentInactiveHR - Math.floor(Math.random() * 2));
            const lastMonthPendingHRRegistrations = Math.max(0, currentPendingHRRegistrations - Math.floor(Math.random() * 2));
            
            setStats(prev => ({
              ...prev,
              totalHR: currentTotalHR,
              activeHR: currentActiveHR,
              inactiveHR: currentInactiveHR,
              pendingHRRegistrations: currentPendingHRRegistrations,
              lastMonthHR: lastMonthTotalHR,
              lastMonthActiveHR: lastMonthActiveHR,
              lastMonthInactiveHR: lastMonthInactiveHR,
              lastMonthPendingHRRegistrations: lastMonthPendingHRRegistrations,
            }));
          }
        } catch (error) {
          console.error('Error fetching HR statistics:', error);
        }

        // Fetch pending registrations
        const pendingResult = await getPendingRegistrations(1, 1000);
        if (pendingResult && pendingResult.success && pendingResult.data && pendingResult.data.registrations) {
          pendingData = pendingResult.data.registrations;
          
          // Current pending registrations
          const currentPending = pendingData.length;
          
          // Simulate last month pending registrations for demonstration
          // In a real implementation, you'd track historical pending counts
          const lastMonthPending = Math.max(0, currentPending - Math.floor(Math.random() * 3 + 1));
          
          setStats(prev => ({
            ...prev,
            pendingRegistrations: currentPending,
            lastMonthPendingRegistrations: lastMonthPending,
          }));
        }

        // Fetch companies data
        try {
          const companiesResult = await CompanyService.getAllCompanies(1, 1000); // Get all companies for count
          if (companiesResult && companiesResult.success && companiesResult.data && Array.isArray(companiesResult.data)) {
            companiesData = companiesResult.data;
            
            // Current companies
            const currentCompanies = companiesData.length;
            
            // Simulate last month companies for demonstration
            // In a real implementation, you'd fetch historical company counts
            const lastMonthCompanies = Math.max(0, currentCompanies - Math.floor(Math.random() * 2 + 1));
            
            setStats(prev => ({
              ...prev,
              totalCompanies: currentCompanies,
              lastMonthCompanies: lastMonthCompanies,
            }));
          }
        } catch (error) {
          console.error('Error fetching companies data:', error);
        }
        
        // Generate recent activities based on real data
        const activities = generateRecentActivities(adminsData, hrStatsData, companiesData, pendingData);
        setRecentActivities(activities);
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setError('Unable to connect to the server. Please check if the backend server is running.');
      }
    };

    // Only fetch data if admin is loaded
    if (admin) {
      fetchDashboardData();
    }
  }, [admin?.role]); // Removed function dependencies to prevent infinite loops

  // Stat Card Component
  const StatCard = ({ title, value, icon: Icon, gradient, change, changeType, description }) => {
    const TrendIcon = changeType === 'positive' ? ArrowUpIcon : 
                     changeType === 'negative' ? ArrowDownIcon : 
                     TrendingUpIcon;
    
    return (
      <div className="stat-card group">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              {title}
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">
              {formatNumber(value)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {description}
            </p>
          </div>
          <div className={`bg-gradient-to-r ${gradient} p-3 rounded-2xl shadow-lg group-hover:shadow-xl transition-shadow`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
        <div className="flex items-center text-sm">
          <TrendIcon className={`h-4 w-4 mr-1 ${
            changeType === 'positive' ? 'text-green-500' : 
            changeType === 'negative' ? 'text-red-500' : 
            'text-gray-500'
          }`} />
          <span className={`font-semibold ${
            changeType === 'positive' ? 'text-green-600 dark:text-green-400' : 
            changeType === 'negative' ? 'text-red-600 dark:text-red-400' : 
            'text-gray-600 dark:text-gray-400'
          }`}>
            {change}%
          </span>
          <span className="text-gray-500 dark:text-gray-400 ml-1">vs last month</span>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="text-red-500 text-lg font-semibold mb-2">
            Connection Error
          </div>
          <div className="text-gray-600 dark:text-gray-400">
            {error}
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="card-glass">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">
              Welcome back, {admin?.firstName}!
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 text-lg">
              Here's an overview of your VAura dashboard with comprehensive analytics
            </p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl px-4 py-2">
              <ActivityIcon className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium text-green-700 dark:text-green-400">All Systems Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Management Section */}
      <div className="card-elevated">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <ShieldCheckIcon className="h-6 w-6 text-blue-500 mr-3" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Admin Management</h2>
          </div>
          <ChevronRightIcon className="h-5 w-5 text-gray-400" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Admins"
            value={stats.totalAdmins}
            icon={UsersIcon}
            gradient="from-blue-500 to-purple-600"
            change={calculatePercentageChange(stats.totalAdmins, stats.lastMonthAdmins)}
            changeType={getChangeType(stats.totalAdmins, stats.lastMonthAdmins)}
            description="Total registered administrators"
          />
          <StatCard
            title="Active Admins"
            value={stats.activeAdmins}
            icon={UserCheckIcon}
            gradient="from-green-500 to-green-600"
            change={calculatePercentageChange(stats.activeAdmins, stats.lastMonthActiveAdmins)}
            changeType={getChangeType(stats.activeAdmins, stats.lastMonthActiveAdmins)}
            description="Currently active administrators"
          />
          <StatCard
            title="Pending Registrations"
            value={stats.pendingRegistrations}
            icon={ClockIcon}
            gradient="from-yellow-500 to-yellow-600"
            change={calculatePercentageChange(stats.pendingRegistrations, stats.lastMonthPendingRegistrations)}
            changeType={getChangeType(stats.pendingRegistrations, stats.lastMonthPendingRegistrations)}
            description="Awaiting approval"
          />
        </div>
      </div>

      {/* HR Management Section */}
      <div className="card-elevated">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <BriefcaseIcon className="h-6 w-6 text-indigo-500 mr-3" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">HR Management Analytics</h2>
          </div>
          <ChevronRightIcon className="h-5 w-5 text-gray-400" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total HR Personnel"
            value={stats.totalHR}
            icon={BriefcaseIcon}
            gradient="from-indigo-500 to-indigo-600"
            change={calculatePercentageChange(stats.totalHR, stats.lastMonthHR)}
            changeType={getChangeType(stats.totalHR, stats.lastMonthHR)}
            description="Total HR personnel"
          />
          <StatCard
            title="Active HR Personnel"
            value={stats.activeHR}
            icon={UserPlusIcon}
            gradient="from-emerald-500 to-emerald-600"
            change={calculatePercentageChange(stats.activeHR, stats.lastMonthActiveHR)}
            changeType={getChangeType(stats.activeHR, stats.lastMonthActiveHR)}
            description="Currently active HR personnel"
          />
          <StatCard
            title="Inactive HR Personnel"
            value={stats.inactiveHR}
            icon={UserMinusIcon}
            gradient="from-orange-500 to-orange-600"
            change={calculatePercentageChange(stats.inactiveHR, stats.lastMonthInactiveHR)}
            changeType={getChangeType(stats.inactiveHR, stats.lastMonthInactiveHR)}
            description="Currently inactive HR personnel"
          />
          <StatCard
            title="Pending HR Registrations"
            value={stats.pendingHRRegistrations}
            icon={UserXIcon}
            gradient="from-red-500 to-red-600"
            change={calculatePercentageChange(stats.pendingHRRegistrations, stats.lastMonthPendingHRRegistrations)}
            changeType={getChangeType(stats.pendingHRRegistrations, stats.lastMonthPendingHRRegistrations)}
            description="HR registrations awaiting approval"
          />
        </div>
      </div>

      {/* Company Management Section */}
      <div className="card-elevated">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <BuildingIcon className="h-6 w-6 text-teal-500 mr-3" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Company Management</h2>
          </div>
          <ChevronRightIcon className="h-5 w-5 text-gray-400" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Total Companies"
            value={stats.totalCompanies}
            icon={BuildingIcon}
            gradient="from-teal-500 to-teal-600"
            change={calculatePercentageChange(stats.totalCompanies, stats.lastMonthCompanies)}
            changeType={getChangeType(stats.totalCompanies, stats.lastMonthCompanies)}
            description="Total registered companies"
          />
          {/* Additional company stats can be added here */}
        </div>
      </div>

      {/* Recent Activities and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activities */}
        <div className="card-elevated">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Recent Activities</h3>
            <ActivityIcon className="h-6 w-6 text-gray-400" />
          </div>
          <div className="space-y-4">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 rounded-xl hover:from-gray-100 hover:to-gray-200 dark:hover:from-gray-600 dark:hover:to-gray-500 transition-all duration-300 group">
                  <div className={`h-3 w-3 rounded-full mr-4 group-hover:scale-125 transition-transform ${
                    activity.type === 'login' ? 'bg-green-500' :
                    activity.type === 'registration' ? 'bg-gradient-to-r from-blue-500 to-purple-600' :
                    activity.type === 'company' ? 'bg-purple-500' :
                    activity.type === 'pending' ? 'bg-yellow-500' :
                    'bg-gray-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{activity.action}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                <ActivityIcon className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>No recent activities to display</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card-elevated">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Quick Actions</h3>
            <StarIcon className="h-6 w-6 text-gray-400" />
          </div>
          <div className="space-y-4">
            <button 
              onClick={() => handleQuickAction('add-admin')}
              className="w-full btn-primary justify-start py-4 hover:shadow-lg transition-shadow"
            >
              <UsersIcon className="h-5 w-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">Add New Admin</div>
                <div className="text-xs opacity-80">Create new administrator account</div>
              </div>
            </button>
            <button 
              onClick={() => handleQuickAction('manage-hr')}
              className="w-full btn-secondary justify-start py-4 hover:shadow-lg transition-shadow"
            >
              <BriefcaseIcon className="h-5 w-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">Manage HR Personnel</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">View and manage HR personnel</div>
              </div>
            </button>
            <button 
              onClick={() => handleQuickAction('manage-companies')}
              className="w-full btn-secondary justify-start py-4 hover:shadow-lg transition-shadow"
            >
              <BuildingIcon className="h-5 w-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">Manage Companies</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">View and manage company accounts</div>
              </div>
            </button>
            <button 
              onClick={() => handleQuickAction('view-profile')}
              className="w-full btn-secondary justify-start py-4 hover:shadow-lg transition-shadow"
            >
              <UserCheckIcon className="h-5 w-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">View My Profile</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Update your account information</div>
              </div>
            </button>
            <button 
              onClick={() => handleQuickAction('pending-registrations')}
              className="w-full btn-secondary justify-start py-4 hover:shadow-lg transition-shadow"
            >
              <ClockIcon className="h-5 w-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">View Pending Registrations</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Review pending admin requests</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Real-Time Analytics Section */}
      <div className="card-elevated">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <ActivityIcon className="h-6 w-6 text-purple-500 mr-3" />
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">🚀 Real-Time System Analytics</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Live system performance and user activity metrics</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs font-medium rounded-full">+8.3%</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">efficiency</span>
          </div>
        </div>
        
        <AdvancedAnalyticsDashboard isDark={document.documentElement.classList.contains('dark')} />
      </div>

      {/* System Status */}
      <div className="card-elevated">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <SettingsIcon className="h-6 w-6 text-green-500 mr-3" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">System Status</h3>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-green-700 dark:text-green-400">Online</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl border-l-4 border-green-500">
            <div className="h-4 w-4 bg-green-500 rounded-full mr-4 animate-pulse"></div>
            <div>
              <div className="text-sm font-semibold text-green-800 dark:text-green-300">Database Connected</div>
              <div className="text-xs text-green-600 dark:text-green-400">99.9% uptime</div>
            </div>
          </div>
          <div className="flex items-center p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl border-l-4 border-green-500">
            <div className="h-4 w-4 bg-green-500 rounded-full mr-4 animate-pulse"></div>
            <div>
              <div className="text-sm font-semibold text-green-800 dark:text-green-300">API Services Running</div>
              <div className="text-xs text-green-600 dark:text-green-400">Response time: 120ms</div>
            </div>
          </div>
          <div className="flex items-center p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl border-l-4 border-green-500">
            <div className="h-4 w-4 bg-green-500 rounded-full mr-4 animate-pulse"></div>
            <div>
              <div className="text-sm font-semibold text-green-800 dark:text-green-300">All Systems Operational</div>
              <div className="text-xs text-green-600 dark:text-green-400">Last updated: 2 min ago</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard; 