import React, { useState } from 'react';
import { Download, FileText, BarChart3, PieChart, TrendingUp, Calendar, Users, DollarSign } from 'lucide-react';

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

const Button = ({ children, onClick, disabled, className = '' }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${className}`}
  >
    {children}
  </button>
);

const Select = ({ value, onValueChange, children, className = '' }) => (
  <select
    value={value}
    onChange={(e) => onValueChange(e.target.value)}
    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
  >
    {children}
  </select>
);

const SelectItem = ({ value, children }) => (
  <option value={value}>{children}</option>
);

export const DataExportComponent = ({ isDark }) => {
  const [selectedReport, setSelectedReport] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  const reportTypes = [
    { value: 'attendance', label: 'Attendance Report', icon: Calendar, description: 'Daily attendance and leave statistics' },
    { value: 'performance', label: 'Performance Report', icon: TrendingUp, description: 'Employee performance metrics and evaluations' },
    { value: 'payroll', label: 'Payroll Report', icon: DollarSign, description: 'Salary and compensation analysis' },
    { value: 'recruitment', label: 'Recruitment Report', icon: Users, description: 'Hiring metrics and candidate pipeline' },
    { value: 'analytics', label: 'Analytics Dashboard', icon: BarChart3, description: 'Comprehensive analytics and insights' },
    { value: 'summary', label: 'Executive Summary', icon: FileText, description: 'High-level overview and key metrics' },
  ];

  const exportFormats = [
    { value: 'pdf', label: 'PDF Document' },
    { value: 'excel', label: 'Excel Spreadsheet' },
    { value: 'csv', label: 'CSV Data' },
    { value: 'json', label: 'JSON Data' },
  ];

  const timePeriods = [
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' },
    { value: 'year', label: 'This Year' },
    { value: 'custom', label: 'Custom Range' },
  ];

  const handleExport = () => {
    if (!selectedReport) {
      alert('Please select a report type');
      return;
    }

    // Simulate export process
    console.log(`Exporting ${selectedReport} report in ${selectedFormat} format for ${selectedPeriod}`);
    
    // Here you would typically make an API call to generate and download the report
    // For now, we'll simulate a download
    const link = document.createElement('a');
    link.href = '#';
    link.download = `${selectedReport}_report_${selectedPeriod}.${selectedFormat}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <ChartCard isDark={isDark}>
        <ChartTitle isDark={isDark}>📊 Data Export & Reporting</ChartTitle>
        <ChartText isDark={isDark}>Generate comprehensive reports and export data in various formats</ChartText>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Report Type Selection */}
          <div>
            <label className={`block text-sm font-medium mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Report Type
            </label>
            <div className="space-y-3">
              {reportTypes.map((report) => {
                const Icon = report.icon;
                return (
                  <div
                    key={report.value}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedReport === report.value
                        ? isDark
                          ? 'border-blue-500 bg-blue-900/20'
                          : 'border-blue-500 bg-blue-50'
                        : isDark
                        ? 'border-gray-600 hover:border-gray-500'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedReport(report.value)}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`h-5 w-5 ${
                        selectedReport === report.value ? 'text-blue-500' : isDark ? 'text-gray-400' : 'text-gray-500'
                      }`} />
                      <div className="flex-1">
                        <h3 className={`font-medium ${
                          selectedReport === report.value ? 'text-blue-500' : isDark ? 'text-white' : 'text-gray-900'
                        }`}>
                          {report.label}
                        </h3>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {report.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export Options */}
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Export Format
              </label>
              <Select
                value={selectedFormat}
                onValueChange={setSelectedFormat}
                className={isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}
              >
                {exportFormats.map((format) => (
                  <SelectItem key={format.value} value={format.value}>
                    {format.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Time Period
              </label>
              <Select
                value={selectedPeriod}
                onValueChange={setSelectedPeriod}
                className={isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}
              >
                {timePeriods.map((period) => (
                  <SelectItem key={period.value} value={period.value}>
                    {period.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className={`font-medium mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Export Options</h4>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-2" />
                  <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Include charts and graphs</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-2" />
                  <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Include executive summary</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Include raw data</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-2" />
                  <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Include recommendations</span>
                </label>
              </div>
            </div>
          </div>

          {/* Preview and Export */}
          <div className="space-y-6">
            <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className={`font-medium mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Report Preview</h4>
              {selectedReport ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Report:</span>
                    <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {reportTypes.find(r => r.value === selectedReport)?.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Format:</span>
                    <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {exportFormats.find(f => f.value === selectedFormat)?.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Period:</span>
                    <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {timePeriods.find(p => p.value === selectedPeriod)?.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Estimated size:</span>
                    <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>2.4 MB</span>
                  </div>
                </div>
              ) : (
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Select a report type to see preview
                </p>
              )}
            </div>

            <Button
              onClick={handleExport}
              disabled={!selectedReport}
              className={`w-full ${
                selectedReport
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : isDark
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>

            <div className={`p-4 rounded-lg ${isDark ? 'bg-blue-900/20 border border-blue-500/30' : 'bg-blue-50 border border-blue-200'}`}>
              <h4 className={`font-medium mb-2 ${isDark ? 'text-blue-300' : 'text-blue-800'}`}>💡 Quick Tips</h4>
              <ul className={`text-sm space-y-1 ${isDark ? 'text-blue-200' : 'text-blue-700'}`}>
                <li>• PDF format is best for presentations</li>
                <li>• Excel format is ideal for data analysis</li>
                <li>• CSV format is perfect for importing to other systems</li>
                <li>• Reports are generated in real-time with latest data</li>
              </ul>
            </div>
          </div>
        </div>
      </ChartCard>
    </div>
  );
}; 