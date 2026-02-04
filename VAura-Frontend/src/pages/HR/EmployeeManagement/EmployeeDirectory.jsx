import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import LoadingSpinner from '../../../components/LoadingSpinner';
import HRDataService from '../../../services/HR/HRDataService';
import toast from 'react-hot-toast';
import { 
  Users,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Building2,
  Briefcase,
  Eye,
  RefreshCw,
  User,
  Globe,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
  UserX,
  Download,
  Grid,
  LogOut,
  List,
  SortAsc,
  SortDesc,
  X
} from 'lucide-react';

const EmployeeDirectory = () => {
  const { user, selectedCompany } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortField, setSortField] = useState('firstName');
  const [sortDirection, setSortDirection] = useState('asc');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);

  // Static departments for filtering
  const staticDepartments = [
    { id: 'hr', name: 'Human Resources' },
    { id: 'it', name: 'Information Technology' },
    { id: 'finance', name: 'Finance & Accounting' },
    { id: 'marketing', name: 'Marketing' },
    { id: 'sales', name: 'Sales' },
    { id: 'operations', name: 'Operations' },
    { id: 'engineering', name: 'Engineering' },
    { id: 'product', name: 'Product Management' },
    { id: 'design', name: 'Design' },
    { id: 'legal', name: 'Legal' },
    { id: 'customer-support', name: 'Customer Support' },
    { id: 'research', name: 'Research & Development' },
    { id: 'quality-assurance', name: 'Quality Assurance' },
    { id: 'logistics', name: 'Logistics & Supply Chain' },
    { id: 'facilities', name: 'Facilities Management' },
    { id: 'security', name: 'Security' },
    { id: 'communications', name: 'Communications' },
    { id: 'training', name: 'Training & Development' },
    { id: 'compliance', name: 'Compliance' },
    { id: 'other', name: 'Other' }
  ];

  useEffect(() => {
    fetchEmployees();
  }, [selectedCompany]);

  useEffect(() => {
    filterAndSortEmployees();
  }, [employees, searchTerm, selectedDepartment, selectedStatus, sortField, sortDirection]);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      // Build filters object - only filter by company, not by status
      const filters = {};
      
      // HR users can only see employees from their selected company
      if (selectedCompany?._id) {
        filters.company = selectedCompany._id;
      }

      const response = await HRDataService.employees.getAllEmployees(1, 1000, filters);
      
      setEmployees(response.data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortEmployees = () => {
    let filtered = [...employees];

    // Apply search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(employee => 
        employee.firstName?.toLowerCase().includes(search) ||
        employee.lastName?.toLowerCase().includes(search) ||
        employee.email?.toLowerCase().includes(search) ||
        employee.position?.toLowerCase().includes(search) ||
        employee.department?.toLowerCase().includes(search) ||
        employee.employeeId?.toLowerCase().includes(search)
      );
    }

    // Apply department filter
    if (selectedDepartment) {
      filtered = filtered.filter(employee => 
        employee.department?.toLowerCase() === selectedDepartment.toLowerCase()
      );
    }

    // Apply status filter - only filter if a specific status is selected
    if (selectedStatus && selectedStatus !== '') {
      filtered = filtered.filter(employee => employee.status === selectedStatus);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortField] || '';
      let bValue = b[sortField] || '';
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredEmployees(filtered);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'inactive':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'terminated':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'resigned':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'on-leave':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'suspended':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4" />;
      case 'inactive':
        return <Clock className="h-4 w-4" />;
      case 'terminated':
        return <UserX className="h-4 w-4" />;
      case 'resigned':
        return <LogOut className="h-4 w-4" />;
      case 'on-leave':
        return <Clock className="h-4 w-4" />;
      case 'suspended':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const exportDirectory = () => {
    const dataToExport = filteredEmployees.map(employee => ({
      'Employee ID': employee.employeeId,
      'Name': employee.fullName || `${employee.firstName || ''} ${employee.middleName ? employee.middleName + ' ' : ''}${employee.lastName || ''}`.trim(),
      'Preferred Name': employee.preferredName || '',
      'Email': employee.email,
      'Phone': employee.phoneNumber,
      'Department': employee.department,
      'Position': employee.position,
      'Status': employee.status,
      'Hire Date': employee.hireDate ? new Date(employee.hireDate).toLocaleDateString() : ''
    }));

    const csv = [
      Object.keys(dataToExport[0]).join(','),
      ...dataToExport.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `employee-directory-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Directory exported successfully');
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className={`p-6 space-y-6 ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Employee Directory
          </h1>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Contact information for all employees
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={exportDirectory}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              isDark 
                ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600' 
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          
          <button
            onClick={fetchEmployees}
            className={`p-2 rounded-lg border transition-colors ${
              isDark 
                ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600' 
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className={`p-4 rounded-lg border ${
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>

          {/* Quick Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className={`px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              isDark 
                ? 'bg-gray-700 border-gray-600 text-white' 
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          >
            <option value="">All Statuses</option>
            <option value="active">🟢 Active</option>
            <option value="inactive">🟡 Inactive</option>
            <option value="terminated">🔴 Terminated</option>
            <option value="resigned">🟣 Resigned</option>
            <option value="on-leave">🔵 On Leave</option>
            <option value="suspended">🟠 Suspended</option>
          </select>

          {/* View Mode Toggle */}
          <div className={`flex rounded-lg border ${
            isDark ? 'border-gray-600' : 'border-gray-300'
          }`}>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 rounded-l-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-blue-500 text-white'
                  : isDark 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 rounded-r-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-blue-500 text-white'
                  : isDark 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {/* Clear Filters */}
          {(selectedStatus || selectedDepartment || searchTerm) && (
            <button
              onClick={() => {
                setSelectedStatus('');
                setSelectedDepartment('');
                setSearchTerm('');
              }}
              className={`px-3 py-2 rounded-lg border transition-colors ${
                isDark 
                  ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600' 
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </button>
          )}

          {/* Filters Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              isDark 
                ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600' 
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Department
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="">All Departments</option>
                  {staticDepartments.map(dept => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="">All Statuses</option>
                  <option value="active">🟢 Active</option>
                  <option value="inactive">🟡 Inactive</option>
                  <option value="terminated">🔴 Terminated</option>
                  <option value="resigned">🟣 Resigned</option>
                  <option value="on-leave">🔵 On Leave</option>
                  <option value="suspended">🟠 Suspended</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Sort By
                </label>
                <select
                  value={sortField}
                  onChange={(e) => handleSort(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="firstName">First Name</option>
                  <option value="lastName">Last Name</option>
                  <option value="department">Department</option>
                  <option value="position">Position</option>
                  <option value="hireDate">Hire Date</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Summary */}
      <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        Showing {filteredEmployees.length} of {employees.length} employees
        {selectedStatus && (
          <span className="ml-2">
            • Filtered by: <span className="font-medium capitalize">{selectedStatus.replace('-', ' ')}</span>
          </span>
        )}
        {selectedDepartment && (
          <span className="ml-2">
            • Department: <span className="font-medium">{selectedDepartment}</span>
          </span>
        )}
        {searchTerm && (
          <span className="ml-2">
            • Search: <span className="font-medium">"{searchTerm}"</span>
          </span>
        )}
      </div>

      {/* Employee Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredEmployees.map((employee) => (
            <div
              key={employee._id}
              className={`p-6 rounded-lg border transition-all duration-200 hover:shadow-lg cursor-pointer ${
                isDark 
                  ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
              onClick={() => navigate(`/hr/employees/${employee._id}`)}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                {/* Avatar */}
                <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-semibold text-lg">
                    {(employee.firstName?.[0] || 'E')}{(employee.lastName?.[0] || 'E')}
                  </span>
                </div>

                {/* Name and Title */}
                <div>
                  <h3 className={`font-semibold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {employee.firstName} {employee.lastName}
                  </h3>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {employee.position || 'No Position'}
                  </p>
                </div>

                {/* Status */}
                <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(employee.status)}`}>
                  {getStatusIcon(employee.status)}
                  {employee.status || 'Unknown'}
                </div>

                {/* Contact Info */}
                <div className="space-y-2 w-full">
                  {employee.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                      <span className={`truncate ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {employee.email}
                      </span>
                    </div>
                  )}
                  {employee.phoneNumber && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                      <span className={`${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {employee.phoneNumber}
                      </span>
                    </div>
                  )}
                  {employee.department && (
                    <div className="flex items-center gap-2 text-sm">
                      <Briefcase className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                      <span className={`truncate ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {employee.department}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={`rounded-lg border ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={`${isDark ? 'bg-gray-750' : 'bg-gray-50'}`}>
                <tr>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    <button 
                      onClick={() => handleSort('firstName')}
                      className="flex items-center gap-1 hover:text-blue-500"
                    >
                      Employee
                      {sortField === 'firstName' && (
                        sortDirection === 'asc' ? <SortAsc className="h-3 w-3" /> : <SortDesc className="h-3 w-3" />
                      )}
                    </button>
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Contact
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    <button 
                      onClick={() => handleSort('department')}
                      className="flex items-center gap-1 hover:text-blue-500"
                    >
                      Department
                      {sortField === 'department' && (
                        sortDirection === 'asc' ? <SortAsc className="h-3 w-3" /> : <SortDesc className="h-3 w-3" />
                      )}
                    </button>
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Status
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {filteredEmployees.map((employee) => (
                  <tr key={employee._id} className={`hover:${isDark ? 'bg-gray-750' : 'bg-gray-50'}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow">
                          <span className="text-white font-medium text-sm">
                            {(employee.firstName?.[0] || 'E')}{(employee.lastName?.[0] || 'E')}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {employee.position || 'No Position'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        {employee.email && (
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className={`h-3 w-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                            <span className={`${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                              {employee.email}
                            </span>
                          </div>
                        )}
                        {employee.phoneNumber && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className={`h-3 w-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                            <span className={`${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                              {employee.phoneNumber}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Briefcase className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                        <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                          {employee.department || 'Not assigned'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${getStatusColor(employee.status)}`}>
                        {getStatusIcon(employee.status)}
                        {employee.status || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => navigate(`/hr/employees/${employee._id}`)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredEmployees.length === 0 && (
        <div className={`text-center py-12 ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        } rounded-lg border`}>
          <Users className={`mx-auto h-12 w-12 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
          <h3 className={`mt-2 text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-900'}`}>
            No employees found
          </h3>
          <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Try adjusting your search criteria or filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default EmployeeDirectory;
