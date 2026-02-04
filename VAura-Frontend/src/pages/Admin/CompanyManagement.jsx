import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCompany } from '../../context/CompanyContext';
import { useForm } from 'react-hook-form';
import {
  Plus as PlusIcon,
  Search as SearchIcon,
  Eye as EyeIcon,
  Edit as EditIcon,
  Building as BuildingOfficeIcon,
  Mail as EnvelopeIcon,
  Phone as PhoneIcon,
  MapPin as MapPinIcon,
  Globe as GlobeAltIcon,
  Users as UserGroupIcon,
  CheckCircle as CheckCircleIcon,
  XCircle as XCircleIcon,
  Calendar as CalendarIcon,
  Trash as TrashIcon,
  Pencil as PencilIcon,
  Palette as PaletteIcon,
  Clock as ClockIcon,
  AlertCircle as AlertCircleIcon,
  Filter as FilterIcon,
  Download as DownloadIcon,
  MoreVertical as MoreVerticalIcon,
  Building2 as Building2Icon,
  Star as StarIcon,
  Activity as ActivityIcon,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  List,
  Zap,
  TrendingUp,
  Image
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LoadingSpinner from '../../components/LoadingSpinner';
import ColorSelector from '../../components/ColorSelector';
import LogoUpload from '../../components/LogoUpload';
import config from '../../config/config';

const CompanyManagement = () => {
  const { admin } = useAuth();
  const {
    companies,
    isLoading,
    pagination,
    getAllCompanies,
    createCompany,
    updateCompany,
    activateCompany,
    deactivateCompany,
    deleteCompany,
  } = useCompany();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [approvalAction, setApprovalAction] = useState(null);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'pending'
  const [viewMode, setViewMode] = useState('table'); // 'table', 'grid'
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [pendingPagination, setPendingPagination] = useState(null);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    active: 0
  });
  const [logoFile, setLogoFile] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  // Watch the color field to show preview
  const watchedColor = watch('color');

  useEffect(() => {
    if (activeTab === 'all') {
    getAllCompanies(currentPage, 10, searchTerm);
    } else if (activeTab === 'pending') {
      fetchPendingCompanies(currentPage, 10, searchTerm);
    }
    fetchStats();
  }, [getAllCompanies, currentPage, searchTerm, activeTab]);



  // Fetch stats
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${config.API_BASE_URL}/admin/companies/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setStats({
          total: result.data.total || 0,
          approved: result.data.active || 0,
          pending: pendingCompanies.length,
          active: result.data.active || 0
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch pending companies
  const fetchPendingCompanies = async (page = 1, limit = 10, search = '') => {
    try {
      setPendingLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${config.API_BASE_URL}/admin/companies/pending?page=${page}&limit=${limit}&search=${search}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const result = await response.json();
      if (result.success) {
        setPendingCompanies(result.data.companies);
        setPendingPagination(result.data.pagination);
        setStats(prev => ({ ...prev, pending: result.data.companies.length }));
      }
    } catch (error) {
      console.error('Error fetching pending companies:', error);
    } finally {
      setPendingLoading(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  // Industry options
  const industryOptions = [
    'Technology',
    'Healthcare',
    'Finance',
    'Education',
    'Manufacturing',
    'Retail',
    'Consulting',
    'Real Estate',
    'Transportation',
    'Entertainment',
    'Other',
  ];

  // Company size options
  const companySizeOptions = [
    '1-10',
    '11-50',
    '51-200',
    '201-500',
    '501-1000',
    '1000+',
  ];

  const onCreateCompany = async (data) => {
    try {
      let logoUrl = data.logoUrl;
      
      // Upload logo file if selected
      if (logoFile) {
        const formData = new FormData();
        formData.append('logo', logoFile);
        
        const uploadResponse = await fetch(`${config.API_BASE_URL}/upload/company-logo-auth`, {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        const uploadData = await uploadResponse.json();
        if (uploadData.success) {
          logoUrl = uploadData.data.fileUrl;
        }
      }
      
      // Create company with logo URL
      const companyData = { ...data, logoUrl };
      const result = await createCompany(companyData);
      
      if (result.success) {
        setShowCreateModal(false);
        setLogoFile(null);
        reset();
        getAllCompanies(currentPage, 10, searchTerm);
        fetchStats();
      }
    } catch (error) {
      console.error('Error creating company:', error);
    }
  };

  const onUpdateCompany = async (data) => {
    try {
      let logoUrl = data.logoUrl;
      
      // Upload logo file if selected
      if (logoFile) {
        const formData = new FormData();
        formData.append('logo', logoFile);
        
        const uploadResponse = await fetch(`${config.API_BASE_URL}/upload/company-logo-auth`, {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        const uploadData = await uploadResponse.json();
        if (uploadData.success) {
          logoUrl = uploadData.data.fileUrl;
        }
      }
      
      // Update company with logo URL
      const companyData = { ...data, logoUrl };
      const result = await updateCompany(selectedCompany._id, companyData);
      
      if (result.success) {
        setShowEditModal(false);
        setSelectedCompany(null);
        setLogoFile(null);
        reset();
        getAllCompanies(currentPage, 10, searchTerm);
      }
    } catch (error) {
      console.error('Error updating company:', error);
    }
  };

  const handleCompanyAction = async (action, companyId) => {
    if (action === 'activate' || action === 'deactivate') {
      // Show confirmation dialog for activate/deactivate
      const company = companies.find(c => c._id === companyId);
      setSelectedCompany(company);
      setConfirmAction(action);
      setShowConfirmModal(true);
    } else if (action === 'delete') {
      if (window.confirm('Are you sure you want to delete this company?')) {
        await deleteCompany(companyId);
        getAllCompanies(currentPage, 10, searchTerm);
        fetchStats();
      }
    }
  };

  const handleConfirmAction = async () => {
    if (confirmAction === 'activate') {
      await activateCompany(selectedCompany._id);
    } else if (confirmAction === 'deactivate') {
      await deactivateCompany(selectedCompany._id);
    }
    
    setShowConfirmModal(false);
    setConfirmAction(null);
    setSelectedCompany(null);
    getAllCompanies(currentPage, 10, searchTerm);
    fetchStats();
  };

  const handleCancelAction = () => {
    setShowConfirmModal(false);
    setConfirmAction(null);
    setSelectedCompany(null);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Handle company approval/rejection
  const handleCompanyApproval = (company, action) => {
    setSelectedCompany(company);
    setApprovalAction(action);
    setApprovalNotes('');
    setShowApprovalModal(true);
  };

  const handleApprovalSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      const endpoint = approvalAction === 'approve' ? 'approve' : 'reject';
      
      const response = await fetch(
        `${config.API_BASE_URL}/admin/companies/${selectedCompany._id}/${endpoint}`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ approvalNotes })
        }
      );

      const result = await response.json();
      if (result.success) {
        setShowApprovalModal(false);
        setApprovalNotes('');
        setSelectedCompany(null);
        setApprovalAction(null);
        
        // Refresh the appropriate list
        if (activeTab === 'pending') {
          fetchPendingCompanies(currentPage, 10, searchTerm);
        } else {
          getAllCompanies(currentPage, 10, searchTerm);
        }
        fetchStats();
      } else {
        alert(result.message || 'Failed to update company status');
      }
    } catch (error) {
      console.error('Error updating company status:', error);
      alert('Failed to update company status');
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchTerm('');
  };

  const handleEdit = (company) => {
    setSelectedCompany(company);
    setLogoFile(null); // Clear any selected logo file
    
    // Set form values for editing
    setValue('name', company.name);
    setValue('registrationNumber', company.registrationNumber);
    setValue('email', company.email);
    setValue('phone', company.phone);
    setValue('website', company.website);
    setValue('address.street', company.address.street);
    setValue('address.city', company.address.city);
    setValue('address.state', company.address.state);
    setValue('address.postalCode', company.address.postalCode);
    setValue('address.country', company.address.country);
    setValue('industry', company.industry);
    setValue('companySize', company.companySize);
    setValue('description', company.description);
    setValue('logoUrl', company.logoUrl);
    setValue('color', company.color || '#3B82F6'); // Default to blue if no color
    
    setShowEditModal(true);
  };

  const handleView = (company) => {
    setSelectedCompany(company);
    setShowViewModal(true);
  };

  const CompanyCard = ({ company }) => (
    <motion.div
      variants={itemVariants}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 overflow-hidden group"
    >
      {/* Card Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            {company.logoUrl && company.logoUrl.trim() !== '' ? (
              <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-600">
                <img 
                  src={company.logoUrl} 
                  alt={`${company.name} logo`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div 
                  className="w-full h-full flex items-center justify-center"
                  style={{ backgroundColor: company.color || '#3B82F6' }}
                >
                  <BuildingOfficeIcon className="h-6 w-6 text-white" />
                </div>
              </div>
            ) : (
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
                style={{ backgroundColor: company.color || '#3B82F6' }}
              >
                <BuildingOfficeIcon className="h-6 w-6 text-white" />
              </div>
            )}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {company.name}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {company.industry}
              </p>
              <div className="flex items-center mt-1 space-x-2">
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                  company.status === 'pending'
                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                    : company.isActive
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                }`}>
                  {activeTab === 'pending' 
                    ? company.status.charAt(0).toUpperCase() + company.status.slice(1)
                    : company.status === 'pending'
                    ? 'Pending Approval'
                    : company.isActive ? 'Active' : 'Inactive'
                  }
                </span>
                {company.sourceRegistration && (
                  <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                    <Zap className="h-3 w-3 mr-1" />
                    From Registration
                  </span>
                )}
                {company.logoUrl && company.logoUrl.trim() !== '' && (
                  <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400">
                    <Image className="h-3 w-3 mr-1" />
                    Has Logo
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handleView(company)}
              className="p-2 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <EyeIcon className="h-4 w-4" />
            </button>
            {company.status === 'pending' ? (
              <>
                <button
                  onClick={() => handleCompanyApproval(company, 'approve')}
                  className="p-2 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                >
                  <CheckCircleIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleCompanyApproval(company, 'reject')}
                  className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                >
                  <XCircleIcon className="h-4 w-4" />
                </button>
              </>
            ) : activeTab === 'all' && company.status !== 'pending' && (
              <button
                onClick={() => handleEdit(company)}
                className="p-2 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <EditIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="px-6 pb-4">
        <div className="space-y-3">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <EnvelopeIcon className="h-4 w-4 mr-2" />
            {company.email}
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <PhoneIcon className="h-4 w-4 mr-2" />
            {company.phone}
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <UserGroupIcon className="h-4 w-4 mr-2" />
            {company.employees ? 
              `${company.employees} employees` : 
              company.companySize ? 
                `${company.companySize} employees` :
                'Size not specified'
            }
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>Created {new Date(company.createdAt).toLocaleDateString()}</span>
          <span>Reg: {company.registrationNumber}</span>
        </div>
      </div>
    </motion.div>
  );

  if ((isLoading && !companies.length && activeTab === 'all') || 
      (pendingLoading && !pendingCompanies.length && activeTab === 'pending')) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <motion.div 
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Company Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage and oversee all companies in your VAura system
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setViewMode(viewMode === 'table' ? 'grid' : 'table')}
            className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {viewMode === 'table' ? <Grid3X3 className="h-5 w-5" /> : <List className="h-5 w-5" />}
          </button>
          <button className="btn-secondary">
            <DownloadIcon className="h-4 w-4 mr-2" />
            Export
          </button>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
            Add Company
        </button>
      </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Companies</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <div className="p-3 bg-white/20 rounded-lg">
              <Building2Icon className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-blue-100 text-sm">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>All registered companies</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Active Companies</p>
              <p className="text-3xl font-bold">{stats.active}</p>
            </div>
            <div className="p-3 bg-white/20 rounded-lg">
              <CheckCircleIcon className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-green-100 text-sm">
            <ActivityIcon className="h-4 w-4 mr-1" />
            <span>Currently operational</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Pending Approval</p>
              <p className="text-3xl font-bold">{stats.pending}</p>
            </div>
            <div className="p-3 bg-white/20 rounded-lg">
              <ClockIcon className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-orange-100 text-sm">
            <AlertCircleIcon className="h-4 w-4 mr-1" />
            <span>Awaiting review</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Success Rate</p>
              <p className="text-3xl font-bold">{stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}%</p>
            </div>
            <div className="p-3 bg-white/20 rounded-lg">
              <StarIcon className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-purple-100 text-sm">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>Approval rate</span>
          </div>
        </div>
      </motion.div>

      {/* Filters and Search */}
      <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search companies..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>

          {/* Tabs */}
          <div className="flex rounded-lg bg-gray-100 dark:bg-gray-700 p-1">
            <button
              onClick={() => handleTabChange('all')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'all'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              <BuildingOfficeIcon className="h-4 w-4 mr-2" />
              All Companies
              <span className="ml-2 px-2 py-0.5 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs rounded-full">
                {stats.total}
              </span>
            </button>
            <button
              onClick={() => handleTabChange('pending')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'pending'
                  ? 'bg-white dark:bg-gray-800 text-orange-600 dark:text-orange-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              <ClockIcon className="h-4 w-4 mr-2" />
              Pending Approval
              {stats.pending > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs rounded-full">
                  {stats.pending}
                </span>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Companies Display */}
      <motion.div variants={itemVariants}>
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {(activeTab === 'all' ? companies : pendingCompanies).map((company) => (
                <CompanyCard key={company._id} company={company} />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden">
        <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Industry
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {activeTab === 'pending' ? 'Employees' : 'Size'}
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    {activeTab === 'pending' && (
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Requested By
                      </th>
                    )}
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                  {(activeTab === 'all' ? companies : pendingCompanies).map((company) => (
                    <motion.tr 
                      key={company._id}
                      variants={itemVariants}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <td className="px-6 py-4">
                    <div className="flex items-center">
                      {company.logoUrl && company.logoUrl.trim() !== '' ? (
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                          <img 
                            src={company.logoUrl} 
                            alt={`${company.name} logo`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                          <div 
                            className="w-full h-full flex items-center justify-center"
                            style={{ backgroundColor: company.color || '#3B82F6' }}
                          >
                            <BuildingOfficeIcon className="h-5 w-5 text-white" />
                          </div>
                        </div>
                      ) : (
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: company.color || '#3B82F6' }}
                        >
                          <BuildingOfficeIcon className="h-5 w-5 text-white" />
                        </div>
                      )}
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {company.name}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {company.registrationNumber}
                            </div>
                            {company.sourceRegistration && (
                              <div className="flex items-center mt-1">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                                  <Zap className="h-3 w-3 mr-1" />
                                  Registration
                                </span>
                              </div>
                            )}
                      </div>
                    </div>
                  </td>
                      <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 dark:text-gray-100">
                      <div className="flex items-center">
                            <EnvelopeIcon className="h-4 w-4 text-gray-400 mr-2" />
                        {company.email}
                      </div>
                      <div className="flex items-center mt-1">
                            <PhoneIcon className="h-4 w-4 text-gray-400 mr-2" />
                        {company.phone}
                      </div>
                    </div>
                  </td>
                      <td className="px-6 py-4">
                    <span className="text-sm text-gray-900 dark:text-gray-100">
                      {company.industry}
                    </span>
                  </td>
                      <td className="px-6 py-4">
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                          {company.employees ? 
                            `${company.employees} employees` : 
                            company.companySize ? 
                              `${company.companySize} employees` :
                              'Size not specified'
                          }
                    </span>
                  </td>
                      <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          activeTab === 'pending'
                            ? company.status === 'pending'
                              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                              : company.status === 'approved'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                              : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                            : company.status === 'pending'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                            : company.isActive
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                    }`}>
                          {activeTab === 'pending' 
                            ? company.status.charAt(0).toUpperCase() + company.status.slice(1)
                            : company.status === 'pending'
                            ? 'Pending Approval'
                            : company.isActive ? 'Active' : 'Inactive'
                          }
                    </span>
                  </td>
                      {activeTab === 'pending' && (
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 dark:text-gray-100">
                            {company.sourceRegistration ? (
                              <div>
                                <div className="font-medium">
                                  {company.sourceRegistration.firstName} {company.sourceRegistration.lastName}
                                </div>
                                <div className="text-gray-500 dark:text-gray-400">
                                  {company.sourceRegistration.email}
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-500 dark:text-gray-400">Manual Creation</span>
                            )}
                          </div>
                        </td>
                      )}
                      <td className="px-6 py-4">
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                          <CalendarIcon className="h-4 w-4 mr-2" />
                      {new Date(company.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleView(company)}
                            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                          {company.status === 'pending' ? (
                            <>
                      <button
                                onClick={() => handleCompanyApproval(company, 'approve')}
                                className="p-2 rounded-lg text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                      >
                                <CheckCircleIcon className="h-4 w-4" />
                      </button>
                        <button
                                onClick={() => handleCompanyApproval(company, 'reject')}
                                className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <XCircleIcon className="h-4 w-4" />
                        </button>
                            </>
                          ) : activeTab === 'all' && company.status !== 'pending' && (
                        <button
                              onClick={() => handleEdit(company)}
                              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                              <EditIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                    </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
            {((activeTab === 'all' && pagination && pagination.totalPages > 1) || 
              (activeTab === 'pending' && pendingPagination && pendingPagination.pages > 1)) && (
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-600">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                    {activeTab === 'all' && pagination ? (
                      <>
                Showing {(currentPage - 1) * pagination.itemsPerPage + 1} to{' '}
                {Math.min(currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
                {pagination.totalItems} results
                      </>
                    ) : activeTab === 'pending' && pendingPagination ? (
                      <>
                        Showing {(currentPage - 1) * pendingPagination.limit + 1} to{' '}
                        {Math.min(currentPage * pendingPagination.limit, pendingPagination.total)} of{' '}
                        {pendingPagination.total} results
                      </>
                    ) : null}
              </div>
                  <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                      <ChevronLeft className="h-4 w-4" />
                </button>
                    <span className="px-3 py-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                      {currentPage}
                    </span>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === (activeTab === 'all' ? pagination?.totalPages : pendingPagination?.pages)}
                      className="p-2 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                      <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
        )}
      </motion.div>

      {/* Empty State */}
      {((activeTab === 'all' && companies.length === 0) || 
        (activeTab === 'pending' && pendingCompanies.length === 0)) && !isLoading && !pendingLoading && (
        <motion.div variants={itemVariants} className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6">
            <BuildingOfficeIcon className="h-12 w-12 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">
            {activeTab === 'all' ? 'No companies found' : 'No pending companies'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {activeTab === 'all' 
              ? 'Get started by adding your first company to the system.' 
              : 'There are no companies waiting for approval at the moment.'
            }
          </p>
          {activeTab === 'all' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Your First Company
            </button>
          )}
        </motion.div>
      )}

      {/* Create Company Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">Add New Company</h3>
            
            <form onSubmit={handleSubmit(onCreateCompany)} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    className="form-input"
                    {...register('name', { required: 'Company name is required' })}
                  />
                  {errors.name && <p className="form-error">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="form-label">Registration Number</label>
                  <input
                    type="text"
                    className="form-input"
                    {...register('registrationNumber', { required: 'Registration number is required' })}
                  />
                  {errors.registrationNumber && <p className="form-error">{errors.registrationNumber.message}</p>}
                </div>

                <div>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    {...register('email', { required: 'Email is required' })}
                  />
                  {errors.email && <p className="form-error">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    {...register('phone', { required: 'Phone is required' })}
                  />
                  {errors.phone && <p className="form-error">{errors.phone.message}</p>}
                </div>

                <div>
                  <label className="form-label">Website</label>
                  <input
                    type="url"
                    className="form-input"
                    {...register('website')}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="form-label">Company Logo</label>
                  <LogoUpload
                    onFileSelect={(file) => setLogoFile(file)}
                    onFileRemove={() => {
                      setLogoFile(null);
                      setValue('logoUrl', '');
                    }}
                    currentLogoUrl={watch('logoUrl')}
                    className="mt-2"
                  />
                </div>

                {/* Company Color */}
                <div className="md:col-span-2">
                  <ColorSelector
                    label="Company Color"
                    value={watchedColor}
                    onChange={(color) => setValue('color', color)}
                    error={errors.color?.message}
                    tooltip="This color will also appear in employee identification"
                    required
                  />
                  <input
                    type="hidden"
                    {...register('color', { 
                      required: 'Company color is required',
                      pattern: {
                        value: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
                        message: 'Please enter a valid hex color code'
                      }
                    })}
                  />
                </div>
              </div>

              {/* Address Information */}
              <div>
                <h4 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-4">Address Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="form-label">Street Address</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.street', { required: 'Street address is required' })}
                    />
                    {errors.address?.street && <p className="form-error">{errors.address.street.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.city', { required: 'City is required' })}
                    />
                    {errors.address?.city && <p className="form-error">{errors.address.city.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">State</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.state', { required: 'State is required' })}
                    />
                    {errors.address?.state && <p className="form-error">{errors.address.state.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Postal Code</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.postalCode', { required: 'Postal code is required' })}
                    />
                    {errors.address?.postalCode && <p className="form-error">{errors.address.postalCode.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Country</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.country', { required: 'Country is required' })}
                    />
                    {errors.address?.country && <p className="form-error">{errors.address.country.message}</p>}
                  </div>
                </div>
              </div>

              {/* Business Information */}
              <div>
                <h4 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-4">Business Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Industry</label>
                    <select
                      className="form-input"
                      {...register('industry', { required: 'Industry is required' })}
                    >
                      <option value="">Select industry</option>
                      {industryOptions.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                    </select>
                    {errors.industry && <p className="form-error">{errors.industry.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Company Size</label>
                    <select
                      className="form-input"
                      {...register('companySize', { required: 'Company size is required' })}
                    >
                      <option value="">Select size</option>
                      {companySizeOptions.map((size) => (
                        <option key={size} value={size}>
                          {size} employees
                        </option>
                      ))}
                    </select>
                    {errors.companySize && <p className="form-error">{errors.companySize.message}</p>}
                  </div>

                  <div className="md:col-span-2">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-input"
                      rows={4}
                      {...register('description')}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    reset();
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary"
                >
                  {isSubmitting ? 'Creating...' : 'Create Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Company Modal */}
      {showEditModal && selectedCompany && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">Edit Company</h3>
            
            <form onSubmit={handleSubmit(onUpdateCompany)} className="space-y-6">
              {/* Same form fields as create modal */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    className="form-input"
                    {...register('name', { required: 'Company name is required' })}
                  />
                  {errors.name && <p className="form-error">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="form-label">Registration Number</label>
                  <input
                    type="text"
                    className="form-input"
                    {...register('registrationNumber', { required: 'Registration number is required' })}
                  />
                  {errors.registrationNumber && <p className="form-error">{errors.registrationNumber.message}</p>}
                </div>

                <div>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    {...register('email', { required: 'Email is required' })}
                  />
                  {errors.email && <p className="form-error">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    {...register('phone', { required: 'Phone is required' })}
                  />
                  {errors.phone && <p className="form-error">{errors.phone.message}</p>}
                </div>

                <div>
                  <label className="form-label">Website</label>
                  <input
                    type="url"
                    className="form-input"
                    {...register('website')}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="form-label">Company Logo</label>
                  <LogoUpload
                    onFileSelect={(file) => setLogoFile(file)}
                    onFileRemove={() => {
                      setLogoFile(null);
                      setValue('logoUrl', '');
                    }}
                    currentLogoUrl={watch('logoUrl')}
                    className="mt-2"
                  />
                </div>

                {/* Company Color */}
                <div className="md:col-span-2">
                  <ColorSelector
                    label="Company Color"
                    value={watchedColor}
                    onChange={(color) => setValue('color', color)}
                    error={errors.color?.message}
                    tooltip="This color will also appear in employee identification"
                    required
                  />
                  <input
                    type="hidden"
                    {...register('color', { 
                      required: 'Company color is required',
                      pattern: {
                        value: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
                        message: 'Please enter a valid hex color code'
                      }
                    })}
                  />
                </div>
              </div>

              {/* Address Information */}
              <div>
                <h4 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-4">Address Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="form-label">Street Address</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.street', { required: 'Street address is required' })}
                    />
                    {errors.address?.street && <p className="form-error">{errors.address.street.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.city', { required: 'City is required' })}
                    />
                    {errors.address?.city && <p className="form-error">{errors.address.city.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">State</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.state', { required: 'State is required' })}
                    />
                    {errors.address?.state && <p className="form-error">{errors.address.state.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Postal Code</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.postalCode', { required: 'Postal code is required' })}
                    />
                    {errors.address?.postalCode && <p className="form-error">{errors.address.postalCode.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Country</label>
                    <input
                      type="text"
                      className="form-input"
                      {...register('address.country', { required: 'Country is required' })}
                    />
                    {errors.address?.country && <p className="form-error">{errors.address.country.message}</p>}
                  </div>
                </div>
              </div>

              {/* Business Information */}
              <div>
                <h4 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-4">Business Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Industry</label>
                    <select
                      className="form-input"
                      {...register('industry', { required: 'Industry is required' })}
                    >
                      <option value="">Select industry</option>
                      {industryOptions.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                    </select>
                    {errors.industry && <p className="form-error">{errors.industry.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">Company Size</label>
                    <select
                      className="form-input"
                      {...register('companySize', { required: 'Company size is required' })}
                    >
                      <option value="">Select size</option>
                      {companySizeOptions.map((size) => (
                        <option key={size} value={size}>
                          {size} employees
                        </option>
                      ))}
                    </select>
                    {errors.companySize && <p className="form-error">{errors.companySize.message}</p>}
                  </div>

                  <div className="md:col-span-2">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-input"
                      rows={4}
                      {...register('description')}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedCompany(null);
                    reset();
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary"
                >
                  {isSubmitting ? 'Updating...' : 'Update Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Company Modal */}
      {showViewModal && selectedCompany && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Company Details</h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-6">
              {/* Company Header */}
              <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                {selectedCompany.logoUrl && selectedCompany.logoUrl.trim() !== '' ? (
                  <div className="h-16 w-16 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                    <img 
                      src={selectedCompany.logoUrl} 
                      alt={`${selectedCompany.name} logo`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div 
                      className="w-full h-full flex items-center justify-center"
                      style={{ backgroundColor: selectedCompany.color || '#3B82F6' }}
                    >
                      <BuildingOfficeIcon className="h-8 w-8 text-white" />
                    </div>
                  </div>
                ) : (
                  <div 
                    className="h-16 w-16 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: selectedCompany.color || '#3B82F6' }}
                  >
                    <BuildingOfficeIcon className="h-8 w-8 text-white" />
                  </div>
                )}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {selectedCompany.name}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400">
                    Registration: {selectedCompany.registrationNumber}
                  </p>
                  <div className="flex items-center space-x-3 mt-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      selectedCompany.isActive
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                    }`}>
                      {selectedCompany.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                      {selectedCompany.companySize} employees
                    </span>
                  </div>
                </div>
              </div>

              {/* Company Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Contact Information
                  </h5>
                  
                  <div className="flex items-center space-x-3">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCompany.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <PhoneIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCompany.phone}</p>
                    </div>
                  </div>

                  {selectedCompany.website && (
                    <div className="flex items-center space-x-3">
                      <GlobeAltIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Website</p>
                        <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCompany.website}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-3">
                    <MapPinIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Address</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {selectedCompany.address.street}<br />
                        {selectedCompany.address.city}, {selectedCompany.address.state} {selectedCompany.address.postalCode}<br />
                        {selectedCompany.address.country}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Business Information
                  </h5>
                  
                  <div className="flex items-center space-x-3">
                    <BuildingOfficeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Industry</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCompany.industry}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <UserGroupIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Company Size</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCompany.companySize} employees</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <PaletteIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Company Color</p>
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-6 h-6 rounded border border-gray-300 dark:border-gray-600"
                          style={{ backgroundColor: selectedCompany.color || '#3B82F6' }}
                        />
                        <p className="text-sm text-gray-900 dark:text-gray-100">{selectedCompany.color || '#3B82F6'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Created</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {new Date(selectedCompany.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Updated</p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {new Date(selectedCompany.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              {selectedCompany.description && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-3">
                    Description
                  </h5>
                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    {selectedCompany.description}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    handleEdit(selectedCompany);
                  }}
                  className="inline-flex items-center px-4 py-2 text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                >
                  <PencilIcon className="h-4 w-4 mr-2" />
                  Edit Company
                </button>
                {selectedCompany.isActive ? (
                  <button
                    onClick={() => {
                      handleCompanyAction('deactivate', selectedCompany._id);
                      setShowViewModal(false);
                    }}
                    className="inline-flex items-center px-4 py-2 text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  >
                    <XCircleIcon className="h-4 w-4 mr-2" />
                    Deactivate
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleCompanyAction('activate', selectedCompany._id);
                      setShowViewModal(false);
                    }}
                    className="inline-flex items-center px-4 py-2 text-sm bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                  >
                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                    Activate
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && selectedCompany && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                confirmAction === 'activate' 
                  ? 'bg-green-100 dark:bg-green-900/30' 
                  : 'bg-red-100 dark:bg-red-900/30'
              }`}>
                {confirmAction === 'activate' ? (
                  <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                ) : (
                  <XCircleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
                )}
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                  {confirmAction === 'activate' ? 'Activate Company' : 'Deactivate Company'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This action will change the company's status.
                </p>
              </div>
            </div>

            <div className="mb-6">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div 
                    className="h-10 w-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: selectedCompany.color || '#3B82F6' }}
                  >
                    <BuildingOfficeIcon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{selectedCompany.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Registration: {selectedCompany.registrationNumber}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    Are you sure you want to {confirmAction} <strong>{selectedCompany.name}</strong>?
                    {confirmAction === 'activate' 
                      ? ' This will make the company active and accessible in the system.' 
                      : ' This will make the company inactive and restrict access to its features.'
                    }
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={handleCancelAction}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                  confirmAction === 'activate'
                    ? 'bg-green-600 hover:bg-green-700 focus:ring-2 focus:ring-green-500'
                    : 'bg-red-600 hover:bg-red-700 focus:ring-2 focus:ring-red-500'
                }`}
              >
                {confirmAction === 'activate' ? (
                  <>
                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                    Activate Company
                  </>
                ) : (
                  <>
                    <XCircleIcon className="h-4 w-4 mr-2" />
                    Deactivate Company
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Company Approval Modal */}
      {showApprovalModal && selectedCompany && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <motion.div 
            className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-2xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <div className="flex items-center mb-6">
              <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                approvalAction === 'approve' 
                  ? 'bg-green-100 dark:bg-green-900/30' 
                  : 'bg-red-100 dark:bg-red-900/30'
              }`}>
                {approvalAction === 'approve' ? (
                  <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                ) : (
                  <XCircleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
      )}
    </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {approvalAction === 'approve' ? 'Approve Company' : 'Reject Company'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedCompany.name}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {approvalAction === 'approve' ? 'Approval Notes (Optional)' : 'Rejection Reason'}
              </label>
              <textarea
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder={approvalAction === 'approve' 
                  ? 'Add any notes about the approval...' 
                  : 'Please provide a reason for rejection...'
                }
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowApprovalModal(false);
                  setApprovalNotes('');
                  setSelectedCompany(null);
                  setApprovalAction(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApprovalSubmit}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                  approvalAction === 'approve'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {approvalAction === 'approve' ? 'Approve Company' : 'Reject Company'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default CompanyManagement; 