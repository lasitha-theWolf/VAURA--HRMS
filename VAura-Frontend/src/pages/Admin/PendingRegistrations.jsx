import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Building, 
  Mail, 
  Phone, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Clock, 
  AlertCircle,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  User,
  MapPin,
  Briefcase,
  Hash,
  TrendingUp,
  Activity,
  Star,
  ChevronRight,
  ChevronLeft,
  Grid3X3,
  List,
  Zap,
  Building2,
  ArrowRight,
  FileText,
  Globe,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import config from '../../config/config';
import LoadingSpinner from '../../components/LoadingSpinner';

const PendingRegistrations = () => {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRegistrations, setTotalRegistrations] = useState(0);
  const [viewMode, setViewMode] = useState('table'); // 'table', 'grid'
  const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'approved', 'rejected', 'all'
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    needsAssignment: 0
  });

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  useEffect(() => {
    fetchRegistrations();
    fetchStats();
  }, [currentPage, activeTab]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${config.API_BASE_URL}/admin/hr-management/registration-statistics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setStats({
          total: result.data.total || 0,
          pending: result.data.pending || 0,
          approved: result.data.approved || 0,
          rejected: result.data.rejected || 0,
          needsAssignment: result.data.approved || 0 // Approved HRs needing company assignment
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      let endpoint = '';
      
      switch (activeTab) {
        case 'pending':
          endpoint = 'pending-registrations';
          break;
        case 'approved':
          endpoint = 'approved-registrations';
          break;
        case 'rejected':
          endpoint = 'rejected-registrations';
          break;
        case 'all':
          endpoint = 'all-registrations';
          break;
        default:
          endpoint = 'pending-registrations';
      }
      
      const response = await fetch(
        `${config.API_BASE_URL}/admin/hr-management/${endpoint}?page=${currentPage}&limit=10`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        setRegistrations(data.data.registrations);
        setTotalPages(data.data.pagination.pages);
        setTotalRegistrations(data.data.pagination.total);
      } else {
        console.error('Error fetching registrations:', data.message);
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (registrationId) => {
    try {
      setProcessing(true);
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${config.API_BASE_URL}/admin/hr-management/registration/${registrationId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: 'approved',
            approvalNotes: approvalNotes
          })
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        // Update the registration status in the list
        setRegistrations(prev => prev.map(reg => 
          reg._id === registrationId 
            ? { ...reg, status: 'approved' }
            : reg
        ));
        setShowModal(false);
        setApprovalNotes('');
        setSelectedRegistration(null);
        
        // Refresh stats
        fetchStats();
        
        // Show success message with toast
        toast.success(
          <div>
            <p className="font-semibold">✅ HR Registration Approved!</p>
            <p className="text-sm mt-1">A premium welcome email has been sent to the HR user with complete setup instructions.</p>
          </div>,
          { duration: 5000 }
        );
      } else {
        toast.error(data.message || 'Error approving registration');
      }
    } catch (error) {
      console.error('Error approving registration:', error);
      toast.error('Error approving registration');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (registrationId) => {
    if (!approvalNotes.trim()) {
      toast.error('Please provide rejection notes');
      return;
    }

    try {
      setProcessing(true);
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${config.API_BASE_URL}/admin/hr-management/registration/${registrationId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: 'rejected',
            approvalNotes: approvalNotes
          })
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        // Remove the rejected registration from the list
        setRegistrations(prev => prev.filter(reg => reg._id !== registrationId));
        setShowModal(false);
        setApprovalNotes('');
        setSelectedRegistration(null);
        
        // Refresh stats
        fetchStats();
        
        // Show success message with toast
        toast.success(
          <div>
            <p className="font-semibold">❌ Registration Rejected</p>
            <p className="text-sm mt-1">A notification email has been sent to the applicant with feedback.</p>
          </div>,
          { duration: 5000 }
        );
      } else {
        toast.error(data.message || 'Error rejecting registration');
      }
    } catch (error) {
      console.error('Error rejecting registration:', error);
      toast.error('Error rejecting registration');
    } finally {
      setProcessing(false);
    }
  };

  const handleAssignCompanies = (registration) => {
    // Navigate to the new company assignment page
    navigate(`/admin/hr-assignment/${registration._id}`);
  };

  const openModal = (registration) => {
    setSelectedRegistration(registration);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRegistration(null);
    setApprovalNotes('');
  };

  const filteredRegistrations = registrations.filter(registration =>
    registration.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    registration.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    registration.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    registration.companies.some(company => 
      company.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const RegistrationCard = ({ registration }) => (
    <motion.div
      variants={itemVariants}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 overflow-hidden group h-full flex flex-col"
    >
      {/* Card Header */}
      <div className="p-4 sm:p-6 pb-4 flex-shrink-0">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-3 sm:space-x-4 flex-1 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
              <User className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {registration.firstName} {registration.lastName}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 break-all">
                {registration.email}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-1 flex-shrink-0 ml-2">
            <button
              onClick={() => openModal(registration)}
              className="flex items-center px-2 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all duration-200 text-xs font-medium border border-blue-200 dark:border-blue-700 hover:border-blue-300 dark:hover:border-blue-600"
              title="View and Review Registration Details"
            >
              <Eye className="h-3 w-3" />
            </button>
            {registration.status === 'pending' && (
              <button
                onClick={() => handleAssignCompanies(registration)}
                className="flex items-center px-2 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 transition-all duration-200 text-xs font-medium border border-green-200 dark:border-green-700 hover:border-green-300 dark:hover:border-green-600"
                title="Assign Companies to this Registration"
              >
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
            {registration.status === 'approved' && (
              <span className="flex items-center px-2.5 py-1.5 text-xs text-green-600 dark:text-green-400 font-medium bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                <CheckCircle className="h-3 w-3 mr-1" />
                ✓ Approved
              </span>
            )}
            {registration.status === 'rejected' && (
              <span className="flex items-center px-2.5 py-1.5 text-xs text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-700">
                <XCircle className="h-3 w-3 mr-1" />
                ✗ Rejected
              </span>
            )}
          </div>
        </div>
        
        {/* Status Tags Section - Aligned with content */}
        <div className="flex items-center space-x-2 flex-wrap">
          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
            registration.status === 'pending'
              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
              : registration.status === 'approved'
              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
              : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
          }`}>
            {registration.status.charAt(0).toUpperCase() + registration.status.slice(1)}
          </span>
          <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
            <Building className="h-3 w-3 mr-1" />
            {registration.companies.length} {registration.companies.length === 1 ? 'Company' : 'Companies'}
          </span>
          {registration.assignedCompanies && registration.assignedCompanies.length > 0 ? (
            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">
              <CheckCircle className="h-3 w-3 mr-1" />
              {registration.assignedCompanies.length} Assigned • Ready to Approve
            </span>
          ) : (
            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-400">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Assignment Required
            </span>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="px-4 sm:px-6 pb-4 flex-1">
        <div className="space-y-3">
          <div className="flex items-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
            <span className="truncate">{registration.phone}</span>
          </div>
          <div className="space-y-1">
            {registration.companies.slice(0, 2).map((company, index) => (
              <div key={index} className="flex items-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                <Building2 className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                <span className="font-medium truncate flex-1">{company.name}</span>
                <span className="text-gray-500 ml-2 flex-shrink-0 text-xs">({company.employees} employees)</span>
              </div>
            ))}
            {registration.companies.length > 2 && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                +{registration.companies.length - 2} more companies
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-4 sm:px-6 py-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex-shrink-0">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span className="truncate">Submitted {formatDate(registration.createdAt)}</span>
          <span className="flex-shrink-0 ml-2">ID: {registration._id.slice(-8)}</span>
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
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
            HR Registrations
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Review and manage HR registration requests from companies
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
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button
            onClick={fetchRegistrations}
            className="btn-primary"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Registrations</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <div className="p-3 bg-white/20 rounded-lg">
              <Users className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-blue-100 text-sm">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>All submissions</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Pending Review</p>
              <p className="text-3xl font-bold">{stats.pending}</p>
            </div>
            <div className="p-3 bg-white/20 rounded-lg">
              <Clock className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-orange-100 text-sm">
            <AlertCircle className="h-4 w-4 mr-1" />
            <span>Awaiting decision</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Approved</p>
              <p className="text-3xl font-bold">{stats.approved}</p>
            </div>
            <div className="p-3 bg-white/20 rounded-lg">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-green-100 text-sm">
            <Activity className="h-4 w-4 mr-1" />
            <span>Ready for assignment</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Success Rate</p>
              <p className="text-3xl font-bold">{stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%</p>
            </div>
            <div className="p-3 bg-white/20 rounded-lg">
              <Star className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-purple-100 text-sm">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>Approval rate</span>
          </div>
        </div>
      </motion.div>

             {/* Quick Actions */}
       <motion.div variants={itemVariants} className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700">
         <div className="flex items-center justify-between">
           <div>
             <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Company Assignment Required</h3>
             <p className="text-gray-600 dark:text-gray-400 mt-1">
               All pending registrations must have companies assigned before they can be approved
             </p>
           </div>
           <button
             onClick={() => navigate('/admin/companies')}
             className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
           >
             <Building className="h-4 w-4 mr-2" />
             Manage Companies
           </button>
         </div>
       </motion.div>

             {/* Tabs Navigation */}
       <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden">
         <div className="border-b border-gray-200 dark:border-gray-600">
           <nav className="flex space-x-8 px-6">
             {[
               { key: 'pending', label: 'Pending', count: stats.pending, color: 'orange' },
               { key: 'approved', label: 'Approved', count: stats.approved, color: 'green' },
               { key: 'rejected', label: 'Rejected', count: stats.rejected, color: 'red' },
               { key: 'all', label: 'All', count: stats.total, color: 'blue' }
             ].map((tab) => (
               <button
                 key={tab.key}
                 onClick={() => {
                   setActiveTab(tab.key);
                   setCurrentPage(1);
                 }}
                 className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                   activeTab === tab.key
                     ? `border-${tab.color}-500 text-${tab.color}-600 dark:text-${tab.color}-400`
                     : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:border-gray-300'
                 }`}
               >
                 {tab.label}
                 <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                   activeTab === tab.key
                     ? `bg-${tab.color}-100 text-${tab.color}-800 dark:bg-${tab.color}-900/30 dark:text-${tab.color}-400`
                     : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                 }`}>
                   {tab.count}
                 </span>
               </button>
             ))}
           </nav>
         </div>
         
         {/* Search and Filters */}
         <div className="p-6">
           <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
             <div className="relative flex-1 max-w-md">
               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
               <input
                 type="text"
                 placeholder="Search by name, email, or company..."
                 className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
             </div>
           </div>
         </div>
       </motion.div>

      {/* Registrations Display */}
      <motion.div variants={itemVariants}>
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8 items-stretch">
            <AnimatePresence>
              {filteredRegistrations.map((registration) => (
                <RegistrationCard key={registration._id} registration={registration} />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">
                      Applicant
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/5">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">
                      Companies
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/6">
                      Status
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/6">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                  {filteredRegistrations.map((registration) => (
                    <motion.tr
                      key={registration._id}
                      variants={itemVariants}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <td className="px-6 py-4 align-middle">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                            <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div className="ml-4 min-w-0 flex-1">
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                              {registration.firstName} {registration.lastName}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              ID: {registration._id.slice(-8)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 align-middle">
                        <div className="text-sm text-gray-900 dark:text-gray-100 space-y-1">
                          <div className="flex items-center">
                            <Mail className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                            <span className="truncate">{registration.email}</span>
                          </div>
                          <div className="flex items-center">
                            <Phone className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                            <span className="truncate">{registration.phone}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 align-middle">
                        <div className="space-y-2">
                          {registration.companies.slice(0, 2).map((company, index) => (
                            <div key={index} className="flex items-center text-sm">
                              <Building className="h-3 w-3 mr-1 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-900 dark:text-gray-100 font-medium truncate flex-1">{company.name}</span>
                              <span className="text-gray-500 ml-2 flex-shrink-0">({company.employees} employees)</span>
                            </div>
                          ))}
                          {registration.companies.length > 2 && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              +{registration.companies.length - 2} more
                            </p>
                          )}
                          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                            {registration.assignedCompanies && registration.assignedCompanies.length > 0 ? (
                              <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                {registration.assignedCompanies.length} companies assigned • Ready to approve
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-400">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Companies must be assigned first
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 align-middle text-center">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          registration.status === 'pending'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                            : registration.status === 'approved'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                        }`}>
                          {registration.status.charAt(0).toUpperCase() + registration.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 align-middle text-center">
                        <div className="flex flex-col items-center space-y-2">
                          <button
                            onClick={() => openModal(registration)}
                            className="flex items-center px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all duration-200 text-sm font-medium border border-blue-200 dark:border-blue-700 hover:border-blue-300 dark:hover:border-blue-600"
                            title="View and Review Registration Details"
                          >
                            <Eye className="h-3 w-3 mr-1.5" />
                            Review
                          </button>
                          {registration.status === 'pending' && (
                            <button
                              onClick={() => handleAssignCompanies(registration)}
                              className="flex items-center px-3 py-2 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 transition-all duration-200 text-sm font-medium border border-green-200 dark:border-green-700 hover:border-green-300 dark:hover:border-green-600"
                              title="Assign Companies to this Registration"
                            >
                              <ArrowRight className="h-3 w-3 mr-1.5" />
                              Assign Companies
                            </button>
                          )}
                          {registration.status === 'approved' && (
                            <span className="flex items-center px-3 py-2 text-xs text-green-600 dark:text-green-400 font-medium bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                              <CheckCircle className="h-3 w-3 mr-1.5" />
                              ✓ Approved
                            </span>
                          )}
                          {registration.status === 'rejected' && (
                            <span className="flex items-center px-3 py-2 text-xs text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-700">
                              <XCircle className="h-3 w-3 mr-1.5" />
                              ✗ Rejected
                            </span>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-600">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    Showing page {currentPage} of {totalPages} ({totalRegistrations} total)
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="px-3 py-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                      {currentPage}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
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
      {filteredRegistrations.length === 0 && !loading && (
        <motion.div variants={itemVariants} className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6">
            <Users className="h-12 w-12 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">
            No registrations found
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {searchTerm ? 'Try adjusting your search terms.' : 'All registration requests have been processed.'}
          </p>
        </motion.div>
      )}

      {/* Enhanced Review Modal */}
      <AnimatePresence>
        {showModal && selectedRegistration && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-600">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                        Review Registration
                      </h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {selectedRegistration.firstName} {selectedRegistration.lastName}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={closeModal}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                {/* Applicant Information */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                    <User className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                    Applicant Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                      <p className="text-gray-900 dark:text-gray-100 font-medium">{selectedRegistration.firstName} {selectedRegistration.lastName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                      <p className="text-gray-900 dark:text-gray-100">{selectedRegistration.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                      <p className="text-gray-900 dark:text-gray-100">{selectedRegistration.phone}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Submitted</label>
                      <p className="text-gray-900 dark:text-gray-100">{formatDate(selectedRegistration.createdAt)}</p>
                    </div>
                  </div>
                </div>

                {/* Company Information */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                    <Building className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                    Company Information
                    <span className="ml-2 px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                      {selectedRegistration.companies.length} {selectedRegistration.companies.length === 1 ? 'Company' : 'Companies'}
                    </span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedRegistration.companies.map((company, index) => (
                      <div key={index} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-white dark:bg-gray-700/50">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900 dark:text-gray-100 flex items-center">
                            <Building2 className="h-4 w-4 mr-2 text-blue-500" />
                            {company.name}
                          </h4>
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300">
                            #{index + 1}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center">
                            <Briefcase className="h-3 w-3 mr-2 text-gray-400" />
                            <span className="text-gray-600 dark:text-gray-400">Industry:</span>
                            <span className="text-gray-900 dark:text-gray-100 ml-1 font-medium">{company.industry}</span>
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-3 w-3 mr-2 text-gray-400" />
                            <span className="text-gray-600 dark:text-gray-400">Location:</span>
                            <span className="text-gray-900 dark:text-gray-100 ml-1">{company.location}</span>
                          </div>
                          <div className="flex items-center">
                            <Users className="h-3 w-3 mr-2 text-gray-400" />
                            <span className="text-gray-600 dark:text-gray-400">Employees:</span>
                            <span className="text-gray-900 dark:text-gray-100 ml-1 font-medium">{company.employees}</span>
                          </div>
                          {company.foundedYear && (
                            <div className="flex items-center">
                              <Calendar className="h-3 w-3 mr-2 text-gray-400" />
                              <span className="text-gray-600 dark:text-gray-400">Founded:</span>
                              <span className="text-gray-900 dark:text-gray-100 ml-1">{company.foundedYear}</span>
                            </div>
                          )}
                          {company.description && (
                            <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                              <p className="text-gray-700 dark:text-gray-300 text-xs">{company.description}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                                 </div>

                 {/* Assigned Companies (if any) */}
                 {selectedRegistration.assignedCompanies && selectedRegistration.assignedCompanies.length > 0 && (
                   <div className="mb-8">
                     <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                       <CheckCircle className="h-5 w-5 mr-2 text-green-600 dark:text-green-400" />
                       Pre-Assigned Companies
                       <span className="ml-2 px-2 py-1 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">
                         {selectedRegistration.assignedCompanies.length}
                       </span>
                     </h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {selectedRegistration.assignedCompanies.map((company, index) => (
                         <div key={index} className="border border-green-200 dark:border-green-700 rounded-lg p-4 bg-green-50 dark:bg-green-900/20">
                           <div className="flex items-center space-x-3">
                             <div 
                               className="w-8 h-8 rounded-lg flex items-center justify-center"
                               style={{ backgroundColor: company.color || '#3B82F6' }}
                             >
                               <Building2 className="h-4 w-4 text-white" />
                             </div>
                             <div>
                               <h4 className="font-medium text-gray-900 dark:text-gray-100">{company.name}</h4>
                               <p className="text-sm text-gray-600 dark:text-gray-400">{company.industry}</p>
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                     <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg">
                       <p className="text-sm text-green-800 dark:text-green-300">
                         ✅ When this registration is approved, the HR account will be created with these pre-assigned companies.
                       </p>
                     </div>
                   </div>
                 )}

                 {/* Approval Notes */}
                <div className="mb-8">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <FileText className="inline h-4 w-4 mr-1" />
                    Decision Notes {selectedRegistration.status === 'pending' && <span className="text-red-500">*</span>}
                  </label>
                  <textarea
                    value={approvalNotes}
                    onChange={(e) => setApprovalNotes(e.target.value)}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Add notes about your decision (required for rejection)..."
                  />
                </div>

                {/* Action Buttons */}
                                 {selectedRegistration.status === 'pending' ? (
                   <div className="space-y-4">
                     {/* Warning if no companies assigned */}
                     {(!selectedRegistration.assignedCompanies || selectedRegistration.assignedCompanies.length === 0) && (
                       <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg">
                         <div className="flex items-start">
                           <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 mr-3" />
                           <div>
                             <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                               Companies Must Be Assigned First
                             </h4>
                             <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                               You must assign companies to this registration before it can be approved. Click "Assign Companies" to select which approved companies this HR user will manage.
                             </p>
                           </div>
                         </div>
                       </div>
                     )}
                     
                     <div className="flex items-center justify-end space-x-4">
                       <button
                         onClick={closeModal}
                         className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                       >
                         Cancel
                       </button>
                       <button
                         onClick={() => handleReject(selectedRegistration._id)}
                         disabled={processing || !approvalNotes.trim()}
                         className="flex items-center px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                       >
                         {processing ? (
                           <LoadingSpinner size="sm" />
                         ) : (
                           <XCircle className="h-4 w-4 mr-2" />
                         )}
                         Reject Registration
                       </button>
                       <button
                         onClick={() => handleApprove(selectedRegistration._id)}
                         disabled={processing || !selectedRegistration.assignedCompanies || selectedRegistration.assignedCompanies.length === 0}
                         className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                         title={(!selectedRegistration.assignedCompanies || selectedRegistration.assignedCompanies.length === 0) ? "Companies must be assigned before approval" : ""}
                       >
                         {processing ? (
                           <LoadingSpinner size="sm" />
                         ) : (
                           <CheckCircle className="h-4 w-4 mr-2" />
                         )}
                         Approve Registration
                       </button>
                     </div>
                   </div>
                ) : (
                  <div className="flex items-center justify-between">
                                         <div className="flex items-center space-x-2">
                       <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                         selectedRegistration.status === 'approved'
                           ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                           : selectedRegistration.status === 'pending'
                           ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                           : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                       }`}>
                         {selectedRegistration.status.charAt(0).toUpperCase() + selectedRegistration.status.slice(1)}
                       </span>
                       {selectedRegistration.assignedCompanies && selectedRegistration.assignedCompanies.length > 0 && (
                         <span className="text-sm text-green-600 dark:text-green-400">
                           {selectedRegistration.assignedCompanies.length} companies pre-assigned
                         </span>
                       )}
                     </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={closeModal}
                        className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Close
                      </button>
                                             {selectedRegistration.status === 'pending' && (
                         <button
                           onClick={() => {
                             closeModal();
                             handleAssignCompanies(selectedRegistration);
                           }}
                           className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                         >
                           <ArrowRight className="h-4 w-4 mr-2" />
                           Assign Companies
                         </button>
                       )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PendingRegistrations; 