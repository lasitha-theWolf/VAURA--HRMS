import React, { useState } from 'react';
import { 
  Users, 
  BarChart3, 
  Calendar, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  CheckCircle, 
  AlertCircle,
  UserPlus,
  FileText,
  Building2,
  Shield,
  Activity,
  Target,
  PieChart,
  Briefcase,
  GraduationCap,
  Heart,
  Zap,
  Star,
  ArrowRight,
  Play,
  Pause
} from 'lucide-react';

const DemoShowcase = ({ isDark }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isPlaying, setIsPlaying] = useState(false);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'payroll', label: 'Payroll', icon: DollarSign },
    { id: 'performance', label: 'Performance', icon: Target },
    { id: 'recruitment', label: 'Recruitment', icon: UserPlus }
  ];

  const demoData = {
    dashboard: {
      title: "HR Dashboard",
      description: "Real-time analytics and insights",
      stats: [
        { label: "Total Employees", value: "1,247", change: "+12%", positive: true },
        { label: "Active Projects", value: "23", change: "+5%", positive: true },
        { label: "Leave Requests", value: "8", change: "-3%", positive: false },
        { label: "Performance Score", value: "94%", change: "+2%", positive: true }
      ],
      chart: "📊"
    },
    employees: {
      title: "Employee Management",
      description: "Comprehensive employee database",
      stats: [
        { label: "Full-time", value: "892", change: "+8%", positive: true },
        { label: "Part-time", value: "234", change: "+15%", positive: true },
        { label: "Contractors", value: "121", change: "-2%", positive: false },
        { label: "Departments", value: "12", change: "0%", positive: true }
      ],
      chart: "👥"
    },
    attendance: {
      title: "Attendance Tracking",
      description: "Real-time attendance monitoring",
      stats: [
        { label: "Present Today", value: "1,156", change: "91%", positive: true },
        { label: "On Leave", value: "67", change: "5%", positive: true },
        { label: "Late Arrivals", value: "24", change: "2%", positive: false },
        { label: "Overtime Hours", value: "156", change: "+18%", positive: true }
      ],
      chart: "⏰"
    },
    payroll: {
      title: "Payroll Management",
      description: "Automated payroll processing",
      stats: [
        { label: "Total Payroll", value: "$2.4M", change: "+6%", positive: true },
        { label: "Benefits Cost", value: "$180K", change: "+3%", positive: true },
        { label: "Tax Deductions", value: "$420K", change: "+4%", positive: true },
        { label: "Processing Time", value: "2.3h", change: "-15%", positive: true }
      ],
      chart: "💰"
    },
    performance: {
      title: "Performance Management",
      description: "360-degree performance tracking",
      stats: [
        { label: "High Performers", value: "234", change: "+12%", positive: true },
        { label: "Avg. Rating", value: "4.2/5", change: "+0.3", positive: true },
        { label: "Goals Met", value: "89%", change: "+5%", positive: true },
        { label: "Reviews Due", value: "23", change: "-8", positive: true }
      ],
      chart: "🎯"
    },
    recruitment: {
      title: "Recruitment Pipeline",
      description: "End-to-end hiring process",
      stats: [
        { label: "Active Jobs", value: "15", change: "+3", positive: true },
        { label: "Candidates", value: "89", change: "+12", positive: true },
        { label: "Interviews", value: "23", change: "+5", positive: true },
        { label: "Hired This Month", value: "12", change: "+2", positive: true }
      ],
      chart: "🎯"
    }
  };

  const currentDemo = demoData[activeTab];

  return (
    <div className={`rounded-2xl border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-xl overflow-hidden`}>
      {/* Header */}
      <div className={`p-6 border-b ${isDark ? 'border-gray-800 bg-gray-800/50' : 'border-gray-200 bg-gray-50'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <span className="text-sm text-gray-500">Live Demo</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={`border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? `${isDark ? 'text-blue-400 border-b-2 border-blue-400' : 'text-blue-600 border-b-2 border-blue-600'}`
                    : `${isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-900'}`
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="mb-6">
          <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {currentDemo.title}
          </h3>
          <p className={`${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            {currentDemo.description}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {currentDemo.stats.map((stat, index) => (
            <div
              key={index}
              className={`p-4 rounded-xl border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'} hover:shadow-md transition-all duration-300 transform hover:scale-105`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {stat.label}
                </span>
                <div className={`flex items-center text-xs ${
                  stat.positive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {stat.positive ? <TrendingUp className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                  {stat.change}
                </div>
              </div>
              <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Chart Placeholder */}
        <div className={`p-6 rounded-xl border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'} text-center`}>
          <div className="text-4xl mb-2">{currentDemo.chart}</div>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Interactive {activeTab} visualization
          </p>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 flex space-x-3">
          <button className={`flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2`}>
            <span>Explore Feature</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button className={`px-4 py-2 border ${isDark ? 'border-gray-600 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-50'} rounded-lg transition-colors`}>
            <Star className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoShowcase; 