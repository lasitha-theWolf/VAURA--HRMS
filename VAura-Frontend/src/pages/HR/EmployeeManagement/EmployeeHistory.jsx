import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import HRDataService from '../../../services/HR/HRDataService';
import toast from 'react-hot-toast';
import { 
  TrendingUp, DollarSign, UserX, Plus, Edit, Trash2, Eye,
  Calendar, FileText, CheckCircle, XCircle, Clock, AlertCircle,
  Building, User, MapPin, Award, ArrowUpRight, ArrowDownRight,
  Save, X, Upload, Download
} from 'lucide-react';

const EmployeeHistory = ({ employee, isDark }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('promotions');
  const [loading, setLoading] = useState(false);
  const [historyData, setHistoryData] = useState({
    promotions: [],
    salaryRevisions: [],
    resignations: []
  });

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'promotion', 'salary', 'resignation'
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Form states
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (employee) {
      fetchHistoryData();
    }
  }, [employee]);

  const fetchHistoryData = async () => {
    setLoading(true);
    try {
      const [promotionsRes, salaryRevisionsRes, resignationsRes] = await Promise.all([
        HRDataService.employeeHistory.getPromotionHistory(employee._id),
        HRDataService.employeeHistory.getSalaryRevisionHistory(employee._id),
        HRDataService.employeeHistory.getResignationHistory(employee._id)
      ]);

      setHistoryData({
        promotions: promotionsRes.data || [],
        salaryRevisions: salaryRevisionsRes.data || [],
        resignations: resignationsRes.data || []
      });
    } catch (error) {
      console.error('Error fetching history data:', error);
      toast.error('Failed to load employee history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount, currency = 'USD') => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
      case 'implemented':
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'pending':
      case 'pending_approval':
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'rejected':
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'notice_period':
      case 'under_review':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
      case 'implemented':
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'pending':
      case 'pending_approval':
      case 'submitted':
        return <Clock className="h-4 w-4" />;
      case 'rejected':
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const openModal = (type, mode, record = null) => {
    setModalType(type);
    setModalMode(mode);
    setSelectedRecord(record);
    setFormData(record || getInitialFormData(type));
    setFormErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
    setModalMode('create');
    setSelectedRecord(null);
    setFormData({});
    setFormErrors({});
  };

  const getInitialFormData = (type) => {
    switch (type) {
      case 'promotion':
        return {
          previousPosition: employee.position || '',
          previousDepartment: employee.department || '',
          previousSalary: {
            baseSalary: employee.currentSalary?.baseSalary || 0,
            currency: employee.currentSalary?.currency || 'USD'
          },
          newPosition: '',
          newDepartment: '',
          newSalary: {
            baseSalary: 0,
            currency: 'USD'
          },
          promotionDate: new Date().toISOString().split('T')[0],
          effectiveDate: new Date().toISOString().split('T')[0],
          promotionType: 'vertical',
          reason: '',
          notes: ''
        };
      case 'salary':
        return {
          revisionType: 'performance',
          revisionCategory: 'base_salary',
          previousSalary: {
            baseSalary: employee.currentSalary?.baseSalary || 0,
            currency: employee.currentSalary?.currency || 'USD',
            payFrequency: 'monthly',
            allowances: [],
            totalPackage: employee.currentSalary?.baseSalary || 0
          },
          newSalary: {
            baseSalary: 0,
            currency: 'USD',
            payFrequency: 'monthly',
            allowances: [],
            totalPackage: 0
          },
          requestDate: new Date().toISOString().split('T')[0],
          effectiveDate: new Date().toISOString().split('T')[0],
          reason: '',
          businessJustification: '',
          performanceRating: 3
        };
      case 'resignation':
        return {
          resignationType: 'voluntary',
          resignationReason: 'other',
          detailedReason: '',
          submissionDate: new Date().toISOString().split('T')[0],
          intendedLastWorkingDate: '',
          noticePeriod: {
            required: 30,
            served: 0,
            waived: false
          },
          employeeDetails: {
            position: employee.position || '',
            department: employee.department || '',
            currentSalary: {
              baseSalary: employee.currentSalary?.baseSalary || 0,
              currency: employee.currentSalary?.currency || 'USD'
            }
          }
        };
      default:
        return {};
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let response;
      if (modalMode === 'create') {
        switch (modalType) {
          case 'promotion':
            response = await HRDataService.employeeHistory.createPromotion(employee._id, formData);
            break;
          case 'salary':
            response = await HRDataService.employeeHistory.createSalaryRevision(employee._id, formData);
            break;
          case 'resignation':
            response = await HRDataService.employeeHistory.createResignation(employee._id, formData);
            break;
        }
        toast.success(`${modalType.charAt(0).toUpperCase() + modalType.slice(1)} record created successfully`);
      } else if (modalMode === 'edit') {
        switch (modalType) {
          case 'promotion':
            response = await HRDataService.employeeHistory.updatePromotion(selectedRecord._id, formData);
            break;
          case 'salary':
            response = await HRDataService.employeeHistory.updateSalaryRevision(selectedRecord._id, formData);
            break;
          case 'resignation':
            response = await HRDataService.employeeHistory.updateResignation(selectedRecord._id, formData);
            break;
        }
        toast.success(`${modalType.charAt(0).toUpperCase() + modalType.slice(1)} record updated successfully`);
      }

      await fetchHistoryData();
      closeModal();
    } catch (error) {
      console.error('Error saving record:', error);
      toast.error(`Failed to save ${modalType} record`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (type, recordId) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
      switch (type) {
        case 'promotion':
          await HRDataService.employeeHistory.deletePromotion(recordId);
          break;
        case 'salary':
          await HRDataService.employeeHistory.deleteSalaryRevision(recordId);
          break;
        case 'resignation':
          await HRDataService.employeeHistory.deleteResignation(recordId);
          break;
      }
      
      toast.success('Record deleted successfully');
      await fetchHistoryData();
    } catch (error) {
      console.error('Error deleting record:', error);
      toast.error('Failed to delete record');
    }
  };

  const renderPromotionCard = (promotion) => (
    <div key={promotion._id} className={`p-4 sm:p-6 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow duration-200 ${
      isDark ? 'bg-gray-800/50' : 'bg-white'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg flex-shrink-0">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-base sm:text-lg truncate">
                {promotion.previousPosition} → {promotion.newPosition}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formatDate(promotion.promotionDate)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Previous Details</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {promotion.previousPosition} • {promotion.previousDepartment}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formatCurrency(promotion.previousSalary?.baseSalary, promotion.previousSalary?.currency)}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">New Details</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {promotion.newPosition} • {promotion.newDepartment}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formatCurrency(promotion.newSalary?.baseSalary, promotion.newSalary?.currency)}
              </p>
            </div>
          </div>

          {promotion.reason && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              <span className="font-medium">Reason:</span> {promotion.reason}
            </p>
          )}

          <div className="flex items-center space-x-4">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(promotion.status)}`}>
              {getStatusIcon(promotion.status)}
              <span className="ml-1">{promotion.status}</span>
            </span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              promotion.salaryIncreaseAmount > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
            }`}>
              {promotion.salaryIncreaseAmount > 0 ? <ArrowUpRight className="h-3 w-3 mr-1" /> : null}
              {promotion.salaryIncreasePercentage}% increase
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end sm:justify-start space-x-2 sm:ml-4">
          <button
            onClick={() => openModal('promotion', 'view', promotion)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => openModal('promotion', 'edit', promotion)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete('promotion', promotion._id)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderSalaryRevisionCard = (revision) => (
    <div key={revision._id} className={`p-4 sm:p-6 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow duration-200 ${
      isDark ? 'bg-gray-800/50' : 'bg-white'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex-shrink-0">
              <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-base sm:text-lg capitalize truncate">
                {revision.revisionType} - {revision.revisionCategory}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Effective {formatDate(revision.effectiveDate)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Previous Salary</p>
              <p className="text-lg font-semibold">
                {formatCurrency(revision.previousSalary?.baseSalary, revision.previousSalary?.currency)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total Package: {formatCurrency(revision.previousSalary?.totalPackage, revision.previousSalary?.currency)}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">New Salary</p>
              <p className="text-lg font-semibold">
                {formatCurrency(revision.newSalary?.baseSalary, revision.newSalary?.currency)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total Package: {formatCurrency(revision.newSalary?.totalPackage, revision.newSalary?.currency)}
              </p>
            </div>
          </div>

          {revision.reason && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              <span className="font-medium">Reason:</span> {revision.reason}
            </p>
          )}

          <div className="flex items-center space-x-4">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(revision.status)}`}>
              {getStatusIcon(revision.status)}
              <span className="ml-1">{revision.status}</span>
            </span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              revision.salaryIncreaseAmount > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {revision.salaryIncreaseAmount > 0 ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
              {Math.abs(revision.salaryIncreasePercentage)}%
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end sm:justify-start space-x-2 sm:ml-4">
          <button
            onClick={() => openModal('salary', 'view', revision)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => openModal('salary', 'edit', revision)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete('salary', revision._id)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderResignationCard = (resignation) => (
    <div key={resignation._id} className={`p-4 sm:p-6 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow duration-200 ${
      isDark ? 'bg-gray-800/50' : 'bg-white'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg flex-shrink-0">
              <UserX className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-base sm:text-lg capitalize truncate">
                {resignation.resignationType} Resignation
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Submitted {formatDate(resignation.submissionDate)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Resignation Details</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Reason: {resignation.resignationReason?.replace('_', ' ')}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Last Working Date: {formatDate(resignation.intendedLastWorkingDate)}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Notice Period</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Required: {resignation.noticePeriod?.required || 0} days
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Served: {resignation.noticePeriod?.served || 0} days
              </p>
            </div>
          </div>

          {resignation.detailedReason && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              <span className="font-medium">Details:</span> {resignation.detailedReason}
            </p>
          )}

          <div className="flex items-center space-x-4">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(resignation.status)}`}>
              {getStatusIcon(resignation.status)}
              <span className="ml-1">{resignation.status}</span>
            </span>
            {resignation.noticePeriodCompliance && (
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                resignation.noticePeriodCompliance >= 100 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
              }`}>
                {resignation.noticePeriodCompliance}% Notice Compliance
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end sm:justify-start space-x-2 sm:ml-4">
          <button
            onClick={() => openModal('resignation', 'view', resignation)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => openModal('resignation', 'edit', resignation)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete('resignation', resignation._id)}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderFormModal = () => {
    if (!showModal) return null;

    const isViewMode = modalMode === 'view';

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
        <div className={`w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className="sticky top-0 z-10 p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 bg-inherit rounded-t-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-2xl font-bold truncate pr-2">
                {isViewMode ? 'View' : modalMode === 'edit' ? 'Edit' : 'Add'} {modalType.charAt(0).toUpperCase() + modalType.slice(1)} Record
              </h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="p-4 sm:p-6">
            {modalType === 'promotion' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Previous Position</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Position</label>
                        <input
                          type="text"
                          value={formData.previousPosition || ''}
                          onChange={(e) => setFormData({...formData, previousPosition: e.target.value})}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Department</label>
                        <input
                          type="text"
                          value={formData.previousDepartment || ''}
                          onChange={(e) => setFormData({...formData, previousDepartment: e.target.value})}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Previous Salary</label>
                        <input
                          type="number"
                          value={formData.previousSalary?.baseSalary || ''}
                          onChange={(e) => setFormData({
                            ...formData, 
                            previousSalary: {...(formData.previousSalary || {}), baseSalary: Number(e.target.value)}
                          })}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">New Position</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Position</label>
                        <input
                          type="text"
                          value={formData.newPosition || ''}
                          onChange={(e) => setFormData({...formData, newPosition: e.target.value})}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Department</label>
                        <input
                          type="text"
                          value={formData.newDepartment || ''}
                          onChange={(e) => setFormData({...formData, newDepartment: e.target.value})}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">New Salary</label>
                        <input
                          type="number"
                          value={formData.newSalary?.baseSalary || ''}
                          onChange={(e) => setFormData({
                            ...formData, 
                            newSalary: {...(formData.newSalary || {}), baseSalary: Number(e.target.value)}
                          })}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Promotion Date</label>
                    <input
                      type="date"
                      value={formData.promotionDate || ''}
                      onChange={(e) => setFormData({...formData, promotionDate: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Effective Date</label>
                    <input
                      type="date"
                      value={formData.effectiveDate || ''}
                      onChange={(e) => setFormData({...formData, effectiveDate: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Promotion Type</label>
                  <select
                    value={formData.promotionType || 'vertical'}
                    onChange={(e) => setFormData({...formData, promotionType: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                    disabled={isViewMode}
                  >
                    <option value="vertical">Vertical</option>
                    <option value="lateral">Lateral</option>
                    <option value="diagonal">Diagonal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Reason</label>
                  <textarea
                    value={formData.reason || ''}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                    rows="3"
                    disabled={isViewMode}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Notes</label>
                  <textarea
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                    rows="3"
                    disabled={isViewMode}
                  />
                </div>
              </div>
            )}

            {modalType === 'salary' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Revision Type</label>
                    <select
                      value={formData.revisionType || 'performance'}
                      onChange={(e) => setFormData({...formData, revisionType: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    >
                      <option value="promotion">Promotion</option>
                      <option value="performance">Performance</option>
                      <option value="market_adjustment">Market Adjustment</option>
                      <option value="annual_increment">Annual Increment</option>
                      <option value="bonus">Bonus</option>
                      <option value="allowance">Allowance</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Revision Category</label>
                    <select
                      value={formData.revisionCategory || 'base_salary'}
                      onChange={(e) => setFormData({...formData, revisionCategory: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    >
                      <option value="base_salary">Base Salary</option>
                      <option value="allowance">Allowance</option>
                      <option value="bonus">Bonus</option>
                      <option value="commission">Commission</option>
                      <option value="overtime">Overtime</option>
                      <option value="benefit">Benefit</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Previous Salary</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Base Salary</label>
                        <input
                          type="number"
                          value={formData.previousSalary?.baseSalary || ''}
                          onChange={(e) => setFormData({
                            ...formData, 
                            previousSalary: {
                              ...(formData.previousSalary || {}), 
                              baseSalary: Number(e.target.value),
                              totalPackage: Number(e.target.value)
                            }
                          })}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Currency</label>
                        <select
                          value={formData.previousSalary?.currency || 'USD'}
                          onChange={(e) => setFormData({
                            ...formData, 
                            previousSalary: {...(formData.previousSalary || {}), currency: e.target.value}
                          })}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                        >
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="GBP">GBP</option>
                          <option value="LKR">LKR</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">New Salary</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Base Salary</label>
                        <input
                          type="number"
                          value={formData.newSalary?.baseSalary || ''}
                          onChange={(e) => setFormData({
                            ...formData, 
                            newSalary: {
                              ...(formData.newSalary || {}), 
                              baseSalary: Number(e.target.value),
                              totalPackage: Number(e.target.value)
                            }
                          })}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Currency</label>
                        <select
                          value={formData.newSalary?.currency || 'USD'}
                          onChange={(e) => setFormData({
                            ...formData, 
                            newSalary: {...(formData.newSalary || {}), currency: e.target.value}
                          })}
                          className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                          disabled={isViewMode}
                        >
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="GBP">GBP</option>
                          <option value="LKR">LKR</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Request Date</label>
                    <input
                      type="date"
                      value={formData.requestDate || ''}
                      onChange={(e) => setFormData({...formData, requestDate: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Effective Date</label>
                    <input
                      type="date"
                      value={formData.effectiveDate || ''}
                      onChange={(e) => setFormData({...formData, effectiveDate: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Performance Rating (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formData.performanceRating || 3}
                    onChange={(e) => setFormData({...formData, performanceRating: Number(e.target.value)})}
                    className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                    disabled={isViewMode}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Reason</label>
                  <textarea
                    value={formData.reason || ''}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                    rows="3"
                    disabled={isViewMode}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Business Justification</label>
                  <textarea
                    value={formData.businessJustification || ''}
                    onChange={(e) => setFormData({...formData, businessJustification: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                    rows="3"
                    disabled={isViewMode}
                  />
                </div>
              </div>
            )}

            {modalType === 'resignation' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Resignation Type</label>
                    <select
                      value={formData.resignationType || 'voluntary'}
                      onChange={(e) => setFormData({...formData, resignationType: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    >
                      <option value="voluntary">Voluntary</option>
                      <option value="involuntary">Involuntary</option>
                      <option value="retirement">Retirement</option>
                      <option value="termination">Termination</option>
                      <option value="mutual_agreement">Mutual Agreement</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Resignation Reason</label>
                    <select
                      value={formData.resignationReason || 'other'}
                      onChange={(e) => setFormData({...formData, resignationReason: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    >
                      <option value="better_opportunity">Better Opportunity</option>
                      <option value="career_growth">Career Growth</option>
                      <option value="salary_issues">Salary Issues</option>
                      <option value="work_life_balance">Work Life Balance</option>
                      <option value="relocation">Relocation</option>
                      <option value="personal_reasons">Personal Reasons</option>
                      <option value="health_issues">Health Issues</option>
                      <option value="retirement">Retirement</option>
                      <option value="company_culture">Company Culture</option>
                      <option value="management_issues">Management Issues</option>
                      <option value="lack_of_growth">Lack of Growth</option>
                      <option value="job_dissatisfaction">Job Dissatisfaction</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Detailed Reason</label>
                  <textarea
                    value={formData.detailedReason || ''}
                    onChange={(e) => setFormData({...formData, detailedReason: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                    rows="4"
                    disabled={isViewMode}
                    required
                    placeholder="Please provide detailed explanation for the resignation..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Submission Date</label>
                    <input
                      type="date"
                      value={formData.submissionDate || ''}
                      onChange={(e) => setFormData({...formData, submissionDate: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Intended Last Working Date</label>
                    <input
                      type="date"
                      value={formData.intendedLastWorkingDate || ''}
                      onChange={(e) => setFormData({...formData, intendedLastWorkingDate: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      disabled={isViewMode}
                      required
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Notice Period</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Required Notice Period (days)</label>
                      <input
                        type="number"
                        value={formData.noticePeriod?.required || 30}
                        onChange={(e) => setFormData({
                          ...formData, 
                          noticePeriod: {...(formData.noticePeriod || {}), required: Number(e.target.value)}
                        })}
                        className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                        disabled={isViewMode}
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Notice Period Waived</label>
                      <select
                        value={formData.noticePeriod?.waived ? 'true' : 'false'}
                        onChange={(e) => setFormData({
                          ...formData, 
                          noticePeriod: {...(formData.noticePeriod || {}), waived: e.target.value === 'true'}
                        })}
                        className={`w-full px-3 py-2 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                        disabled={isViewMode}
                      >
                        <option value="false">No</option>
                        <option value="true">Yes</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!isViewMode && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end space-y-3 sm:space-y-0 sm:space-x-4 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full sm:w-auto px-4 sm:px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>{loading ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  };

  if (loading && !showModal) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        {/* Mobile Tab Navigation */}
        <div className="flex space-x-1 sm:hidden overflow-x-auto">
          {[
            { id: 'promotions', label: 'Promotions', shortLabel: 'Promo', icon: TrendingUp, count: historyData.promotions.length },
            { id: 'salaryRevisions', label: 'Salary Revisions', shortLabel: 'Salary', icon: DollarSign, count: historyData.salaryRevisions.length },
            { id: 'resignations', label: 'Resignations', shortLabel: 'Resign', icon: UserX, count: historyData.resignations.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 flex items-center justify-center space-x-1 px-3 py-2 rounded-lg transition-all duration-200 text-sm ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : isDark
                    ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
              }`}
            >
              <tab.icon className="h-4 w-4 flex-shrink-0" />
              <span className="font-medium whitespace-nowrap">{tab.shortLabel}</span>
              <span className={`px-1.5 py-0.5 text-xs rounded-full flex-shrink-0 ${
                activeTab === tab.id
                  ? 'bg-blue-500 text-white'
                  : isDark
                    ? 'bg-gray-700 text-gray-300'
                    : 'bg-gray-300 text-gray-600'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Desktop Tab Navigation */}
        <div className="hidden sm:flex space-x-1">
          {[
            { id: 'promotions', label: 'Promotions', icon: TrendingUp, count: historyData.promotions.length },
            { id: 'salaryRevisions', label: 'Salary Revisions', icon: DollarSign, count: historyData.salaryRevisions.length },
            { id: 'resignations', label: 'Resignations', icon: UserX, count: historyData.resignations.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : isDark
                    ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span className="font-medium">{tab.label}</span>
              <span className={`px-2 py-1 text-xs rounded-full ${
                activeTab === tab.id
                  ? 'bg-blue-500 text-white'
                  : isDark
                    ? 'bg-gray-700 text-gray-300'
                    : 'bg-gray-300 text-gray-600'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="space-y-6">
        {/* Header with Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <h3 className="text-lg sm:text-xl font-semibold">
            {activeTab === 'promotions' && 'Promotion History'}
            {activeTab === 'salaryRevisions' && 'Salary Revision History'}
            {activeTab === 'resignations' && 'Resignation History'}
          </h3>
          <button
            onClick={() => {
              const modalType = activeTab === 'salaryRevisions' ? 'salary' : 
                               activeTab === 'promotions' ? 'promotion' : 
                               activeTab === 'resignations' ? 'resignation' : activeTab;
              openModal(modalType, 'create');
            }}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add {(() => {
              const tabType = activeTab.replace('Revisions', '').replace('s', '');
              const displayText = tabType === 'salary' ? 'Salary Revision' : 
                                tabType === 'promotion' ? 'Promotion' : 
                                tabType === 'resignation' ? 'Resignation' : tabType;
              return displayText;
            })()}</span>
          </button>
        </div>

        {/* History Cards */}
        <div className="space-y-4">
          {activeTab === 'promotions' && (
            <>
              {historyData.promotions.length === 0 ? (
                <div className="text-center py-12">
                  <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Promotions</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">This employee has no promotion history yet.</p>
                  <button
                    onClick={() => openModal('promotion', 'create')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add First Promotion
                  </button>
                </div>
              ) : (
                historyData.promotions.map(renderPromotionCard)
              )}
            </>
          )}

          {activeTab === 'salaryRevisions' && (
            <>
              {historyData.salaryRevisions.length === 0 ? (
                <div className="text-center py-12">
                  <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Salary Revisions</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">This employee has no salary revision history yet.</p>
                  <button
                    onClick={() => openModal('salary', 'create')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add First Salary Revision
                  </button>
                </div>
              ) : (
                historyData.salaryRevisions.map(renderSalaryRevisionCard)
              )}
            </>
          )}

          {activeTab === 'resignations' && (
            <>
              {historyData.resignations.length === 0 ? (
                <div className="text-center py-12">
                  <UserX className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Resignations</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">This employee has no resignation history.</p>
                  <button
                    onClick={() => openModal('resignation', 'create')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add Resignation Record
                  </button>
                </div>
              ) : (
                historyData.resignations.map(renderResignationCard)
              )}
            </>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {renderFormModal()}
    </div>
  );
};

export default EmployeeHistory;
