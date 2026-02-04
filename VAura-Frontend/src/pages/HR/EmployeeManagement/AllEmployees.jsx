import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useSEO, SEO_CONFIGS } from '../../../hooks/useSEO';
import LoadingSpinner from '../../../components/LoadingSpinner';
import HRDataService from '../../../services/HR/HRDataService';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import { 
  Users,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal,
  Download,
  Upload,
  RefreshCw,
  UserPlus,
  Building2,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Briefcase,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle,
  AlertCircle,
  Clock,
  UserCheck,
  UserX,
  FileText,
  LogOut,
  FileSpreadsheet,
  FileDown,
  Settings,
  File
} from 'lucide-react';

const AllEmployees = () => {
  const { user, selectedCompany } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companyColors, setCompanyColors] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedEmploymentType, setSelectedEmploymentType] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedMaritalStatus, setSelectedMaritalStatus] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [salaryRange, setSalaryRange] = useState({ min: '', max: '' });
  const [sortField, setSortField] = useState('firstName');

  // SEO Configuration
  useSEO(SEO_CONFIGS.hr.employees);
  const [sortDirection, setSortDirection] = useState('asc');
  const [showFilters, setShowFilters] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('csv');
  const [selectedReportType, setSelectedReportType] = useState('full');
  const [includeSensitive, setIncludeSensitive] = useState(false);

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

  // Fetch data on component mount
  useEffect(() => {
    fetchEmployees();
    fetchCompanies();
  }, [currentPage, itemsPerPage, selectedCompany]);

  // Refresh data when window regains focus (user navigates back to this page)
  useEffect(() => {
    const handleFocus = () => {
      fetchEmployees();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  // Refresh data when navigating back to this page
  useEffect(() => {
    if (location.pathname === '/hr/employees') {
      fetchEmployees();
    }
  }, [location.pathname]);

  // Filter and sort employees when filters change
  useEffect(() => {
    filterAndSortEmployees();
  }, [employees, searchTerm, selectedStatus, selectedDepartment, selectedEmploymentType, selectedGender, selectedMaritalStatus, dateRange, salaryRange, sortField, sortDirection]);

  // Close download modal when pressing Escape or clicking outside
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowDownloadModal(false);
        resetDownloadOptions();
      }
    };

    const handleClickOutside = (event) => {
      if (showDownloadModal && event.target.classList.contains('modal-backdrop')) {
        setShowDownloadModal(false);
        resetDownloadOptions();
      }
    };

    if (showDownloadModal) {
      document.addEventListener('keydown', handleEscape);
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDownloadModal]);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      // Build filters object
      const filters = {};
      if (searchTerm) filters.search = searchTerm;
      if (selectedStatus) filters.status = selectedStatus;
      if (selectedDepartment) filters.department = selectedDepartment;
      if (selectedEmploymentType) filters.employmentType = selectedEmploymentType;
      if (selectedGender) filters.gender = selectedGender;
      if (selectedMaritalStatus) filters.maritalStatus = selectedMaritalStatus;
      if (dateRange.start) filters.hireDateStart = dateRange.start;
      if (dateRange.end) filters.hireDateEnd = dateRange.end;
      if (salaryRange.min) filters.salaryMin = salaryRange.min;
      if (salaryRange.max) filters.salaryMax = salaryRange.max;

      // HR users can only see employees from their selected company
      if (selectedCompany?._id) {
        filters.company = selectedCompany._id;
      }

      const response = await HRDataService.employees.getAllEmployees(currentPage, itemsPerPage, filters);
      setEmployees(response.data || []);
      setTotalPages(response.totalPages || 1);
      setTotalEmployees(response.total || 0);
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await HRDataService.companies.getAllCompanies();
      setCompanies(response.data || []);
      
      // Create a map of company colors
      const colorsMap = {};
      response.data?.forEach(company => {
        colorsMap[company._id] = company.color || '#3B82F6';
      });
      setCompanyColors(colorsMap);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const filterAndSortEmployees = () => {
    let filtered = [...employees];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(employee => {
        const searchLower = searchTerm.toLowerCase();
        return (
          (employee.firstName && employee.firstName.toLowerCase().includes(searchLower)) ||
          (employee.lastName && employee.lastName.toLowerCase().includes(searchLower)) ||
          (employee.email && employee.email.toLowerCase().includes(searchLower)) ||
          (employee.employeeId && employee.employeeId.toLowerCase().includes(searchLower)) ||
          (employee.position && employee.position.toLowerCase().includes(searchLower)) ||
          (employee.jobTitle && employee.jobTitle.toLowerCase().includes(searchLower)) ||
          (employee.phone && employee.phone.toLowerCase().includes(searchLower)) ||
          (employee.nationality && employee.nationality.toLowerCase().includes(searchLower)) ||
          (employee.address?.city && employee.address.city.toLowerCase().includes(searchLower)) ||
          (employee.address?.state && employee.address.state.toLowerCase().includes(searchLower)) ||
          (employee.address?.country && employee.address.country.toLowerCase().includes(searchLower))
        );
      });
    }

    // Company filtering is handled at the API level for HR users

    // Apply status filter
    if (selectedStatus) {
      filtered = filtered.filter(employee => employee.status === selectedStatus);
    }

    // Apply department filter
    if (selectedDepartment) {
      filtered = filtered.filter(employee => {
        // Since we're using static departments, we need to check if the department name matches
        return employee.department === selectedDepartment;
      });
    }

    // Apply employment type filter
    if (selectedEmploymentType) {
      filtered = filtered.filter(employee => employee.employmentType === selectedEmploymentType);
    }

    // Apply gender filter
    if (selectedGender) {
      filtered = filtered.filter(employee => employee.gender === selectedGender);
    }

    // Apply marital status filter
    if (selectedMaritalStatus) {
      filtered = filtered.filter(employee => employee.maritalStatus === selectedMaritalStatus);
    }

    // Apply date range filter (hire date)
    if (dateRange.start || dateRange.end) {
      filtered = filtered.filter(employee => {
        if (!employee.hireDate) return false;
        
        const hireDate = new Date(employee.hireDate);
        const startDate = dateRange.start ? new Date(dateRange.start) : null;
        const endDate = dateRange.end ? new Date(dateRange.end) : null;
        
        // Set time to start of day for accurate comparison
        if (startDate) startDate.setHours(0, 0, 0, 0);
        if (endDate) endDate.setHours(23, 59, 59, 999);
        hireDate.setHours(12, 0, 0, 0); // Set to noon for consistent comparison
        
        if (startDate && endDate) {
          return hireDate >= startDate && hireDate <= endDate;
        } else if (startDate) {
          return hireDate >= startDate;
        } else if (endDate) {
          return hireDate <= endDate;
        }
        return true;
      });
    }

    // Apply salary range filter
    if (salaryRange.min || salaryRange.max) {
      filtered = filtered.filter(employee => {
        const salary = employee.salary?.baseSalary || 0;
        const min = salaryRange.min ? parseFloat(salaryRange.min) : 0;
        const max = salaryRange.max ? parseFloat(salaryRange.max) : Infinity;
        
        // Handle invalid salary values
        if (isNaN(salary) || salary < 0) return false;
        if (isNaN(min) || isNaN(max)) return true;
        
        return salary >= min && salary <= max;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle nested objects
      if (sortField === 'company') {
        aValue = a.company?.name || '';
        bValue = b.company?.name || '';
      }

      // Handle date fields
      if (sortField === 'hireDate') {
        aValue = new Date(a.hireDate || 0);
        bValue = new Date(b.hireDate || 0);
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Debug logging in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Filtering results:', {
        totalEmployees: employees.length,
        filteredCount: filtered.length,
        searchTerm,
        selectedStatus,
        selectedDepartment,
        selectedEmploymentType,
        selectedGender,
        selectedMaritalStatus,
        dateRange,
        salaryRange
      });
    }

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

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('');
    setSelectedDepartment('');
    setSelectedEmploymentType('');
    setSelectedGender('');
    setSelectedMaritalStatus('');
    setDateRange({ start: '', end: '' });
    setSalaryRange({ min: '', max: '' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      case 'terminated':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'resigned':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'on-leave':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'suspended':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <UserCheck className="h-4 w-4" />;
      case 'inactive':
        return <UserX className="h-4 w-4" />;
      case 'terminated':
        return <Trash2 className="h-4 w-4" />;
      case 'resigned':
        return <LogOut className="h-4 w-4" />;
      case 'on-leave':
        return <Clock className="h-4 w-4" />;
      case 'suspended':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <UserCheck className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatSalary = (salary) => {
    if (!salary || !salary.baseSalary) return 'N/A';
    return `${salary.baseSalary.toLocaleString()} ${salary.currency || 'USD'}`;
  };

  const getCompanyColor = (employee) => {
    if (!employee.company?._id) return '#3B82F6'; // Default blue
    return companyColors[employee.company._id] || '#3B82F6';
  };

  const getRowStyle = (employee) => {
    const companyColor = getCompanyColor(employee);
    return {
      borderLeft: `4px solid ${companyColor}`,
      background: isDark 
        ? `linear-gradient(90deg, ${companyColor}10 0%, transparent 100%)`
        : `linear-gradient(90deg, ${companyColor}08 0%, transparent 100%)`
    };
  };

  // Download Functions
  const downloadAsCSV = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error('No data to download');
      return;
    }

    try {
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            // Handle nested objects and arrays
            if (typeof value === 'object' && value !== null) {
              return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
            }
            // Handle strings with commas
            if (typeof value === 'string' && value.includes(',')) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value || '';
          }).join(',')
        )
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url); // Clean up the URL object
    } catch (error) {
      console.error('CSV download error:', error);
      toast.error('Failed to generate CSV file');
    }
  };

  const downloadAsJSON = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error('No data to download');
      return;
    }

    try {
      const jsonContent = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url); // Clean up the URL object
    } catch (error) {
      console.error('JSON download error:', error);
      toast.error('Failed to generate JSON file');
    }
  };

  const downloadAsExcel = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error('No data to download');
      return;
    }

    try {
      // Create Excel-like CSV with proper formatting and company branding
      const headers = Object.keys(data[0]);
      
      // Add company header information
      const companyHeader = [
        `Company: ${selectedCompany?.name || 'HR Management System'}`,
        `Generated on: ${new Date().toLocaleDateString()}`,
        `Total Records: ${data.length}`,
        `Report Type: Employee Data Export`,
        '', // Empty line
        'Employee Data:',
        '' // Empty line before data
      ];
      
      const csvContent = [
        ...companyHeader,
        headers.join('\t'),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            if (typeof value === 'object' && value !== null) {
              return JSON.stringify(value);
            }
            return value || '';
          }).join('\t')
        )
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/tab-separated-values;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename.replace('.xlsx', '.tsv'));
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('Excel file generated successfully');
    } catch (error) {
      console.error('Excel download error:', error);
      toast.error('Failed to generate Excel file');
    }
  };

  const downloadAsPDF = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error('No data to download');
      return;
    }

    try {
      // Create PDF document
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const pageWidth = 297; // A4 landscape width
      const pageHeight = 210; // A4 landscape height
      const margin = 15;
      const availableWidth = pageWidth - (2 * margin);
      
      // Add company branding header
      const addHeader = (pageNumber = 1) => {
        // Company logo placeholder (if logo available, it would be loaded here)
        const logoSize = 20;
        const logoX = margin;
        const logoY = 10;
        
        // Draw company logo placeholder (blue rectangle with company initials)
        pdf.setFillColor(59, 130, 246);
        pdf.rect(logoX, logoY, logoSize, logoSize, 'F');
        
        // Add company initials in logo
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 255, 255);
        const companyInitials = selectedCompany?.name ? 
          selectedCompany.name.split(' ').map(word => word[0]).join('').substring(0, 2).toUpperCase() : 
          'HR';
        pdf.text(companyInitials, logoX + logoSize/2, logoY + logoSize/2 + 2, { align: 'center' });
        
        // Company name and details
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(0, 0, 0);
        pdf.text(selectedCompany?.name || 'HR Management System', logoX + logoSize + 10, logoY + 8);
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, logoX + logoSize + 10, logoY + 15);
        pdf.text(`Total Records: ${data.length}`, logoX + logoSize + 10, logoY + 22);
        
        // Add page number
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Page ${pageNumber}`, pageWidth - margin - 20, logoY + 8);
        
        // Draw header line
        pdf.setDrawColor(59, 130, 246);
        pdf.setLineWidth(0.5);
        pdf.line(margin, logoY + logoSize + 5, pageWidth - margin, logoY + logoSize + 5);
        
        return logoY + logoSize + 15;
      };
      
      // Add first page header
      let yPosition = addHeader(1);
      
      // Prepare table data
      const headers = Object.keys(data[0]);
      
      // Prioritize important columns for better readability
      const priorityColumns = ['Employee ID', 'Full Name', 'Company', 'Department', 'Position', 'Email', 'Phone', 'Status'];
      const sortedHeaders = [...headers].sort((a, b) => {
        const aPriority = priorityColumns.indexOf(a);
        const bPriority = priorityColumns.indexOf(b);
        if (aPriority === -1 && bPriority === -1) return 0;
        if (aPriority === -1) return 1;
        if (bPriority === -1) return -1;
        return aPriority - bPriority;
      });
      
      // Calculate column widths
      const columnCount = Math.min(sortedHeaders.length, 8);
      const columnWidth = availableWidth / columnCount;
      
      // Add table header
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      
      // Draw header background
      pdf.setFillColor(59, 130, 246);
      pdf.rect(margin, yPosition - 5, availableWidth, 8, 'F');
      
      // Add header text
      let xPosition = margin;
      sortedHeaders.slice(0, columnCount).forEach((header) => {
        const text = header.length > 15 ? header.substring(0, 15) + '...' : header;
        pdf.setTextColor(255, 255, 255);
        pdf.text(text, xPosition + 2, yPosition + 2);
        xPosition += columnWidth;
      });
      
      yPosition += 8;
      
      // Add data rows
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(0, 0, 0);
      
      let currentPage = 1;
      const maxRowsPerPage = Math.floor((pageHeight - yPosition - 20) / 6);
      
      data.forEach((row, rowIndex) => {
        // Check if we need a new page
        if (rowIndex > 0 && rowIndex % maxRowsPerPage === 0) {
          pdf.addPage();
          currentPage++;
          yPosition = addHeader(currentPage);
          
          // Redraw header for new page
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'bold');
          pdf.setFillColor(59, 130, 246);
          pdf.rect(margin, yPosition - 5, availableWidth, 8, 'F');
          
          xPosition = margin;
          sortedHeaders.slice(0, columnCount).forEach((header) => {
            const text = header.length > 15 ? header.substring(0, 15) + '...' : header;
            pdf.setTextColor(255, 255, 255);
            pdf.text(text, xPosition + 2, yPosition + 2);
            xPosition += columnWidth;
          });
          
          yPosition += 8;
        }
        
        // Alternate row colors
        if (rowIndex % 2 === 1) {
          pdf.setFillColor(248, 250, 252);
          pdf.rect(margin, yPosition - 2, availableWidth, 6, 'F');
        }
        
        xPosition = margin;
        sortedHeaders.slice(0, columnCount).forEach((header) => {
          const value = row[header] || '';
          const text = String(value).length > 20 ? String(value).substring(0, 20) + '...' : String(value);
          pdf.text(text, xPosition + 2, yPosition + 2);
          xPosition += columnWidth;
        });
        
        yPosition += 6;
      });
      
      // Add borders to the table
      pdf.setDrawColor(200, 200, 200);
      pdf.setLineWidth(0.1);
      
      // Draw table borders
      const totalPages = pdf.internal.getNumberOfPages();
      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        pdf.setPage(pageNum);
        
        // Get current page content area
        const currentY = pageNum === 1 ? addHeader(1) + 8 : addHeader(pageNum) + 8;
        const rowsOnPage = Math.min(maxRowsPerPage, data.length - ((pageNum - 1) * maxRowsPerPage));
        
        // Draw horizontal lines
        for (let i = 0; i <= rowsOnPage; i++) {
          const y = currentY + (i * 6);
          pdf.line(margin, y, margin + availableWidth, y);
        }
        
        // Draw vertical lines
        for (let i = 0; i <= columnCount; i++) {
          const x = margin + (i * columnWidth);
          pdf.line(x, currentY, x, currentY + (rowsOnPage * 6));
        }
      }
      
      // Add footer with company info
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(100, 100, 100);
        pdf.text(
          `${selectedCompany?.name || 'HR Management System'} • Generated on ${new Date().toLocaleDateString()}`,
          margin,
          pageHeight - 10
        );
        pdf.text(
          `Page ${i} of ${totalPages}`,
          pageWidth - margin - 20,
          pageHeight - 10
        );
      }
      
      // Save the PDF
      pdf.save(filename);
      
      toast.success('Professional PDF file generated successfully');
    } catch (error) {
      console.error('PDF download error:', error);
      toast.error('Failed to generate PDF file');
    }
  };

  const prepareEmployeeData = (employees, includeSensitive = false, reportType = 'full') => {
    return employees.map(employee => {
      const baseData = {
        'Employee ID': employee.employeeId || '',
        'Initials': employee.initials || '',
        'First Name': employee.firstName || '',
        'Middle Name': employee.middleName || '',
        'Last Name': employee.lastName || '',
        'Full Name': employee.fullName || `${employee.firstName || ''} ${employee.middleName ? employee.middleName + ' ' : ''}${employee.lastName || ''}`.trim(),
        'Preferred Name': employee.preferredName || '',
        'Email': employee.email || '',
        'Phone': employee.phone || '',
        'Position': employee.position || '',
        'Job Title': employee.jobTitle || '',
        'Employment Type': employee.employmentType || '',
        'Status': employee.status || '',
        'Hire Date': employee.hireDate ? new Date(employee.hireDate).toLocaleDateString() : '',
        'Company': employee.company?.name || '',
        'Department': employee.department || '',
        'Gender': employee.gender || '',
        'Marital Status': employee.maritalStatus || '',
        'Nationality': employee.nationality || '',
        'Religion': employee.religion || '',
        'Race': employee.race || '',
        'NIC': employee.nic || '',
        'Date of Birth': employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString() : '',
        'Age': employee.dateOfBirth ? Math.floor((new Date() - new Date(employee.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000)) : '',
        'Address Street': employee.address?.street || '',
        'Address City': employee.address?.city || '',
        'Address State': employee.address?.state || '',
        'Address Zip Code': employee.address?.zipCode || '',
        'Address Country': employee.address?.country || '',
        'Full Address': employee.address ? `${employee.address.street || ''}, ${employee.address.city || ''}, ${employee.address.state || ''} ${employee.address.zipCode || ''}, ${employee.address.country || ''}`.trim() : '',
        'Emergency Contact Name': employee.emergencyContact?.name || '',
        'Emergency Contact Relationship': employee.emergencyContact?.relationship || '',
        'Emergency Contact Phone': employee.emergencyContact?.phone || '',
        'Emergency Contact Email': employee.emergencyContact?.email || '',
        'Emergency Contact': employee.emergencyContact ? `${employee.emergencyContact.name || ''} (${employee.emergencyContact.relationship || ''}) - ${employee.emergencyContact.phone || ''}` : '',
        'Skills': Array.isArray(employee.skills) ? employee.skills.join(', ') : employee.skills || '',
        'Languages': employee.languages || '',
        'Education': employee.education || '',
        'Work Experience': employee.workExperience || '',
        'Certifications': Array.isArray(employee.certifications) ? employee.certifications.map(cert => cert.name || cert).join(', ') : employee.certifications || '',
        'Notes': employee.notes || '',
        'Created Date': employee.createdAt ? new Date(employee.createdAt).toLocaleDateString() : '',
        'Last Updated': employee.updatedAt ? new Date(employee.updatedAt).toLocaleDateString() : ''
      };

      if (includeSensitive) {
        return {
          ...baseData,
          'Salary Base': employee.salary?.baseSalary || '',
          'Salary Currency': employee.salary?.currency || '',
          'Salary': employee.salary?.baseSalary ? `${employee.salary.baseSalary.toLocaleString()} ${employee.salary.currency || 'USD'}` : '',
          'Bank Name': employee.bankInfo?.bankName || '',
          'Account Number': employee.bankInfo?.accountNumber || '',
          'Account Type': employee.bankInfo?.accountType || '',
          'Routing Number': employee.bankInfo?.routingNumber || '',
          'Bank Address': employee.bankInfo?.address || '',
          'Benefits Health Insurance': employee.benefits?.healthInsurance ? 'Yes' : 'No',
          'Benefits Dental Insurance': employee.benefits?.dentalInsurance ? 'Yes' : 'No',
          'Benefits Vision Insurance': employee.benefits?.visionInsurance ? 'Yes' : 'No',
          'Benefits Life Insurance': employee.benefits?.lifeInsurance ? 'Yes' : 'No',
          'Benefits Retirement Plan': employee.benefits?.retirementPlan ? 'Yes' : 'No',
          'Benefits Paid Time Off': employee.benefits?.paidTimeOff ? 'Yes' : 'No',
          'Benefits': employee.benefits ? Object.entries(employee.benefits)
            .filter(([_, value]) => value)
            .map(([key, _]) => key.replace(/([A-Z])/g, ' $1').trim())
            .join(', ') : ''
        };
      }

      // Return specific data based on report type
      switch (reportType) {
        case 'contact':
          return {
            'Employee ID': employee.employeeId || '',
            'First Name': employee.firstName || '',
            'Last Name': employee.lastName || '',
            'Full Name': `${employee.firstName || ''} ${employee.lastName || ''}`.trim(),
            'Email': employee.email || '',
            'Phone': employee.phone || '',
            'Company': employee.company?.name || '',
            'Department': employee.department || '',
            'Position': employee.position || '',
            'Job Title': employee.jobTitle || '',
            'Status': employee.status || '',
            'Emergency Contact Name': employee.emergencyContact?.name || '',
            'Emergency Contact Phone': employee.emergencyContact?.phone || ''
          };
        case 'payroll':
          return {
            'Employee ID': employee.employeeId || '',
            'First Name': employee.firstName || '',
            'Middle Name': employee.middleName || '',
            'Last Name': employee.lastName || '',
            'Full Name': employee.fullName || `${employee.firstName || ''} ${employee.middleName ? employee.middleName + ' ' : ''}${employee.lastName || ''}`.trim(),
            'Email': employee.email || '',
            'Position': employee.position || '',
            'Department': employee.department || '',
            'Company': employee.company?.name || '',
            'Employment Type': employee.employmentType || '',
            'Hire Date': employee.hireDate ? new Date(employee.hireDate).toLocaleDateString() : '',
            'Salary Base': employee.salary?.baseSalary || '',
            'Salary Currency': employee.salary?.currency || '',
            'Salary': employee.salary?.baseSalary ? `${employee.salary.baseSalary.toLocaleString()} ${employee.salary.currency || 'USD'}` : '',
            'Bank Name': employee.bankInfo?.bankName || '',
            'Account Number': employee.bankInfo?.accountNumber || '',
            'Account Type': employee.bankInfo?.accountType || '',
            'Routing Number': employee.bankInfo?.routingNumber || ''
          };
        case 'directory':
          return {
            'Employee ID': employee.employeeId || '',
            'First Name': employee.firstName || '',
            'Middle Name': employee.middleName || '',
            'Last Name': employee.lastName || '',
            'Full Name': employee.fullName || `${employee.firstName || ''} ${employee.middleName ? employee.middleName + ' ' : ''}${employee.lastName || ''}`.trim(),
            'Preferred Name': employee.preferredName || '',
            'Email': employee.email || '',
            'Phone': employee.phone || '',
            'Position': employee.position || '',
            'Job Title': employee.jobTitle || '',
            'Department': employee.department || '',
            'Company': employee.company?.name || '',
            'Status': employee.status || '',
            'Hire Date': employee.hireDate ? new Date(employee.hireDate).toLocaleDateString() : '',
            'Employment Type': employee.employmentType || ''
          };
        default:
          return baseData;
      }
    });
  };

  const handleDownload = async () => {
    setDownloadLoading(true);

    try {
      const dataToDownload = includeSensitive ? employees : filteredEmployees;
      const preparedData = prepareEmployeeData(dataToDownload, includeSensitive, selectedReportType);
      
      const timestamp = new Date().toISOString().split('T')[0];
      const filterSuffix = filteredEmployees.length !== employees.length ? '_filtered' : '';
      const sensitiveSuffix = includeSensitive ? '_sensitive' : '';
      const reportSuffix = selectedReportType !== 'full' ? `_${selectedReportType}` : '';
      
      let filename = `employees_${timestamp}${filterSuffix}${sensitiveSuffix}${reportSuffix}`;

      switch (selectedFormat) {
        case 'csv':
          downloadAsCSV(preparedData, `${filename}.csv`);
          break;
        case 'json':
          downloadAsJSON(preparedData, `${filename}.json`);
          break;
        case 'excel':
          downloadAsExcel(preparedData, `${filename}.xlsx`);
          break;
        case 'pdf':
          downloadAsPDF(preparedData, `${filename}.pdf`);
          break;
        default:
          downloadAsCSV(preparedData, `${filename}.csv`);
      }

      toast.success(`Employee data downloaded successfully as ${selectedFormat.toUpperCase()}`);
      setShowDownloadModal(false);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download employee data');
    } finally {
      setDownloadLoading(false);
    }
  };

  const resetDownloadOptions = () => {
    setSelectedFormat('csv');
    setSelectedReportType('full');
    setIncludeSensitive(false);
  };


  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className={`p-4 sm:p-6 lg:p-8 space-y-6 transition-colors duration-300 ${
      isDark ? 'text-white' : 'text-gray-900'
    }`}>
      {/* Header */}
      <div className={`rounded-xl shadow-lg p-4 sm:p-6 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="p-2 sm:p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex-shrink-0">
              <Users className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                All Employees
              </h1>
              <p className={`text-sm sm:text-base lg:text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'} mt-1`}>
                {selectedCompany?.name 
                  ? `Manage and view employees from ${selectedCompany.name}` 
                  : 'Manage and view employee information'
                }
              </p>
              {selectedCompany && (
                <div className="flex items-center space-x-2 mt-2">
                  <div 
                    className="w-2 h-2 sm:w-3 sm:h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: selectedCompany.color || '#3B82F6' }}
                  ></div>
                  <span className={`text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} truncate`}>
                    {selectedCompany.industry && `${selectedCompany.industry} • `}
                    Company ID: {selectedCompany._id}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-3 lg:flex-shrink-0">
            <button
              onClick={() => navigate('/hr/employees/add')}
              className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center space-x-2 text-sm sm:text-base"
            >
              <UserPlus className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">Add Employee</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className={`rounded-xl shadow-lg p-4 sm:p-6 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <div className="flex flex-col space-y-4">
          {/* Search and Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>

            {/* Filter Toggle and Refresh */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 border rounded-lg transition-colors flex items-center justify-center space-x-2 text-sm sm:text-base ${
                  isDark 
                    ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                    : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <Filter className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">Filters</span>
              </button>
              <button
                onClick={() => {
                  fetchEmployees();
                  toast.success('Employee list refreshed');
                }}
                className={`p-2 border rounded-lg transition-colors flex-shrink-0 ${
                  isDark 
                    ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                    : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
                title="Refresh Employee List"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Company Display (Read-only for HR users) */}
              <div>
                <label className="block text-sm font-medium mb-2">Company</label>
                <div className={`w-full px-3 py-2 border rounded-lg ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-gray-50 border-gray-300 text-gray-900'
                }`}>
                  {selectedCompany?.name || 'No company selected'}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Showing employees from your selected company
                </p>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="terminated">Terminated</option>
                  <option value="resigned">Resigned</option>
                  <option value="on-leave">On Leave</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              {/* Department Filter */}
              <div>
                <label className="block text-sm font-medium mb-2">Department</label>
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
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Employment Type Filter */}
              <div>
                <label className="block text-sm font-medium mb-2">Employment Type</label>
                <select
                  value={selectedEmploymentType}
                  onChange={(e) => setSelectedEmploymentType(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="">All Types</option>
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="temporary">Temporary</option>
                  <option value="intern">Intern</option>
                </select>
              </div>

              {/* Gender Filter */}
              <div>
                <label className="block text-sm font-medium mb-2">Gender</label>
                <select
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="">All Genders</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>

              {/* Marital Status Filter */}
              <div>
                <label className="block text-sm font-medium mb-2">Marital Status</label>
                <select
                  value={selectedMaritalStatus}
                  onChange={(e) => setSelectedMaritalStatus(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="">All Status</option>
                  <option value="single">Single</option>
                  <option value="married">Married</option>
                  <option value="divorced">Divorced</option>
                  <option value="widowed">Widowed</option>
                </select>
              </div>

              {/* Hire Date Range */}
              <div>
                <label className="block text-sm font-medium mb-2">Hire Date From</label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Hire Date To</label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              </div>

              {/* Salary Range */}
              <div>
                <label className="block text-sm font-medium mb-2">Min Salary</label>
                <input
                  type="number"
                  placeholder="Min amount"
                  value={salaryRange.min}
                  onChange={(e) => setSalaryRange(prev => ({ ...prev, min: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Max Salary</label>
                <input
                  type="number"
                  placeholder="Max amount"
                  value={salaryRange.max}
                  onChange={(e) => setSalaryRange(prev => ({ ...prev, max: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className={`w-full px-4 py-2 border rounded-lg transition-colors flex items-center justify-center space-x-2 ${
                    isDark 
                      ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                      : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <X className="h-4 w-4" />
                  <span>Clear Filters</span>
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Results Summary */}
      <div className={`rounded-xl shadow-lg p-4 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Showing {filteredEmployees.length} of {totalEmployees} employees
            </span>
            {(searchTerm || selectedStatus || selectedDepartment || selectedEmploymentType || selectedGender || selectedMaritalStatus || dateRange.start || dateRange.end || salaryRange.min || salaryRange.max) && (
              <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2">
                <span className={`text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full dark:bg-blue-900/30 dark:text-blue-400 w-fit`}>
                  Filtered
                </span>
                <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'} break-words`}>
                  ({[
                    searchTerm && 'Search',
                    selectedStatus && 'Status',
                    selectedDepartment && 'Department',
                    selectedEmploymentType && 'Employment Type',
                    selectedGender && 'Gender',
                    selectedMaritalStatus && 'Marital Status',
                    (dateRange.start || dateRange.end) && 'Date Range',
                    (salaryRange.min || salaryRange.max) && 'Salary Range'
                  ].filter(Boolean).join(', ')})
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowDownloadModal(true)}
              disabled={downloadLoading}
              className={`flex-1 sm:flex-none px-3 py-2 border rounded-lg transition-colors flex items-center justify-center space-x-2 text-sm ${
                isDark 
                  ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                  : 'border-gray-300 hover:bg-gray-50 text-gray-700'
              } ${downloadLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Download Employee Data"
            >
              {downloadLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Download className="h-4 w-4 flex-shrink-0" />
              )}
              <span className="truncate">Download</span>
            </button>
          </div>
        </div>
      </div>

      {/* Employees Table */}
      <div className={`rounded-xl shadow-lg border overflow-hidden ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <tr>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                  <button
                    onClick={() => handleSort('firstName')}
                    className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                  >
                    <span>Employee</span>
                    <ArrowUpDown className="h-3 w-3 flex-shrink-0" />
                  </button>
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider hidden sm:table-cell">
                  <button
                    onClick={() => handleSort('position')}
                    className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                  >
                    <span>Position</span>
                    <ArrowUpDown className="h-3 w-3 flex-shrink-0" />
                  </button>
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider hidden lg:table-cell">
                  <button
                    onClick={() => handleSort('company')}
                    className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                  >
                    <span>Company</span>
                    <ArrowUpDown className="h-3 w-3 flex-shrink-0" />
                  </button>
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider hidden md:table-cell">
                  <button
                    onClick={() => handleSort('hireDate')}
                    className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                  >
                    <span>Hire Date</span>
                    <ArrowUpDown className="h-3 w-3 flex-shrink-0" />
                  </button>
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Status</th>
                <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-3 sm:px-6 py-12 text-center">
                    <div className="flex flex-col items-center space-y-3">
                      <Users className="h-12 w-12 text-gray-400" />
                      <p className={`text-lg font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        No employees found
                      </p>
                      <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'} px-4`}>
                        {searchTerm || selectedStatus || selectedDepartment 
                          ? 'Try adjusting your filters' 
                          : 'Get started by adding your first employee'}
                      </p>
                      {!searchTerm && !selectedStatus && !selectedDepartment && (
                        <button
                          onClick={() => navigate('/hr/employees/add')}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Add Employee
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee) => (
                  <tr 
                    key={employee._id} 
                    className={`hover:${isDark ? 'bg-gray-700' : 'bg-gray-50'} transition-colors`}
                    style={getRowStyle(employee)}
                  >
                    <td className="px-3 sm:px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10">
                          <div 
                            className="h-8 w-8 sm:h-10 sm:w-10 rounded-full flex items-center justify-center text-white font-semibold text-xs sm:text-sm"
                            style={{ backgroundColor: getCompanyColor(employee) }}
                          >
                            {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                          </div>
                        </div>
                        <div className="ml-3 sm:ml-4 min-w-0 flex-1">
                          <div className="text-sm font-medium truncate">
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">
                            {employee.employeeId}
                          </div>
                          {/* Show position on mobile */}
                          <div className="text-xs text-gray-500 dark:text-gray-400 sm:hidden truncate">
                            {employee.position}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                      <div className="text-sm font-medium">{employee.position}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{employee.jobTitle}</div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2 flex-shrink-0"
                          style={{ backgroundColor: getCompanyColor(employee) }}
                        ></div>
                        <Building2 className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                        <span className="text-sm truncate">{employee.company?.name || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm hidden md:table-cell">
                      {formatDate(employee.hireDate)}
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
                        {getStatusIcon(employee.status)}
                        <span className="ml-1 capitalize hidden sm:inline">{employee.status}</span>
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-1 sm:space-x-2">
                        <button
                          onClick={() => navigate(`/hr/employees/${employee._id}`)}
                          className={`p-1 rounded transition-colors ${
                            isDark 
                              ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                          }`}
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/hr/employees/${employee._id}/edit`)}
                          className={`p-1 rounded transition-colors ${
                            isDark 
                              ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                          }`}
                          title="Edit Employee"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {/* Delete functionality */}}
                          className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          title="Delete Employee"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={`rounded-xl shadow-lg p-4 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            <div className={`text-sm text-center sm:text-left ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex items-center justify-center sm:justify-end space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`p-2 border rounded-lg transition-colors ${
                  currentPage === 1
                    ? 'opacity-50 cursor-not-allowed'
                    : isDark
                      ? 'border-gray-600 hover:bg-gray-700 text-gray-300'
                      : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
                title="Previous Page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`p-2 border rounded-lg transition-colors ${
                  currentPage === totalPages
                    ? 'opacity-50 cursor-not-allowed'
                    : isDark
                      ? 'border-gray-600 hover:bg-gray-700 text-gray-300'
                      : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
                title="Next Page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Download Modal */}
      {showDownloadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 modal-backdrop overflow-y-auto">
          <div className={`w-full max-w-2xl rounded-xl shadow-2xl border my-8 ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            {/* Modal Header */}
            <div className={`flex items-center justify-between p-6 border-b ${
              isDark ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <FileDown className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Download Employee Data</h2>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Choose format and data scope for your download
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowDownloadModal(false);
                  resetDownloadOptions();
                }}
                className={`p-2 rounded-lg transition-colors ${
                  isDark 
                    ? 'hover:bg-gray-700 text-gray-400' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-96 overflow-y-auto">
              {/* File Format Selection */}
              <div>
                <label className="block text-sm font-medium mb-3">File Format</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'csv', label: 'CSV', icon: FileText, description: 'Excel compatible' },
                    { value: 'excel', label: 'Excel', icon: FileSpreadsheet, description: 'Spreadsheet format' },
                    { value: 'json', label: 'JSON', icon: FileText, description: 'Developer friendly' },
                    { value: 'pdf', label: 'PDF', icon: File, description: 'Printable format' }
                  ].map((format) => (
                    <button
                      key={format.value}
                      onClick={() => setSelectedFormat(format.value)}
                      className={`p-4 border rounded-lg transition-colors text-center ${
                        selectedFormat === format.value
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                          : isDark 
                            ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                            : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <format.icon className="h-6 w-6 mx-auto mb-2" />
                      <div className="font-medium">{format.label}</div>
                      <div className="text-xs opacity-75">{format.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Report Type Selection */}
              <div>
                <label className="block text-sm font-medium mb-3">Report Type</label>
                <div className="space-y-3">
                  {[
                    { 
                      value: 'full', 
                      label: 'Full Employee Report', 
                      icon: Users, 
                      description: 'Complete employee information (no sensitive data)',
                      sensitive: false
                    },
                    { 
                      value: 'contact', 
                      label: 'Contact Directory', 
                      icon: Phone, 
                      description: 'Employee contact information only',
                      sensitive: false
                    },
                    { 
                      value: 'payroll', 
                      label: 'Payroll Report', 
                      icon: DollarSign, 
                      description: 'Salary and banking information for payroll',
                      sensitive: true
                    },
                    { 
                      value: 'directory', 
                      label: 'Company Directory', 
                      icon: Building2, 
                      description: 'Employee directory for internal use',
                      sensitive: false
                    }
                  ].map((report) => (
                    <button
                      key={report.value}
                      onClick={() => {
                        setSelectedReportType(report.value);
                        setIncludeSensitive(report.sensitive);
                      }}
                      className={`w-full p-4 border rounded-lg transition-colors text-left ${
                        selectedReportType === report.value
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                          : isDark 
                            ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                            : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <report.icon className="h-5 w-5" />
                        <div className="flex-1">
                          <div className="font-medium">{report.label}</div>
                          <div className="text-sm opacity-75">{report.description}</div>
                        </div>
                        {report.sensitive && (
                          <div className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs rounded-full">
                            Sensitive
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Complete Information Option */}
              <div>
                <label className="block text-sm font-medium mb-3">Additional Options</label>
                <button
                  onClick={() => setIncludeSensitive(!includeSensitive)}
                  className={`w-full p-4 border rounded-lg transition-colors text-left ${
                    includeSensitive && selectedReportType === 'full'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                      : isDark 
                        ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                        : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Settings className="h-5 w-5" />
                    <div className="flex-1">
                      <div className="font-medium">Include Sensitive Data</div>
                      <div className="text-sm opacity-75">Salary, bank details & benefits (for full report only)</div>
                    </div>
                    <div className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs rounded-full">
                      Sensitive
                    </div>
                  </div>
                </button>
              </div>

              {/* Current Filter Info */}
              {filteredEmployees.length !== employees.length && (
                <div className={`p-4 rounded-lg ${
                  isDark ? 'bg-blue-900/20 border border-blue-700' : 'bg-blue-50 border border-blue-200'
                }`}>
                  <div className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">
                    Filtered Data
                  </div>
                  <div className="text-xs text-blue-600 dark:text-blue-400">
                    Downloading {filteredEmployees.length} of {employees.length} employees
                  </div>
                </div>
              )}

              {/* Preview */}
              <div>
                <label className="block text-sm font-medium mb-2">Download Preview</label>
                <div className={`p-3 rounded-lg border ${
                  isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="text-sm">
                    <div className="font-medium">Filename:</div>
                    <div className="font-mono text-xs opacity-75">
                      employees_{new Date().toISOString().split('T')[0]}
                      {filteredEmployees.length !== employees.length ? '_filtered' : ''}
                      {includeSensitive ? '_sensitive' : ''}
                      {selectedReportType !== 'full' ? `_${selectedReportType}` : ''}
                      .{selectedFormat}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className={`flex items-center justify-end space-x-3 p-6 border-t ${
              isDark ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <button
                onClick={() => {
                  setShowDownloadModal(false);
                  resetDownloadOptions();
                }}
                className={`px-4 py-2 border rounded-lg transition-colors ${
                  isDark 
                    ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                    : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleDownload}
                disabled={downloadLoading}
                className={`px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center space-x-2 ${
                  downloadLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {downloadLoading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    <span>Downloading...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllEmployees; 