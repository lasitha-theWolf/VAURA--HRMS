import React, { useState, useEffect } from 'react';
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
  ScatterChart,
  Scatter,
  ComposedChart,
  FunnelChart,
  Funnel,
  Sector
} from 'recharts';

// Custom components to replace Tremor
const ChartCard = ({ children, isDark, className = '' }) => (
  <div className={`rounded-xl shadow-lg border p-6 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} ${className}`}>
    {children}
  </div>
);

const ChartTitle = ({ children, isDark, className = '' }) => (
  <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'} ${className}`}>
    {children}
  </h3>
);

const ChartText = ({ children, isDark, className = '' }) => (
  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} ${className}`}>
    {children}
  </p>
);

const Metric = ({ children, isDark, className = '' }) => (
  <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} ${className}`}>
    {children}
  </div>
);

const TabGroup = ({ children }) => <div className="space-y-6">{children}</div>;

const TabList = ({ children, className = '' }) => (
  <div className={`flex space-x-1 border-b ${className}`}>
    {children}
  </div>
);

const Tab = ({ children, isActive, onClick, isDark }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${
      isActive
        ? isDark
          ? 'bg-blue-600 text-white border-b-2 border-blue-600'
          : 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
        : isDark
        ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
    }`}
  >
    {children}
  </button>
);

const TabPanels = ({ children }) => <div>{children}</div>;

const TabPanel = ({ children, isActive }) => (
  isActive ? <div className="mt-6">{children}</div> : null
);

// Advanced analytics data
const realTimeData = [
  { time: '09:00', activeUsers: 45, systemLoad: 65, responseTime: 120 },
  { time: '10:00', activeUsers: 78, systemLoad: 72, responseTime: 135 },
  { time: '11:00', activeUsers: 92, systemLoad: 85, responseTime: 150 },
  { time: '12:00', activeUsers: 85, systemLoad: 78, responseTime: 140 },
  { time: '13:00', activeUsers: 95, systemLoad: 88, responseTime: 160 },
  { time: '14:00', activeUsers: 88, systemLoad: 82, responseTime: 145 },
  { time: '15:00', activeUsers: 102, systemLoad: 90, responseTime: 170 },
  { time: '16:00', activeUsers: 95, systemLoad: 85, responseTime: 155 },
];

const employeeSatisfaction = [
  { category: 'Work-Life Balance', score: 4.2, responses: 145 },
  { category: 'Career Growth', score: 3.8, responses: 145 },
  { category: 'Compensation', score: 3.9, responses: 145 },
  { category: 'Management', score: 4.1, responses: 145 },
  { category: 'Company Culture', score: 4.4, responses: 145 },
  { category: 'Benefits', score: 4.0, responses: 145 },
];

const recruitmentFunnel = [
  { name: 'Applications', value: 1000, fill: '#3b82f6' },
  { name: 'Screening', value: 800, fill: '#10b981' },
  { name: 'Interviews', value: 400, fill: '#f59e0b' },
  { name: 'Offers', value: 100, fill: '#ef4444' },
  { name: 'Hired', value: 80, fill: '#8b5cf6' },
];

const departmentBudget = [
  { name: 'Engineering', budget: 2500000, spent: 2100000, remaining: 400000 },
  { name: 'Marketing', budget: 800000, spent: 720000, remaining: 80000 },
  { name: 'Sales', budget: 1200000, spent: 1100000, remaining: 100000 },
  { name: 'HR', budget: 400000, spent: 350000, remaining: 50000 },
  { name: 'Finance', budget: 600000, spent: 580000, remaining: 20000 },
  { name: 'Operations', budget: 900000, spent: 850000, remaining: 50000 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export const RealTimeMetrics = ({ isDark }) => {
  const [currentData, setCurrentData] = useState(realTimeData[realTimeData.length - 1]);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomChange = Math.floor(Math.random() * 20) - 10;
      setCurrentData(prev => ({
        ...prev,
        activeUsers: Math.max(0, prev.activeUsers + randomChange),
        systemLoad: Math.max(0, Math.min(100, prev.systemLoad + (Math.random() * 10 - 5))),
        responseTime: Math.max(50, prev.responseTime + (Math.random() * 20 - 10))
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <ChartCard isDark={isDark}>
      <ChartTitle isDark={isDark}>Real-Time System Metrics</ChartTitle>
      <ChartText isDark={isDark}>Live system performance and user activity</ChartText>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="text-center">
          <Metric isDark={isDark}>{currentData.activeUsers}</Metric>
          <ChartText isDark={isDark}>Active Users</ChartText>
        </div>
        <div className="text-center">
          <Metric isDark={isDark}>{currentData.systemLoad.toFixed(1)}%</Metric>
          <ChartText isDark={isDark}>System Load</ChartText>
        </div>
        <div className="text-center">
          <Metric isDark={isDark}>{currentData.responseTime}ms</Metric>
          <ChartText isDark={isDark}>Response Time</ChartText>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={realTimeData}>
          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
          <XAxis dataKey="time" stroke={isDark ? '#9ca3af' : '#6b7280'} />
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
          <Area type="monotone" dataKey="activeUsers" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
          <Line type="monotone" dataKey="systemLoad" stroke="#10b981" strokeWidth={2} />
          <Line type="monotone" dataKey="responseTime" stroke="#ef4444" strokeWidth={2} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export const EmployeeSatisfactionChart = ({ isDark }) => (
  <ChartCard isDark={isDark}>
    <ChartTitle isDark={isDark}>Employee Satisfaction Survey</ChartTitle>
    <ChartText isDark={isDark}>Average scores across different categories</ChartText>
    
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={employeeSatisfaction} layout="horizontal">
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
        <XAxis type="number" domain={[0, 5]} stroke={isDark ? '#9ca3af' : '#6b7280'} />
        <YAxis dataKey="category" type="category" stroke={isDark ? '#9ca3af' : '#6b7280'} width={120} />
        <Tooltip 
          contentStyle={{
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            borderRadius: '8px',
            color: isDark ? '#ffffff' : '#000000'
          }}
        />
        <Bar dataKey="score" fill="#3b82f6" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const RecruitmentFunnelChart = ({ isDark }) => (
  <ChartCard isDark={isDark}>
    <ChartTitle isDark={isDark}>Recruitment Funnel</ChartTitle>
    <ChartText isDark={isDark}>Candidate progression through hiring stages</ChartText>
    
    <ResponsiveContainer width="100%" height={300}>
      <FunnelChart>
        <Tooltip 
          contentStyle={{
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
            borderRadius: '8px',
            color: isDark ? '#ffffff' : '#000000'
          }}
        />
        <Funnel
          dataKey="value"
          data={recruitmentFunnel}
          isAnimationActive
        />
      </FunnelChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const BudgetAllocationChart = ({ isDark }) => (
  <ChartCard isDark={isDark}>
    <ChartTitle isDark={isDark}>Department Budget Allocation</ChartTitle>
    <ChartText isDark={isDark}>Budget vs actual spending by department</ChartText>
    
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={departmentBudget}>
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
        <XAxis dataKey="name" stroke={isDark ? '#9ca3af' : '#6b7280'} angle={-45} textAnchor="end" height={80} />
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
        <Bar dataKey="budget" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="spent" fill="#10b981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const PerformanceHeatmap = ({ isDark }) => {
  const heatmapData = [
    { employee: 'Alice Johnson', productivity: 85, quality: 92, teamwork: 88, attendance: 95 },
    { employee: 'Bob Smith', productivity: 78, quality: 85, teamwork: 90, attendance: 88 },
    { employee: 'Carol Davis', productivity: 92, quality: 88, teamwork: 85, attendance: 92 },
    { employee: 'David Wilson', productivity: 88, quality: 90, teamwork: 92, attendance: 90 },
    { employee: 'Eva Brown', productivity: 95, quality: 95, teamwork: 88, attendance: 95 },
  ];

  return (
    <ChartCard isDark={isDark}>
      <ChartTitle isDark={isDark}>Employee Performance Heatmap</ChartTitle>
      <ChartText isDark={isDark}>Multi-dimensional performance analysis</ChartText>
      
      <div className="mt-6 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className={`border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <th className={`text-left py-2 px-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Employee</th>
              <th className={`text-center py-2 px-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Productivity</th>
              <th className={`text-center py-2 px-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Quality</th>
              <th className={`text-center py-2 px-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Teamwork</th>
              <th className={`text-center py-2 px-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Attendance</th>
            </tr>
          </thead>
          <tbody>
            {heatmapData.map((row, index) => (
              <tr key={index} className={`border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <td className={`py-2 px-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>{row.employee}</td>
                <td className="py-2 px-4">
                  <div className="flex items-center justify-center">
                    <div 
                      className="w-16 h-6 rounded"
                      style={{
                        backgroundColor: `rgba(59, 130, 246, ${row.productivity / 100})`,
                        border: '1px solid #e5e7eb'
                      }}
                    />
                    <span className={`ml-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {row.productivity}%
                    </span>
                  </div>
                </td>
                <td className="py-2 px-4">
                  <div className="flex items-center justify-center">
                    <div 
                      className="w-16 h-6 rounded"
                      style={{
                        backgroundColor: `rgba(16, 185, 129, ${row.quality / 100})`,
                        border: '1px solid #e5e7eb'
                      }}
                    />
                    <span className={`ml-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {row.quality}%
                    </span>
                  </div>
                </td>
                <td className="py-2 px-4">
                  <div className="flex items-center justify-center">
                    <div 
                      className="w-16 h-6 rounded"
                      style={{
                        backgroundColor: `rgba(245, 158, 11, ${row.teamwork / 100})`,
                        border: '1px solid #e5e7eb'
                      }}
                    />
                    <span className={`ml-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {row.teamwork}%
                    </span>
                  </div>
                </td>
                <td className="py-2 px-4">
                  <div className="flex items-center justify-center">
                    <div 
                      className="w-16 h-6 rounded"
                      style={{
                        backgroundColor: `rgba(139, 92, 246, ${row.attendance / 100})`,
                        border: '1px solid #e5e7eb'
                      }}
                    />
                    <span className={`ml-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {row.attendance}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
};

export const AdvancedAnalyticsDashboard = ({ isDark }) => {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    { name: 'Real-Time Metrics', component: <RealTimeMetrics isDark={isDark} /> },
    { name: 'Employee Satisfaction', component: <EmployeeSatisfactionChart isDark={isDark} /> },
    { name: 'Recruitment', component: <RecruitmentFunnelChart isDark={isDark} /> },
    { name: 'Budget Analysis', component: <BudgetAllocationChart isDark={isDark} /> },
    { name: 'Performance', component: <PerformanceHeatmap isDark={isDark} /> },
  ];

  return (
    <div className="space-y-6">
      <TabGroup>
        <TabList className={`mt-8 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          {tabs.map((tab, index) => (
            <Tab
              key={index}
              isActive={activeTab === index}
              onClick={() => setActiveTab(index)}
              isDark={isDark}
            >
              {tab.name}
            </Tab>
          ))}
        </TabList>
        <TabPanels>
          {tabs.map((tab, index) => (
            <TabPanel key={index} isActive={activeTab === index}>
              {tab.component}
            </TabPanel>
          ))}
        </TabPanels>
      </TabGroup>
    </div>
  );
}; 