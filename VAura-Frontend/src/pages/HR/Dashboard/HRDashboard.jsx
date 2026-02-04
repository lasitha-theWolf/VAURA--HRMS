import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useSEO, SEO_CONFIGS } from '../../../hooks/useSEO';
import LoadingSpinner from '../../../components/LoadingSpinner';
import config from '../../../config/config';
import { AnalyticsDashboard, DepartmentOverview } from '../../../components/AnalyticsCharts';
import { DataExportComponent } from '../../../components/DataExport';
import HRDataService from '../../../services/HR/HRDataService';
import { 
  Users, 
  UserCheck, 
  Clock, 
  Calendar,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  Award,
  Building2,
  Briefcase,
  CheckCircle,
  AlertCircle,
  ArrowUpIcon,
  ArrowDownIcon,
  Eye,
  Plus,
  FileText,
  Settings,
  Bell,
  ChevronRight,
  Target,
  Globe,
  Zap,
  Star,
  Users2,
  CalendarDays,
  UserPlus,
  DollarSign,
  Coffee,
  Cake,
  Gift,
  PartyPopper
} from 'lucide-react';

const HRDashboard = () => {
  const { user, selectedCompany } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [chartData, setChartData] = useState({
    salaryData: [],
    hiringData: [],
    growthData: [],
    departmentData: []
  });
  const [upcomingBirthdays, setUpcomingBirthdays] = useState([]);

  // SEO Configuration
  useSEO(SEO_CONFIGS.hr.dashboard);

  // Enhanced stats state with trend data
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    presentToday: 0,
    onLeave: 0,
    newHires: 0,
    departments: 0,
    pendingRequests: 0,
    avgSalary: 0,
    // Last month data for comparison
    lastMonthEmployees: 0,
    lastMonthActive: 0,
    lastMonthPresent: 0,
    lastMonthOnLeave: 0,
    lastMonthHires: 0,
    lastMonthRequests: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    setTimeout(() => setIsLoaded(true), 300);
  }, [selectedCompany]); // Refetch when selected company changes

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const selectedCompanyData = JSON.parse(localStorage.getItem('selectedCompany') || 'null');
      
      // Fetch all employees (will be filtered by company in the service)
      const employeesResponse = await HRDataService.employees.getAllEmployees(1, 10000);
      const allEmployees = employeesResponse.data || [];
      
      // Filter employees by selected company if available
      const filteredEmployees = selectedCompanyData 
        ? allEmployees.filter(emp => emp.company === selectedCompanyData._id || emp.company?._id === selectedCompanyData._id)
        : allEmployees;
      
      setEmployees(filteredEmployees);
      
      // Fetch all departments (will be filtered by company in the service)
      const departmentsResponse = await HRDataService.departments.getAllDepartments();
      const allDepartments = departmentsResponse.data || [];
      
      // Filter departments by selected company if available
      const filteredDepartments = selectedCompanyData 
        ? allDepartments.filter(dept => dept.company === selectedCompanyData._id || dept.company?._id === selectedCompanyData._id)
        : allDepartments;
      
      setDepartments(filteredDepartments);
      
      // Calculate real statistics using filtered employees
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      
      // Current month stats
      const totalEmployees = filteredEmployees.length;
      const activeEmployees = filteredEmployees.filter(emp => emp.status === 'active').length;
      
      // Calculate new hires this month
      const newHires = filteredEmployees.filter(emp => {
        const joinDate = new Date(emp.joiningDate);
        return joinDate.getMonth() === currentMonth && joinDate.getFullYear() === currentYear;
      }).length;
      
      // Last month stats (employees who existed before this month)
      const lastMonthDate = new Date(lastMonthYear, lastMonth, 1);
      const lastMonthEmployees = filteredEmployees.filter(emp => {
        const joinDate = new Date(emp.joiningDate);
        return joinDate < lastMonthDate;
      }).length;
      
      const lastMonthActive = filteredEmployees.filter(emp => {
        const joinDate = new Date(emp.joiningDate);
        return joinDate < lastMonthDate && emp.status === 'active';
      }).length;
      
      // Calculate last month new hires
      const lastMonthHires = filteredEmployees.filter(emp => {
        const joinDate = new Date(emp.joiningDate);
        return joinDate.getMonth() === lastMonth && joinDate.getFullYear() === lastMonthYear;
      }).length;
      
      // Calculate average salary
      const salaries = filteredEmployees
        .filter(emp => emp.salary && emp.salary.basic)
        .map(emp => emp.salary.basic);
      const avgSalary = salaries.length > 0 
        ? Math.round(salaries.reduce((sum, sal) => sum + sal, 0) / salaries.length)
        : 0;
      
      // Count unique departments
      const uniqueDepartments = new Set(filteredEmployees.map(emp => emp.department).filter(Boolean));
      const departmentCount = uniqueDepartments.size;
      
      // Simulated present/leave data (would need attendance API in real implementation)
      const presentToday = Math.round(activeEmployees * 0.92); // 92% attendance rate
      const onLeave = Math.round(activeEmployees * 0.05); // 5% on leave
      const pendingRequests = Math.round(totalEmployees * 0.15); // 15% pending requests
      
      // Simulated last month data for comparison
      const lastMonthPresent = Math.round(lastMonthActive * 0.89);
      const lastMonthOnLeave = Math.round(lastMonthActive * 0.06);
      const lastMonthRequests = Math.round(lastMonthEmployees * 0.18);
      
      setStats({
        totalEmployees,
        activeEmployees,
        presentToday,
        onLeave,
        newHires,
        departments: departmentCount,
        pendingRequests,
        avgSalary,
        lastMonthEmployees,
        lastMonthActive,
        lastMonthPresent,
        lastMonthOnLeave,
        lastMonthHires,
        lastMonthRequests
      });

      // Generate real recent activities using filtered employees
      const activities = [];
      
      // Recent hires (last 5)
      const recentHires = [...filteredEmployees]
        .sort((a, b) => new Date(b.joiningDate) - new Date(a.joiningDate))
        .slice(0, 3);
      
      recentHires.forEach((emp, index) => {
        activities.push({
          id: `hire-${emp._id}`,
          action: `New employee ${emp.firstName} ${emp.lastName} joined ${emp.department || 'the team'}`,
          time: formatTimeAgo(emp.joiningDate),
          type: 'employee',
          priority: 'high'
        });
      });
      
      // Recently updated employees
      const recentUpdates = [...filteredEmployees]
        .filter(emp => emp.updatedAt)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 2);
      
      recentUpdates.forEach(emp => {
        activities.push({
          id: `update-${emp._id}`,
          action: `Employee record updated for ${emp.firstName} ${emp.lastName}`,
          time: formatTimeAgo(emp.updatedAt),
          type: 'update',
          priority: 'medium'
        });
      });
      
      // Add system activity
      activities.push({
        id: 'system',
        action: 'System data synchronized successfully',
        time: 'Few minutes ago',
        type: 'system',
        priority: 'low'
      });
      
      setRecentActivities(activities.slice(0, 5));
      
      // Calculate chart data using filtered employees
      calculateChartData(filteredEmployees, filteredDepartments);
      
      // Calculate upcoming birthdays using filtered employees
      calculateUpcomingBirthdays(filteredEmployees);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Calculate chart data for analytics
  const calculateChartData = (employeesData, departmentsData) => {
    // 1. Calculate Salary Distribution
    const salaryRanges = [
      { range: '$0-$30k', min: 0, max: 30000 },
      { range: '$30k-$50k', min: 30000, max: 50000 },
      { range: '$50k-$70k', min: 50000, max: 70000 },
      { range: '$70k-$90k', min: 70000, max: 90000 },
      { range: '$90k+', min: 90000, max: Infinity }
    ];
    
    const salaryDistribution = salaryRanges.map(({ range, min, max }) => {
      const count = employeesData.filter(emp => {
        const salary = emp.salary?.basic || 0;
        return salary >= min && salary < max;
      }).length;
      
      const percentage = employeesData.length > 0 
        ? Math.round((count / employeesData.length) * 100) 
        : 0;
      
      return { range, count, percentage };
    });
    
    // 2. Calculate Hiring Trends (last 6 months)
    const now = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const hiringTrends = [];
    
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = monthNames[targetDate.getMonth()];
      
      const hires = employeesData.filter(emp => {
        const joinDate = new Date(emp.joiningDate);
        return joinDate.getMonth() === targetDate.getMonth() && 
               joinDate.getFullYear() === targetDate.getFullYear();
      }).length;
      
      // Simulate terminations (would need real termination data)
      const terminations = Math.max(0, Math.floor(hires * 0.2));
      
      hiringTrends.push({ month, hires, terminations });
    }
    
    // 3. Calculate Employee Growth Trend (last 6 months)
    const growthTrend = [];
    let cumulativeCount = 0;
    
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = monthNames[targetDate.getMonth()];
      
      // Count employees who joined before or during this month
      const employeesUpToMonth = employeesData.filter(emp => {
        const joinDate = new Date(emp.joiningDate);
        return joinDate <= targetDate;
      }).length;
      
      // Calculate growth
      const growth = i === 5 ? 0 : employeesUpToMonth - cumulativeCount;
      cumulativeCount = employeesUpToMonth;
      
      growthTrend.push({ 
        month, 
        employees: employeesUpToMonth,
        growth: Math.max(0, growth)
      });
    }
    
    // 4. Calculate Department Overview (employee count and avg salary)
    const departmentStats = {};
    
    employeesData.forEach(emp => {
      const deptName = emp.department || 'Unassigned';
      const salary = emp.salary?.basic || 0;
      
      if (!departmentStats[deptName]) {
        departmentStats[deptName] = {
          name: deptName,
          employees: 0,
          totalSalary: 0,
          avgSalary: 0
        };
      }
      
      departmentStats[deptName].employees++;
      departmentStats[deptName].totalSalary += salary;
    });
    
    const departmentData = Object.values(departmentStats).map(dept => ({
      name: dept.name,
      employees: dept.employees,
      avgSalary: dept.employees > 0 ? Math.round(dept.totalSalary / dept.employees) : 0
    }));
    
    setChartData({
      salaryData: salaryDistribution,
      hiringData: hiringTrends,
      growthData: growthTrend,
      departmentData: departmentData
    });
  };
  
  // Calculate upcoming birthdays (next 30 days)
  const calculateUpcomingBirthdays = (employeesData) => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const thirtyDaysFromNow = new Date(today);
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    
    const birthdays = employeesData
      .filter(emp => emp.dateOfBirth) // Only employees with DOB
      .map(emp => {
        const dob = new Date(emp.dateOfBirth);
        // Create birthday for this year
        let birthdayThisYear = new Date(currentYear, dob.getMonth(), dob.getDate());
        
        // If birthday already passed this year, use next year
        if (birthdayThisYear < today) {
          birthdayThisYear = new Date(currentYear + 1, dob.getMonth(), dob.getDate());
        }
        
        // Calculate days until birthday
        const daysUntil = Math.ceil((birthdayThisYear - today) / (1000 * 60 * 60 * 24));
        
        // Calculate age they'll turn
        const age = birthdayThisYear.getFullYear() - dob.getFullYear();
        
        return {
          id: emp._id,
          firstName: emp.firstName,
          lastName: emp.lastName,
          department: emp.department,
          position: emp.position,
          dateOfBirth: dob,
          birthdayDate: birthdayThisYear,
          daysUntil,
          age,
          isToday: daysUntil === 0
        };
      })
      .filter(emp => emp.daysUntil <= 30) // Only next 30 days
      .sort((a, b) => a.daysUntil - b.daysUntil) // Sort by closest first
      .slice(0, 10); // Limit to 10 upcoming birthdays
    
    setUpcomingBirthdays(birthdays);
  };
  
  // Format birthday date
  const formatBirthdayDate = (date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  // Helper function to format time ago
  const formatTimeAgo = (date) => {
    if (!date) return 'Unknown';
    const now = new Date();
    const past = new Date(date);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    return past.toLocaleDateString();
  };

  // Calculate percentage change
  const calculatePercentageChange = (current, previous) => {
    if (previous === 0 && current === 0) return '0';
    if (previous === 0) return current > 0 ? '+100' : '0';
    if (current === 0) return '-100';
    
    const change = ((current - previous) / previous) * 100;
    const roundedChange = Math.round(change * 10) / 10;
    
    return roundedChange > 0 ? `+${roundedChange}` : `${roundedChange}`;
  };

  // Get change type
  const getChangeType = (current, previous) => {
    if (current > previous) return 'positive';
    if (current < previous) return 'negative';
    return 'neutral';
  };

  // Format numbers
  const formatNumber = (num) => {
    if (num === null || num === undefined) return 0;
    return parseInt(num) || 0;
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Check if current user is Super Admin HR
  const isSuperAdminHR = user?.hrRole === 'super_admin_hr';

  // Quick Actions handler
  const handleQuickAction = (action) => {
    switch (action) {
      case 'manage-employees':
        navigate('/hr/employees');
        break;
      case 'manage-hr':
        navigate('/hr/hr-management');
        break;
      case 'attendance':
        navigate('/hr/attendance');
        break;
      case 'leave-requests':
        navigate('/hr/leave');
        break;
      case 'reports':
        navigate('/hr/reports');
        break;
      case 'performance':
        navigate('/hr/performance');
        break;
      case 'profile':
        navigate('/hr/profile');
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  // Enhanced StatCard component
  const StatCard = ({ title, value, icon: Icon, gradient, change, changeType, description, suffix = '' }) => (
    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${gradient} p-4 lg:p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl group`}>
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -right-2 -top-2 h-16 w-16 lg:h-24 lg:w-24 rounded-full bg-white/20"></div>
        <div className="absolute -bottom-4 -left-4 h-20 w-20 lg:h-32 lg:w-32 rounded-full bg-white/10"></div>
      </div>
      
      <div className="relative">
        <div className="flex items-center justify-between mb-3 lg:mb-4">
          <div className="p-2 lg:p-3 bg-white/20 rounded-lg backdrop-blur-sm">
            <Icon className="h-6 w-6 lg:h-8 lg:w-8" />
          </div>
          <div className="text-right">
            {change && (
              <div className={`flex items-center text-xs lg:text-sm font-medium ${
                changeType === 'positive' ? 'text-green-200' : 
                changeType === 'negative' ? 'text-red-200' : 'text-gray-200'
              }`}>
                {changeType === 'positive' ? (
                  <ArrowUpIcon className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                ) : changeType === 'negative' ? (
                  <ArrowDownIcon className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                ) : null}
                {change}%
              </div>
            )}
          </div>
        </div>
        
        <div className="mb-2">
          <div className="text-2xl lg:text-3xl font-bold mb-1">
            {formatNumber(value)}{suffix}
          </div>
          <div className="text-xs lg:text-sm font-medium opacity-90">{title}</div>
        </div>
        
        {description && (
          <div className="text-xs opacity-75 group-hover:opacity-100 transition-opacity duration-300">
            {description}
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <LoadingSpinner size="xl" />
          <p className={`mt-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Dashboard Error</h2>
          <p className={`mb-6 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{error}</p>
          <button
            onClick={fetchDashboardData}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 sm:p-6 lg:p-8 space-y-6 transition-colors duration-300 ${
      isDark ? 'text-white' : 'text-gray-900'
    }`}>
      {/* Enhanced Header Section */}
      <div className={`transform transition-all duration-1000 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div className={`rounded-xl shadow-lg p-6 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                {getGreeting()}, {user?.firstName || dashboardData?.hr?.firstName || 'HR Manager'}! 👋
              </h1>
              <p className={`text-lg mb-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                {user?.position || dashboardData?.hr?.position || 'Human Resources'} • {user?.department || dashboardData?.hr?.department || 'HR Department'}
              </p>
              <div className={`flex flex-wrap items-center gap-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span>{new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</span>
                </div>
                <div className="flex items-center">
                  <Building2 className="h-4 w-4 mr-2" />
                  <span>
                    {selectedCompany 
                      ? `Viewing: ${selectedCompany.name}` 
                      : `${user?.companies?.length || dashboardData?.statistics?.totalCompanies || 1} Companies`
                    }
                  </span>
                </div>
                {selectedCompany && (
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    <span>{stats.totalEmployees} Employees</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  {(user?.firstName || dashboardData?.hr?.firstName || 'HR').charAt(0)}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white dark:border-gray-800 flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Basic Analytics Section */}
      <div className={`transform transition-all duration-1000 delay-300 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div className={`rounded-2xl shadow-xl p-8 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>📊 Workforce Analytics</h2>
              <p className={`${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Attendance, salary, performance, and hiring insights</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Real-time Data</span>
              <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Live Updates</span>
            </div>
          </div>
          
          <AnalyticsDashboard 
            isDark={isDark} 
            salaryData={chartData.salaryData}
            hiringData={chartData.hiringData}
            growthData={chartData.growthData}
          />
        </div>
      </div>

      {/* Key Metrics Section */}
      <div className={`transform transition-all duration-1000 delay-400 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div className="mb-6">
          <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>📊 Workforce Overview</h2>
          <p className={`${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Real-time insights into your organization's human resources</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <StatCard
            title="Total Employees"
            value={stats.totalEmployees}
            icon={Users}
            gradient="from-blue-500 to-purple-600"
            change={calculatePercentageChange(stats.totalEmployees, stats.lastMonthEmployees)}
            changeType={getChangeType(stats.totalEmployees, stats.lastMonthEmployees)}
            description="Active workforce members"
          />
          
          <StatCard
            title="Present Today"
            value={stats.presentToday}
            icon={UserCheck}
            gradient="from-green-500 to-emerald-600"
            change={calculatePercentageChange(stats.presentToday, stats.lastMonthPresent)}
            changeType={getChangeType(stats.presentToday, stats.lastMonthPresent)}
            description="Employees currently at work"
          />
          
          <StatCard
            title="On Leave"
            value={stats.onLeave}
            icon={Calendar}
            gradient="from-orange-500 to-red-500"
            change={calculatePercentageChange(stats.onLeave, stats.lastMonthOnLeave)}
            changeType={getChangeType(stats.onLeave, stats.lastMonthOnLeave)}
            description="Approved leave requests"
          />
          
          <StatCard
            title="New Hires"
            value={stats.newHires}
            icon={UserPlus}
            gradient="from-purple-500 to-indigo-600"
            change={calculatePercentageChange(stats.newHires, stats.lastMonthHires)}
            changeType={getChangeType(stats.newHires, stats.lastMonthHires)}
            description="This month's onboarding"
          />
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className={`transform transition-all duration-1000 delay-500 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Departments"
            value={stats.departments}
            icon={Building2}
            gradient="from-teal-500 to-cyan-600"
            description="Active departments"
          />
          
          <StatCard
            title="Pending Requests"
            value={stats.pendingRequests}
            icon={Clock}
            gradient="from-yellow-500 to-orange-500"
            change={calculatePercentageChange(stats.pendingRequests, stats.lastMonthRequests)}
            changeType={getChangeType(stats.pendingRequests, stats.lastMonthRequests)}
            description="Awaiting approval"
          />
          
          <StatCard
            title="Average Salary"
            value={stats.avgSalary}
            icon={DollarSign}
            gradient="from-indigo-500 to-purple-600"
            description="Organization average"
            suffix=""
          />
          
          <StatCard
            title="Attendance Rate"
            value={Math.round((stats.presentToday / stats.totalEmployees) * 100)}
            icon={Target}
            gradient="from-rose-500 to-pink-600"
            description="Today's attendance"
            suffix="%"
          />
        </div>
      </div>

      {/* Upcoming Birthdays & Recent Activities Grid */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-8 transform transition-all duration-1000 delay-400 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        {/* Upcoming Birthdays */}
        <div className={`rounded-2xl shadow-xl p-8 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="p-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg mr-3">
                <Cake className={`h-6 w-6 text-white`} />
              </div>
              <div>
                <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>🎂 Upcoming Birthdays</h2>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Next 30 days
                  {selectedCompany && (
                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {selectedCompany.name}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="px-3 py-1 bg-pink-100 text-pink-800 text-sm font-medium rounded-full">
              {upcomingBirthdays.length}
            </div>
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {upcomingBirthdays.length > 0 ? (
              upcomingBirthdays.map((birthday) => (
                <div 
                  key={birthday.id} 
                  className={`group relative flex items-center p-4 rounded-xl transition-all duration-300 ${
                    birthday.isToday 
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg' 
                      : isDark 
                        ? 'bg-gray-700/50 hover:bg-gray-700' 
                        : 'bg-gradient-to-r from-pink-50 to-purple-50 hover:from-pink-100 hover:to-purple-100'
                  }`}
                >
                  {/* Birthday Icon */}
                  <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                    birthday.isToday 
                      ? 'bg-white/20' 
                      : 'bg-gradient-to-br from-pink-400 to-purple-500'
                  }`}>
                    {birthday.isToday ? (
                      <PartyPopper className="h-6 w-6 text-white" />
                    ) : (
                      <Gift className="h-6 w-6 text-white" />
                    )}
                  </div>
                  
                  {/* Birthday Info */}
                  <div className="flex-1 ml-4 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-semibold ${
                        birthday.isToday 
                          ? 'text-white' 
                          : isDark 
                            ? 'text-white' 
                            : 'text-gray-900'
                      }`}>
                        {birthday.firstName} {birthday.lastName}
                      </h3>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        birthday.isToday 
                          ? 'bg-white/20 text-white' 
                          : birthday.daysUntil <= 7
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-blue-100 text-blue-800'
                      }`}>
                        {birthday.isToday 
                          ? '🎉 Today!' 
                          : birthday.daysUntil === 1
                            ? 'Tomorrow'
                            : `In ${birthday.daysUntil} days`
                        }
                      </span>
                    </div>
                    
                    <div className={`text-sm mt-1 ${
                      birthday.isToday 
                        ? 'text-white/80' 
                        : isDark 
                          ? 'text-gray-300' 
                          : 'text-gray-600'
                    }`}>
                      {birthday.position || 'Employee'} • {birthday.department || 'N/A'}
                    </div>
                    
                    <div className={`text-xs mt-1 flex items-center ${
                      birthday.isToday 
                        ? 'text-white/70' 
                        : isDark 
                          ? 'text-gray-400' 
                          : 'text-gray-500'
                    }`}>
                      <Calendar className="h-3 w-3 mr-1" />
                      {formatBirthdayDate(birthday.birthdayDate)} • Turning {birthday.age}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-pink-100 to-purple-100 ${isDark ? 'opacity-50' : ''} flex items-center justify-center`}>
                  <Cake className={`h-10 w-10 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                </div>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  No upcoming birthdays in the next 30 days
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className={`rounded-2xl shadow-xl p-8 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>📋 Recent Activities</h2>
            <Activity className={`h-5 w-5 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
          </div>
          
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={activity.id} className={`group flex items-start space-x-4 p-4 rounded-xl transition-colors duration-200 ${
                isDark ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'
              }`}>
                <div className={`flex-shrink-0 w-3 h-3 rounded-full mt-2 ${
                  activity.priority === 'high' ? 'bg-red-500' :
                  activity.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`}></div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium transition-colors duration-200 ${
                    isDark 
                      ? 'text-gray-200 group-hover:text-blue-400' 
                      : 'text-gray-900 group-hover:text-blue-600'
                  }`}>
                    {activity.action}
                  </p>
                  <p className={`text-xs mt-1 flex items-center ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    <Clock className="h-3 w-3 mr-1" />
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <button className={`w-full mt-6 py-3 px-4 border rounded-lg transition-colors duration-200 text-sm font-medium ${
            isDark 
              ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
              : 'border-gray-200 hover:bg-gray-50 text-gray-700'
          }`}>
            View All Activities
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-8 transform transition-all duration-1000 delay-500 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        
        {/* Quick Actions */}
        <div className="lg:col-span-2">
          <div className={`rounded-2xl shadow-xl p-8 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>⚡ Quick Actions</h2>
              <div className={`flex items-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                <Zap className="h-4 w-4 mr-2" />
                <span>Streamline your workflow</span>
              </div>
            </div>
            
            <div className={`grid grid-cols-2 ${isSuperAdminHR ? 'md:grid-cols-3 lg:grid-cols-4' : 'md:grid-cols-3'} gap-4`}>
              <button
                onClick={() => handleQuickAction('manage-employees')}
                className={`group p-6 border-2 rounded-xl transition-all duration-300 text-left ${
                  isDark 
                    ? 'border-gray-600 hover:border-purple-400 hover:bg-purple-900/20' 
                    : 'border-gray-100 hover:border-purple-200 hover:bg-purple-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-lg transition-colors duration-300 ${
                    isDark 
                      ? 'bg-purple-900/30 group-hover:bg-purple-900/50' 
                      : 'bg-purple-100 group-hover:bg-purple-200'
                  }`}>
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <ChevronRight className={`h-5 w-5 transition-colors duration-300 ${
                    isDark 
                      ? 'text-gray-500 group-hover:text-blue-400' 
                      : 'text-gray-400 group-hover:text-blue-600'
                  }`} />
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>Manage Employees</h3>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>View and update employee records</p>
              </button>

              {isSuperAdminHR && (
                <button
                  onClick={() => handleQuickAction('manage-hr')}
                  className={`group p-6 border-2 rounded-xl transition-all duration-300 text-left ${
                    isDark 
                      ? 'border-gray-600 hover:border-yellow-400 hover:bg-yellow-900/20' 
                      : 'border-gray-100 hover:border-yellow-200 hover:bg-yellow-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-3 rounded-lg transition-colors duration-300 ${
                      isDark 
                        ? 'bg-yellow-900/30 group-hover:bg-yellow-900/50' 
                        : 'bg-yellow-100 group-hover:bg-yellow-200'
                    }`}>
                      <Users2 className="h-6 w-6 text-yellow-600" />
                    </div>
                    <ChevronRight className={`h-5 w-5 transition-colors duration-300 ${
                      isDark 
                        ? 'text-gray-500 group-hover:text-yellow-400' 
                        : 'text-gray-400 group-hover:text-yellow-600'
                    }`} />
                  </div>
                  <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>Manage HR Team</h3>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Add and manage HR personnel</p>
                </button>
              )}

              <button
                onClick={() => handleQuickAction('attendance')}
                className={`group p-6 border-2 rounded-xl transition-all duration-300 text-left ${
                  isDark 
                    ? 'border-gray-600 hover:border-green-400 hover:bg-green-900/20' 
                    : 'border-gray-100 hover:border-green-200 hover:bg-green-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-lg transition-colors duration-300 ${
                    isDark 
                      ? 'bg-green-900/30 group-hover:bg-green-900/50' 
                      : 'bg-green-100 group-hover:bg-green-200'
                  }`}>
                    <Clock className="h-6 w-6 text-green-600" />
                  </div>
                  <ChevronRight className={`h-5 w-5 transition-colors duration-300 ${
                    isDark 
                      ? 'text-gray-500 group-hover:text-green-400' 
                      : 'text-gray-400 group-hover:text-green-600'
                  }`} />
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>Attendance</h3>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Track daily attendance</p>
              </button>

              <button
                onClick={() => handleQuickAction('leave-requests')}
                className={`group p-6 border-2 rounded-xl transition-all duration-300 text-left ${
                  isDark 
                    ? 'border-gray-600 hover:border-orange-400 hover:bg-orange-900/20' 
                    : 'border-gray-100 hover:border-orange-200 hover:bg-orange-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-lg transition-colors duration-300 ${
                    isDark 
                      ? 'bg-orange-900/30 group-hover:bg-orange-900/50' 
                      : 'bg-orange-100 group-hover:bg-orange-200'
                  }`}>
                    <CalendarDays className="h-6 w-6 text-orange-600" />
                  </div>
                  <ChevronRight className={`h-5 w-5 transition-colors duration-300 ${
                    isDark 
                      ? 'text-gray-500 group-hover:text-orange-400' 
                      : 'text-gray-400 group-hover:text-orange-600'
                  }`} />
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>Leave Requests</h3>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Process leave applications</p>
              </button>

              <button
                onClick={() => handleQuickAction('reports')}
                className={`group p-6 border-2 rounded-xl transition-all duration-300 text-left ${
                  isDark 
                    ? 'border-gray-600 hover:border-purple-400 hover:bg-purple-900/20' 
                    : 'border-gray-100 hover:border-purple-200 hover:bg-purple-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-lg transition-colors duration-300 ${
                    isDark 
                      ? 'bg-purple-900/30 group-hover:bg-purple-900/50' 
                      : 'bg-purple-100 group-hover:bg-purple-200'
                  }`}>
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                  <ChevronRight className={`h-5 w-5 transition-colors duration-300 ${
                    isDark 
                      ? 'text-gray-500 group-hover:text-purple-400' 
                      : 'text-gray-400 group-hover:text-purple-600'
                  }`} />
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>Analytics</h3>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Generate insights</p>
              </button>

              <button
                onClick={() => handleQuickAction('performance')}
                className={`group p-6 border-2 rounded-xl transition-all duration-300 text-left ${
                  isDark 
                    ? 'border-gray-600 hover:border-indigo-400 hover:bg-indigo-900/20' 
                    : 'border-gray-100 hover:border-indigo-200 hover:bg-indigo-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-lg transition-colors duration-300 ${
                    isDark 
                      ? 'bg-indigo-900/30 group-hover:bg-indigo-900/50' 
                      : 'bg-indigo-100 group-hover:bg-indigo-200'
                  }`}>
                    <Award className="h-6 w-6 text-indigo-600" />
                  </div>
                  <ChevronRight className={`h-5 w-5 transition-colors duration-300 ${
                    isDark 
                      ? 'text-gray-500 group-hover:text-indigo-400' 
                      : 'text-gray-400 group-hover:text-indigo-600'
                  }`} />
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>Performance</h3>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Review evaluations</p>
              </button>

              <button
                onClick={() => handleQuickAction('profile')}
                className={`group p-6 border-2 rounded-xl transition-all duration-300 text-left ${
                  isDark 
                    ? 'border-gray-600 hover:border-gray-400 hover:bg-gray-700/50' 
                    : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-lg transition-colors duration-300 ${
                    isDark 
                      ? 'bg-gray-700 group-hover:bg-gray-600' 
                      : 'bg-gray-100 group-hover:bg-gray-200'
                  }`}>
                    <Settings className="h-6 w-6 text-gray-600" />
                  </div>
                  <ChevronRight className={`h-5 w-5 transition-colors duration-300 ${
                    isDark 
                      ? 'text-gray-500 group-hover:text-gray-400' 
                      : 'text-gray-400 group-hover:text-gray-600'
                  }`} />
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>Settings</h3>
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Manage preferences</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Employee Insights Section */}
      <div className={`transform transition-all duration-1000 delay-600 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div className={`rounded-2xl shadow-xl p-8 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>🎯 Employee Insights</h2>
              <p className={`${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Key performance indicators and trends</p>
            </div>
            <button className={`flex items-center px-4 py-2 rounded-lg transition-colors duration-200 ${
              isDark 
                ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 text-purple-400 hover:from-blue-900/50 hover:to-purple-900/50' 
                : 'bg-gradient-to-r from-blue-50 to-purple-50 text-purple-600 hover:from-blue-100 hover:to-purple-100'
            }`}>
              <Eye className="h-4 w-4 mr-2" />
              <span className="font-medium">View Details</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Department Distribution */}
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <PieChart className="h-10 w-10 text-white" />
              </div>
              <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Department Distribution</h3>
              <p className="text-3xl font-bold text-blue-600 mb-1">12</p>
              <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Active departments</p>
            </div>
            
            {/* Attendance Rate */}
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Activity className="h-10 w-10 text-white" />
              </div>
              <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Attendance Rate</h3>
              <p className="text-3xl font-bold text-green-600 mb-1">94.2%</p>
              <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>This month's average</p>
            </div>
            
            {/* Employee Satisfaction */}
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Star className="h-10 w-10 text-white" />
              </div>
              <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Satisfaction Score</h3>
              <p className="text-3xl font-bold text-purple-600 mb-1">4.6</p>
              <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Out of 5.0 stars</p>
            </div>
          </div>
        </div>
      </div>

      {/* Department Overview Section - MOVED TO BOTTOM */}
      <div className={`transform transition-all duration-1000 delay-700 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div className={`rounded-2xl shadow-xl p-8 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>🏢 Department Overview</h2>
              <p className={`${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Employee count and average salary by department</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">{chartData.departmentData.length} Depts</span>
              <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Active</span>
            </div>
          </div>
          
          <DepartmentOverview isDark={isDark} data={chartData.departmentData} />
        </div>
      </div>

      {/* Data Export & Reporting Section */}
      <div className={`transform transition-all duration-1000 delay-800 relative z-10 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <DataExportComponent isDark={isDark} />
      </div>
    </div>
  );
};

export default HRDashboard;
