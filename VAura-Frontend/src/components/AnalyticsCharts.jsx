import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart
} from 'recharts';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

// Sample data for charts
const attendanceData = [
  { date: '2024-01-01', present: 120, absent: 15, late: 8, onLeave: 12 },
  { date: '2024-01-02', present: 125, absent: 10, late: 5, onLeave: 15 },
  { date: '2024-01-03', present: 118, absent: 18, late: 7, onLeave: 12 },
  { date: '2024-01-04', present: 130, absent: 8, late: 4, onLeave: 13 },
  { date: '2024-01-05', present: 122, absent: 13, late: 6, onLeave: 14 },
  { date: '2024-01-06', present: 115, absent: 20, late: 8, onLeave: 12 },
  { date: '2024-01-07', present: 128, absent: 9, late: 3, onLeave: 15 },
];

const departmentData = [
  { name: 'Engineering', employees: 45, avgSalary: 85000, satisfaction: 4.2 },
  { name: 'Marketing', employees: 28, avgSalary: 72000, satisfaction: 4.5 },
  { name: 'Sales', employees: 35, avgSalary: 78000, satisfaction: 4.1 },
  { name: 'HR', employees: 12, avgSalary: 65000, satisfaction: 4.3 },
  { name: 'Finance', employees: 18, avgSalary: 75000, satisfaction: 4.0 },
  { name: 'Operations', employees: 22, avgSalary: 68000, satisfaction: 4.4 },
];

const salaryDistribution = [
  { range: '30k-50k', count: 25, percentage: 17 },
  { range: '50k-70k', count: 45, percentage: 31 },
  { range: '70k-90k', count: 38, percentage: 26 },
  { range: '90k-110k', count: 22, percentage: 15 },
  { range: '110k+', count: 15, percentage: 11 },
];

const performanceData = [
  { name: 'Communication', score: 85 },
  { name: 'Leadership', score: 78 },
  { name: 'Problem Solving', score: 92 },
  { name: 'Teamwork', score: 88 },
  { name: 'Technical Skills', score: 90 },
  { name: 'Innovation', score: 82 },
];

const monthlyHires = [
  { month: 'Jan', hires: 8, terminations: 3 },
  { month: 'Feb', hires: 12, terminations: 2 },
  { month: 'Mar', hires: 15, terminations: 4 },
  { month: 'Apr', hires: 10, terminations: 1 },
  { month: 'May', hires: 18, terminations: 5 },
  { month: 'Jun', hires: 14, terminations: 3 },
];

const leaveData = [
  { type: 'Vacation', count: 45, percentage: 35 },
  { type: 'Sick Leave', count: 28, percentage: 22 },
  { type: 'Personal', count: 18, percentage: 14 },
  { type: 'Maternity', count: 12, percentage: 9 },
  { type: 'Paternity', count: 8, percentage: 6 },
  { type: 'Other', count: 18, percentage: 14 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

// Custom Card component to replace Tremor Card
const ChartCard = ({ children, isDark, className = '' }) => (
  <div className={`rounded-xl shadow-lg border p-6 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} ${className}`}>
    {children}
  </div>
);

// Custom Title component
const ChartTitle = ({ children, isDark, className = '' }) => (
  <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'} ${className}`}>
    {children}
  </h3>
);

// Custom Text component
const ChartText = ({ children, isDark, className = '' }) => (
  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} ${className}`}>
    {children}
  </p>
);

export const AttendanceChart = ({ isDark }) => (
  <ChartCard isDark={isDark}>
    <ChartTitle isDark={isDark}>Daily Attendance Overview</ChartTitle>
    <ChartText isDark={isDark}>Last 7 days attendance tracking</ChartText>
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={attendanceData}>
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
        <XAxis 
          dataKey="date" 
          stroke={isDark ? '#9ca3af' : '#6b7280'}
          tickFormatter={(value) => format(new Date(value), 'MMM dd')}
        />
        <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} />
        <Tooltip 
          contentStyle={{
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            borderRadius: '8px',
            color: isDark ? '#ffffff' : '#000000'
          }}
        />
        <Legend />
        <Area type="monotone" dataKey="present" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
        <Area type="monotone" dataKey="onLeave" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
        <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} />
        <Line type="monotone" dataKey="late" stroke="#8b5cf6" strokeWidth={2} />
      </ComposedChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const DepartmentChart = ({ isDark, data }) => {
  const displayData = data && data.length > 0 ? data : departmentData;
  
  return (
    <ChartCard isDark={isDark}>
      <ChartTitle isDark={isDark}>Department Overview</ChartTitle>
      <ChartText isDark={isDark}>Employee count and average salary by department</ChartText>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={displayData}>
          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
          <XAxis 
            dataKey="name" 
            stroke={isDark ? '#9ca3af' : '#6b7280'}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} />
          <Tooltip 
            contentStyle={{
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
              borderRadius: '8px',
              color: isDark ? '#ffffff' : '#000000'
            }}
          />
          <Legend />
          <Bar dataKey="employees" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="avgSalary" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export const SalaryDistributionChart = ({ isDark, data }) => {
  const displayData = data && data.length > 0 ? data : salaryDistribution;
  
  return (
    <ChartCard isDark={isDark}>
      <ChartTitle isDark={isDark}>Salary Distribution</ChartTitle>
      <ChartText isDark={isDark}>Employee count by salary range</ChartText>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={displayData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ range, percentage }) => `${range}: ${percentage}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="count"
          >
            {displayData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
              borderRadius: '8px',
              color: isDark ? '#ffffff' : '#000000'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export const PerformanceRadarChart = ({ isDark }) => (
  <ChartCard isDark={isDark}>
    <ChartTitle isDark={isDark}>Performance Metrics</ChartTitle>
    <ChartText isDark={isDark}>Average performance scores across competencies</ChartText>
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={performanceData}>
        <PolarGrid stroke={isDark ? '#374151' : '#e5e7eb'} />
        <PolarAngleAxis 
          dataKey="name" 
          tick={{ fill: isDark ? '#9ca3af' : '#6b7280' }}
        />
        <PolarRadiusAxis 
          angle={90} 
          domain={[0, 100]} 
          tick={{ fill: isDark ? '#9ca3af' : '#6b7280' }}
        />
        <Radar
          name="Performance Score"
          dataKey="score"
          stroke="#3b82f6"
          fill="#3b82f6"
          fillOpacity={0.3}
        />
        <Tooltip 
          contentStyle={{
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            borderRadius: '8px',
            color: isDark ? '#ffffff' : '#000000'
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const HiringTrendsChart = ({ isDark, data }) => {
  const displayData = data && data.length > 0 ? data : monthlyHires;
  
  return (
    <ChartCard isDark={isDark}>
      <ChartTitle isDark={isDark}>Hiring Trends</ChartTitle>
      <ChartText isDark={isDark}>Monthly hiring vs terminations</ChartText>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={displayData}>
          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
          <XAxis dataKey="month" stroke={isDark ? '#9ca3af' : '#6b7280'} />
          <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} />
          <Tooltip 
            contentStyle={{
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
              borderRadius: '8px',
              color: isDark ? '#ffffff' : '#000000'
            }}
          />
          <Legend />
          <Bar dataKey="hires" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="terminations" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export const LeaveTypeChart = ({ isDark }) => (
  <ChartCard isDark={isDark}>
    <ChartTitle isDark={isDark}>Leave Type Distribution</ChartTitle>
    <ChartText isDark={isDark}>Current month leave requests by type</ChartText>
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={leaveData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ type, percentage }) => `${type}: ${percentage}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="count"
        >
          {leaveData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip 
          contentStyle={{
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            borderRadius: '8px',
            color: isDark ? '#ffffff' : '#000000'
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const EmployeeGrowthChart = ({ isDark, data }) => {
  const growthData = data && data.length > 0 ? data : [
    { month: 'Jan', employees: 120, growth: 5 },
    { month: 'Feb', employees: 132, growth: 10 },
    { month: 'Mar', employees: 147, growth: 11 },
    { month: 'Apr', employees: 157, growth: 7 },
    { month: 'May', employees: 175, growth: 11 },
    { month: 'Jun', employees: 189, growth: 8 },
  ];

  return (
    <ChartCard isDark={isDark}>
      <ChartTitle isDark={isDark}>Employee Growth Trend</ChartTitle>
      <ChartText isDark={isDark}>Monthly employee count and growth rate</ChartText>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={growthData}>
          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
          <XAxis dataKey="month" stroke={isDark ? '#9ca3af' : '#6b7280'} />
          <YAxis yAxisId="left" stroke={isDark ? '#9ca3af' : '#6b7280'} />
          <YAxis yAxisId="right" orientation="right" stroke={isDark ? '#9ca3af' : '#6b7280'} />
          <Tooltip 
            contentStyle={{
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
              borderRadius: '8px',
              color: isDark ? '#ffffff' : '#000000'
            }}
          />
          <Legend />
          <Bar yAxisId="left" dataKey="employees" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Line yAxisId="right" type="monotone" dataKey="growth" stroke="#10b981" strokeWidth={2} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export const AnalyticsDashboard = ({ isDark, salaryData, hiringData, growthData }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AttendanceChart isDark={isDark} />
        <SalaryDistributionChart isDark={isDark} data={salaryData} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PerformanceRadarChart isDark={isDark} />
        <LeaveTypeChart isDark={isDark} />
        <HiringTrendsChart isDark={isDark} data={hiringData} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EmployeeGrowthChart isDark={isDark} data={growthData} />
      </div>
    </div>
  );
};

export const DepartmentOverview = ({ isDark, data }) => {
  return (
    <div className="space-y-6">
      <DepartmentChart isDark={isDark} data={data} />
    </div>
  );
}; 