import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import LoadingSpinner from '../../../components/LoadingSpinner';
import HRDataService from '../../../services/HR/HRDataService';
import FileUploadService from '../../../services/FileUploadService';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { 
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building2,
  Briefcase,
  GraduationCap,
  DollarSign,
  Shield,
  FileText,
  Upload,
  Save,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Globe,
  Heart,
  Award,
  Clock,
  Users,
  UserPlus,
  CreditCard,
  Home,
  File as FileIcon,
  X,
  Edit
} from 'lucide-react';

const EditEmployee = () => {
  const { user, selectedCompany } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { id: employeeId } = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [totalSteps] = useState(6);
  const [companies, setCompanies] = useState([]);
  const [managers, setManagers] = useState([]);
  const [fileUploads, setFileUploads] = useState({});
  const [originalData, setOriginalData] = useState(null);

  // Employee data state - structured to match EmployeeModel schema
  const [employeeData, setEmployeeData] = useState({
    // Basic Personal Information
    initials: '',
    firstName: '',
    middleName: '',
    lastName: '',
    preferredName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    maritalStatus: '',
    nationality: '',
    religion: '',
    race: '',
    nic: '',
    
    // Employee Identification
    employeeId: '',
    employeeNumber: '',
    
    // Employment Information
    company: '',
    department: '',
    position: '',
    jobTitle: '',
    jobCategory: '',
    employmentType: 'full-time',
    hireDate: '',
    terminationDate: '',
    status: 'active',
    
    // Job Details
    reportingManager: '',
    reportsTo: '',
    managerLevel: 'Individual Contributor',
    shift: 'day',
    startingSalary: {
      baseSalary: 0,
      currency: 'USD'
    },
    currentSalary: {
      baseSalary: 0,
      currency: 'USD'
    },
    
    // Address Information
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    
    // Emergency Contact
    emergencyContact: {
      name: '',
      relationship: '',
      phone: '',
      email: '',
      address: ''
    },
    
    // Bank Information
    bankInfo: {
      bankName: '',
      branchName: '',
      accountNumber: '',
      accountHolderName: '',
      routingNumber: '',
      accountType: '',
      attachment: null
    },
    
    // Salary and Benefits
    salary: {
      baseSalary: 0,
      currency: 'USD',
      payFrequency: 'monthly'
    },
    
    // Tax and Social Security Information
    tin: '',
    etf: '',
    epf: '',
    
    benefits: {
      healthInsurance: false,
      dentalInsurance: false,
      visionInsurance: false,
      lifeInsurance: false,
      retirementPlan: false,
      paidTimeOff: true,
      disabilityInsurance: false,
      accidentInsurance: false,
      criticalIllnessInsurance: false,
      maternityLeave: false,
      paternityLeave: false,
      sickLeave: false,
      vacationDays: false,
      personalDays: false,
      bereavementLeave: false,
      educationAssistance: false,
      trainingPrograms: false,
      gymMembership: false,
      mealAllowance: false,
      transportationAllowance: false,
      phoneAllowance: false,
      internetAllowance: false,
      homeOfficeAllowance: false,
      professionalDevelopment: false,
      conferenceAttendance: false,
      certificationReimbursement: false,
      stockOptions: false,
      performanceBonus: false,
      profitSharing: false,
      flexibleWorkHours: false,
      remoteWork: false,
      compressedWorkWeek: false,
      jobSharing: false,
      sabbatical: false,
      volunteerTime: false,
      wellnessProgram: false,
      employeeAssistanceProgram: false,
      childcareAssistance: false,
      eldercareAssistance: false,
      petInsurance: false,
      legalAssistance: false,
      financialPlanning: false,
      taxPreparation: false,
      identityTheftProtection: false,
      travelInsurance: false,
      internationalAssignment: false,
      relocationAssistance: false,
      housingAllowance: false,
      costOfLivingAdjustment: false
    },
    
    // Skills, Certifications, Languages, Work Experience, Education
    skills: [],
    certifications: [],
    languages: [],
    workExperience: [],
    education: [],
    
    // Additional Employee Details
    probationEndDate: '',
    contractType: 'permanent',
    workLocation: '',
    shiftPattern: 'day_shift',
    visaStatus: '',
    emergencyContactSecondary: {
      name: '',
      relationship: '',
      phone: '',
      email: ''
    },
    
    // Additional Notes
    notes: '',
    
    // Work Schedule
    workSchedule: {
      startTime: '09:00',
      endTime: '17:00',
      timezone: 'UTC',
      workDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
    },
    
    // Performance and Reviews
    performance: {
      lastReviewDate: '',
      nextReviewDate: '',
      rating: null,
      notes: ''
    }
  });

  // Load employee data on component mount
  useEffect(() => {
    console.log('EditEmployee mounted with employeeId:', employeeId);
    if (employeeId && employeeId !== 'undefined') {
      loadEmployeeData();
      loadCompanies();
    }
  }, [employeeId]);

  const loadEmployeeData = async () => {
    try {
      setLoading(true);
      
      // Validate employeeId
      if (!employeeId || employeeId === 'undefined') {
        throw new Error('Invalid employee ID');
      }
      
      console.log('Loading employee data for ID:', employeeId);
      const response = await HRDataService.employees.getEmployeeById(employeeId);
      
      if (response.success) {
        const employee = response.data;
        setOriginalData(employee);
        
        // Map the employee data to our state structure
        setEmployeeData({
          ...employee,
          // Ensure nested objects exist
          address: employee.address || {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: ''
          },
          emergencyContact: employee.emergencyContact || {
            name: '',
            relationship: '',
            phone: '',
            email: '',
            address: ''
          },
          bankInfo: employee.bankInfo || {
            bankName: '',
            branchName: '',
            accountNumber: '',
            accountHolderName: '',
            routingNumber: '',
            accountType: '',
            attachment: null
          },
          salary: employee.salary || {
            baseSalary: 0,
            currency: 'USD',
            payFrequency: 'monthly'
          },
          benefits: {
            healthInsurance: employee.benefits?.healthInsurance || false,
            dentalInsurance: employee.benefits?.dentalInsurance || false,
            visionInsurance: employee.benefits?.visionInsurance || false,
            lifeInsurance: employee.benefits?.lifeInsurance || false,
            retirementPlan: employee.benefits?.retirementPlan || false,
            paidTimeOff: employee.benefits?.paidTimeOff !== undefined ? employee.benefits.paidTimeOff : true,
            disabilityInsurance: employee.benefits?.disabilityInsurance || false,
            accidentInsurance: employee.benefits?.accidentInsurance || false,
            criticalIllnessInsurance: employee.benefits?.criticalIllnessInsurance || false,
            maternityLeave: employee.benefits?.maternityLeave || false,
            paternityLeave: employee.benefits?.paternityLeave || false,
            sickLeave: employee.benefits?.sickLeave || false,
            vacationDays: employee.benefits?.vacationDays || false,
            personalDays: employee.benefits?.personalDays || false,
            bereavementLeave: employee.benefits?.bereavementLeave || false,
            educationAssistance: employee.benefits?.educationAssistance || false,
            trainingPrograms: employee.benefits?.trainingPrograms || false,
            gymMembership: employee.benefits?.gymMembership || false,
            mealAllowance: employee.benefits?.mealAllowance || false,
            transportationAllowance: employee.benefits?.transportationAllowance || false,
            phoneAllowance: employee.benefits?.phoneAllowance || false,
            internetAllowance: employee.benefits?.internetAllowance || false,
            homeOfficeAllowance: employee.benefits?.homeOfficeAllowance || false,
            professionalDevelopment: employee.benefits?.professionalDevelopment || false,
            conferenceAttendance: employee.benefits?.conferenceAttendance || false,
            certificationReimbursement: employee.benefits?.certificationReimbursement || false,
            stockOptions: employee.benefits?.stockOptions || false,
            performanceBonus: employee.benefits?.performanceBonus || false,
            profitSharing: employee.benefits?.profitSharing || false,
            flexibleWorkHours: employee.benefits?.flexibleWorkHours || false,
            remoteWork: employee.benefits?.remoteWork || false,
            compressedWorkWeek: employee.benefits?.compressedWorkWeek || false,
            jobSharing: employee.benefits?.jobSharing || false,
            sabbatical: employee.benefits?.sabbatical || false,
            volunteerTime: employee.benefits?.volunteerTime || false,
            wellnessProgram: employee.benefits?.wellnessProgram || false,
            employeeAssistanceProgram: employee.benefits?.employeeAssistanceProgram || false,
            childcareAssistance: employee.benefits?.childcareAssistance || false,
            eldercareAssistance: employee.benefits?.eldercareAssistance || false,
            petInsurance: employee.benefits?.petInsurance || false,
            legalAssistance: employee.benefits?.legalAssistance || false,
            financialPlanning: employee.benefits?.financialPlanning || false,
            taxPreparation: employee.benefits?.taxPreparation || false,
            identityTheftProtection: employee.benefits?.identityTheftProtection || false,
            travelInsurance: employee.benefits?.travelInsurance || false,
            internationalAssignment: employee.benefits?.internationalAssignment || false,
            relocationAssistance: employee.benefits?.relocationAssistance || false,
            housingAllowance: employee.benefits?.housingAllowance || false,
            costOfLivingAdjustment: employee.benefits?.costOfLivingAdjustment || false
          },
          startingSalary: employee.startingSalary || {
            baseSalary: 0,
            currency: 'USD'
          },
          currentSalary: employee.currentSalary || {
            baseSalary: 0,
            currency: 'USD'
          },
          workSchedule: employee.workSchedule || {
            startTime: '09:00',
            endTime: '17:00',
            timezone: 'UTC',
            workDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
          },
          performance: employee.performance || {
            lastReviewDate: '',
            nextReviewDate: '',
            rating: null,
            notes: ''
          },
          emergencyContactSecondary: employee.emergencyContactSecondary || {
            name: '',
            relationship: '',
            phone: '',
            email: ''
          },
          // Ensure arrays exist
          skills: employee.skills || [],
          certifications: employee.certifications || [],
          languages: employee.languages || [],
          workExperience: employee.workExperience || [],
          education: employee.education || []
        });
        
        // Load managers for the employee's company
        if (employee.company) {
          loadManagers(employee.company._id || employee.company);
        }
      } else {
        throw new Error(response.message || 'Failed to load employee data');
      }
    } catch (error) {
      console.error('Error loading employee:', error);
      setError(error.message);
      toast.error('Failed to load employee data');
    } finally {
      setLoading(false);
    }
  };

  const loadCompanies = async () => {
    try {
      const response = await HRDataService.companies.getAllCompanies();
      if (response.success) {
        setCompanies(response.data.companies || response.data);
      }
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  const loadManagers = async (companyId) => {
    try {
      const response = await HRDataService.employees.getEmployeesByCompany(companyId);
      if (response.success) {
        const employees = response.data.employees || response.data;
        const managerCandidates = employees.filter(emp => 
          emp._id !== employeeId && 
          emp.status === 'active' &&
          ['Team Lead', 'Senior Manager', 'Manager', 'Assistant Manager'].includes(emp.managerLevel)
        );
        setManagers(managerCandidates);
      }
    } catch (error) {
      console.error('Error loading managers:', error);
    }
  };

  // Generic field update handler
  const updateField = (fieldPath, value) => {
    setEmployeeData(prev => {
      const newData = { ...prev };
      const keys = fieldPath.split('.');
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  // Array manipulation helpers
  const addArrayItem = (arrayPath, newItem) => {
    setEmployeeData(prev => {
      const newData = { ...prev };
      const keys = arrayPath.split('.');
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      if (!current[keys[keys.length - 1]]) {
        current[keys[keys.length - 1]] = [];
      }
      
      current[keys[keys.length - 1]] = [...current[keys[keys.length - 1]], newItem];
      return newData;
    });
  };

  const removeArrayItem = (arrayPath, index) => {
    setEmployeeData(prev => {
      const newData = { ...prev };
      const keys = arrayPath.split('.');
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = current[keys[keys.length - 1]].filter((_, i) => i !== index);
      return newData;
    });
  };

  const updateArrayItem = (arrayPath, index, field, value) => {
    setEmployeeData(prev => {
      const newData = { ...prev };
      const keys = arrayPath.split('.');
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]][index][field] = value;
      return newData;
    });
  };

  // Step navigation
  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step) => {
    setCurrentStep(step);
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      setError('');
      
      // Upload bank attachment first if it's a new file
      if (employeeData.bankInfo?.attachment && employeeData.bankInfo.attachment instanceof File) {
        try {
          toast.loading('Uploading bank document...', { id: 'bank-upload' });
          const uploadResponse = await FileUploadService.uploadBankDocument(
            employeeData.bankInfo.attachment,
            employeeId
          );
          
          if (uploadResponse.success) {
            // Update employeeData with the uploaded file info
            employeeData.bankInfo.attachment = {
              fileName: uploadResponse.data.fileName,
              fileUrl: uploadResponse.data.fileUrl,
              fileSize: employeeData.bankInfo.attachment.size,
              uploadDate: new Date()
            };
            toast.success('Bank document uploaded successfully', { id: 'bank-upload' });
          } else {
            toast.error('Failed to upload bank document', { id: 'bank-upload' });
          }
        } catch (uploadError) {
          console.error('Error uploading bank document:', uploadError);
          toast.error('Failed to upload bank document', { id: 'bank-upload' });
        }
      }
      
      // Prepare data for submission
      const submitData = { ...employeeData };
      
      // Remove readonly fields that shouldn't be updated
      delete submitData._id;
      delete submitData.__v;
      delete submitData.createdAt;
      delete submitData.updatedAt;
      delete submitData.employeeNumber; // This is auto-generated
      
      const response = await HRDataService.employees.updateEmployee(employeeId, submitData);
      
      if (response.success) {
        setSuccess('Employee updated successfully!');
        toast.success('Employee updated successfully!');
        
        // Navigate back to employee list after a short delay
        setTimeout(() => {
          navigate('/hr/employees');
        }, 2000);
      } else {
        throw new Error(response.message || 'Failed to update employee');
      }
    } catch (error) {
      console.error('Error updating employee:', error);
      setError(error.message);
      toast.error(error.message || 'Failed to update employee');
    } finally {
      setSubmitting(false);
    }
  };

  // Check if employeeId is valid
  if (!employeeId || employeeId === 'undefined') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Invalid Employee ID
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            The employee ID in the URL is invalid or missing.
          </p>
          <button
            onClick={() => navigate('/hr/employees')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Employees
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error && !employeeData.firstName) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Error Loading Employee
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => navigate('/hr/employees')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Employees
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                  <Edit className="h-6 w-6 mr-2" />
                  Edit Employee
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Update {employeeData.firstName} {employeeData.lastName}'s information
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <div key={step} className="flex items-center">
                <button
                  onClick={() => goToStep(step)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    step <= currentStep
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {step}
                </button>
                {step < 6 && (
                  <div className={`w-full h-1 mx-2 ${
                    step < currentStep ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-600 dark:text-gray-400">
            <span>Personal</span>
            <span>Employment</span>
            <span>Address</span>
            <span>Experience</span>
            <span>Benefits</span>
            <span>Documents</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
            >
              <div className="flex items-center mb-6">
                <User className="h-6 w-6 text-blue-600 mr-3" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Personal Information
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Initials
                  </label>
                  <input
                    type="text"
                    value={employeeData.initials || ''}
                    onChange={(e) => updateField('initials', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="e.g., J.D."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={employeeData.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Middle Name
                  </label>
                  <input
                    type="text"
                    value={employeeData.middleName || ''}
                    onChange={(e) => updateField('middleName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Enter middle name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={employeeData.lastName}
                    onChange={(e) => updateField('lastName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Preferred Name
                  </label>
                  <input
                    type="text"
                    value={employeeData.preferredName || ''}
                    onChange={(e) => updateField('preferredName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Preferred name or nickname"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={employeeData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={employeeData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={employeeData.dateOfBirth ? employeeData.dateOfBirth.split('T')[0] : ''}
                    onChange={(e) => updateField('dateOfBirth', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Gender
                  </label>
                  <select
                    value={employeeData.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Marital Status
                  </label>
                  <select
                    value={employeeData.maritalStatus}
                    onChange={(e) => updateField('maritalStatus', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Select Status</option>
                    <option value="single">Single</option>
                    <option value="married">Married</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nationality
                  </label>
                  <input
                    type="text"
                    value={employeeData.nationality}
                    onChange={(e) => updateField('nationality', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="e.g., American, British, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Religion
                  </label>
                  <input
                    type="text"
                    value={employeeData.religion || ''}
                    onChange={(e) => updateField('religion', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Enter religion"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Race
                  </label>
                  <input
                    type="text"
                    value={employeeData.race || ''}
                    onChange={(e) => updateField('race', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Enter race/ethnicity"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    NIC (National Identity Card)
                  </label>
                  <input
                    type="text"
                    value={employeeData.nic || ''}
                    onChange={(e) => updateField('nic', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Enter NIC number"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Employment Information */}
          {currentStep === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
            >
              <div className="flex items-center mb-6">
                <Briefcase className="h-6 w-6 text-blue-600 mr-3" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Employment Information
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    value={employeeData.employeeId}
                    onChange={(e) => updateField('employeeId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Custom Employee ID (optional)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Employee Number
                  </label>
                  <input
                    type="text"
                    value={employeeData.employeeNumber}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-600 dark:border-gray-600 dark:text-gray-300"
                    placeholder="Auto-generated"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Company <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={employeeData.company._id || employeeData.company}
                    onChange={(e) => {
                      updateField('company', e.target.value);
                      loadManagers(e.target.value);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  >
                    <option value="">Select Company</option>
                    {companies.map(comp => (
                      <option key={comp._id} value={comp._id}>
                        {comp.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={employeeData.department}
                    onChange={(e) => updateField('department', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations">Operations</option>
                    <option value="Customer Support">Customer Support</option>
                    <option value="Research & Development">Research & Development</option>
                    <option value="Legal">Legal</option>
                    <option value="Administration">Administration</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Position <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={employeeData.position}
                    onChange={(e) => updateField('position', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="e.g., Software Engineer, Account Manager"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Job Category
                  </label>
                  <select
                    value={employeeData.jobCategory || ''}
                    onChange={(e) => updateField('jobCategory', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Select Job Category</option>
                    <option value="Technical">Technical</option>
                    <option value="Non-Technical">Non-Technical</option>
                    <option value="Management">Management</option>
                    <option value="Manager">Manager</option>
                    <option value="Consultant">Consultant</option>
                    <option value="Lead">Lead</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations">Operations</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Customer Service">Customer Service</option>
                    <option value="Administration">Administration</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Employment Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={employeeData.employmentType}
                    onChange={(e) => updateField('employmentType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  >
                    <option value="">Select Type</option>
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                    <option value="temporary">Temporary</option>
                    <option value="intern">Intern</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Hire Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={employeeData.hireDate ? employeeData.hireDate.split('T')[0] : ''}
                    onChange={(e) => updateField('hireDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Employment Status
                  </label>
                  <select
                    value={employeeData.status}
                    onChange={(e) => updateField('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on-leave">On Leave</option>
                    <option value="suspended">Suspended</option>
                    <option value="terminated">Terminated</option>
                    <option value="resigned">Resigned</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Reporting Manager
                  </label>
                  <select
                    value={employeeData.reportingManager?._id || employeeData.reportingManager || ''}
                    onChange={(e) => updateField('reportingManager', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Select Manager</option>
                    {managers.map(manager => (
                      <option key={manager._id} value={manager._id}>
                        {manager.firstName} {manager.lastName} - {manager.position}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Manager Level
                  </label>
                  <select
                    value={employeeData.managerLevel}
                    onChange={(e) => updateField('managerLevel', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="Individual Contributor">Individual Contributor</option>
                    <option value="Team Lead">Team Lead</option>
                    <option value="Assistant Manager">Assistant Manager</option>
                    <option value="Manager">Manager</option>
                    <option value="Senior Manager">Senior Manager</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Reports To
                  </label>
                  <input
                    type="text"
                    value={employeeData.reportsTo || ''}
                    onChange={(e) => updateField('reportsTo', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Enter reporting manager name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Shift
                  </label>
                  <select
                    value={employeeData.shift}
                    onChange={(e) => updateField('shift', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="day">Day Shift</option>
                    <option value="night">Night Shift</option>
                    <option value="morning">Morning Shift</option>
                    <option value="evening">Evening Shift</option>
                    <option value="rotating">Rotating Shift</option>
                    <option value="flexible">Flexible Hours</option>
                  </select>
                </div>
              </div>

              {/* Salary Information */}
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Salary Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Starting Salary
                    </label>
                    <input
                      type="number"
                      value={employeeData.startingSalary.baseSalary}
                      onChange={(e) => updateField('startingSalary.baseSalary', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Current Salary
                    </label>
                    <input
                      type="number"
                      value={employeeData.currentSalary.baseSalary}
                      onChange={(e) => updateField('currentSalary.baseSalary', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Currency
                    </label>
                    <select
                      value={employeeData.salary.currency}
                      onChange={(e) => {
                        updateField('salary.currency', e.target.value);
                        updateField('startingSalary.currency', e.target.value);
                        updateField('currentSalary.currency', e.target.value);
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="INR">INR</option>
                      <option value="CAD">CAD</option>
                      <option value="AUD">AUD</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Tax and Social Security Information */}
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Tax and Social Security Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      TIN (Tax Identification Number)
                    </label>
                    <input
                      type="text"
                      value={employeeData.tin || ''}
                      onChange={(e) => updateField('tin', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Enter TIN number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      ETF (Employees' Trust Fund)
                    </label>
                    <input
                      type="text"
                      value={employeeData.etf || ''}
                      onChange={(e) => updateField('etf', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Enter ETF number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      EPF (Employees' Provident Fund)
                    </label>
                    <input
                      type="text"
                      value={employeeData.epf || ''}
                      onChange={(e) => updateField('epf', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Enter EPF number"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Address & Emergency Contact */}
          {currentStep === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
            >
              <div className="flex items-center mb-6">
                <MapPin className="h-6 w-6 text-blue-600 mr-3" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Address & Emergency Contact
                </h2>
              </div>

              {/* Address Information */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <Home className="h-5 w-5 mr-2" />
                  Address Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={employeeData.address.street}
                      onChange={(e) => updateField('address.street', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Street address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      value={employeeData.address.city}
                      onChange={(e) => updateField('address.city', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="City"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      State/Province
                    </label>
                    <input
                      type="text"
                      value={employeeData.address.state}
                      onChange={(e) => updateField('address.state', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="State/Province"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      ZIP/Postal Code
                    </label>
                    <input
                      type="text"
                      value={employeeData.address.zipCode}
                      onChange={(e) => updateField('address.zipCode', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="ZIP/Postal Code"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      value={employeeData.address.country}
                      onChange={(e) => updateField('address.country', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Country"
                    />
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <Phone className="h-5 w-5 mr-2" />
                  Emergency Contact
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Contact Name
                    </label>
                    <input
                      type="text"
                      value={employeeData.emergencyContact.name}
                      onChange={(e) => updateField('emergencyContact.name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Emergency contact name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Relationship
                    </label>
                    <input
                      type="text"
                      value={employeeData.emergencyContact.relationship}
                      onChange={(e) => updateField('emergencyContact.relationship', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="e.g., Spouse, Parent, Sibling"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={employeeData.emergencyContact.phone}
                      onChange={(e) => updateField('emergencyContact.phone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Emergency contact phone"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={employeeData.emergencyContact.email}
                      onChange={(e) => updateField('emergencyContact.email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Emergency contact email"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Address
                    </label>
                    <textarea
                      value={employeeData.emergencyContact.address}
                      onChange={(e) => updateField('emergencyContact.address', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Emergency contact address"
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* Bank Information */}
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Bank Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={employeeData.bankInfo.bankName}
                      onChange={(e) => updateField('bankInfo.bankName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Bank name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Branch Name
                    </label>
                    <input
                      type="text"
                      value={employeeData.bankInfo.branchName}
                      onChange={(e) => updateField('bankInfo.branchName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Branch name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={employeeData.bankInfo.accountNumber}
                      onChange={(e) => updateField('bankInfo.accountNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Account number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      value={employeeData.bankInfo.accountHolderName}
                      onChange={(e) => updateField('bankInfo.accountHolderName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Account holder name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Routing Number
                    </label>
                    <input
                      type="text"
                      value={employeeData.bankInfo.routingNumber}
                      onChange={(e) => updateField('bankInfo.routingNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Routing number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Type
                    </label>
                    <select
                      value={employeeData.bankInfo.accountType}
                      onChange={(e) => updateField('bankInfo.accountType', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="">Select Account Type</option>
                      <option value="checking">Checking</option>
                      <option value="savings">Savings</option>
                    </select>
                  </div>
                </div>

                {/* Bank Document Attachment */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bank Document Attachment
                  </label>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          updateField('bankInfo.attachment', file);
                        }
                      }}
                      className="hidden"
                      id="bank-attachment-edit"
                    />
                    <label
                      htmlFor="bank-attachment-edit"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      <Upload className="h-8 w-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {employeeData.bankInfo.attachment ? 
                          (employeeData.bankInfo.attachment.name || 'Bank document uploaded') : 
                          'Click to upload bank document'
                        }
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        PDF, JPG, PNG, DOC, DOCX (Max 10MB)
                      </span>
                    </label>
                    {employeeData.bankInfo.attachment && (
                      <div className="mt-2 flex items-center justify-center space-x-2">
                        <FileIcon className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-green-600">
                          {employeeData.bankInfo.attachment.name || 'Bank document'}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateField('bankInfo.attachment', null)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Experience & Education */}
          {currentStep === 4 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
            >
              <div className="flex items-center mb-6">
                <GraduationCap className="h-6 w-6 text-blue-600 mr-3" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Experience & Education
                </h2>
              </div>

              {/* Skills Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Skills
                </h3>
                <div className="space-y-4">
                  {employeeData.skills.map((skill, index) => (
                    <div key={index} className="flex gap-4 items-center">
                      <input
                        type="text"
                        value={skill.name}
                        onChange={(e) => updateArrayItem('skills', index, 'name', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Skill name"
                      />
                      <select
                        value={skill.level}
                        onChange={(e) => updateArrayItem('skills', index, 'level', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                        <option value="expert">Expert</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('skills', index)}
                        className="p-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('skills', { name: '', level: 'beginner' })}
                    className="flex items-center px-4 py-2 text-blue-600 hover:text-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Skill
                  </button>
                </div>
              </div>

              {/* Languages Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <Globe className="h-5 w-5 mr-2" />
                  Languages
                </h3>
                <div className="space-y-4">
                  {employeeData.languages.map((language, index) => (
                    <div key={index} className="flex gap-4 items-center">
                      <input
                        type="text"
                        value={language.name}
                        onChange={(e) => updateArrayItem('languages', index, 'name', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Language name"
                      />
                      <select
                        value={language.proficiency}
                        onChange={(e) => updateArrayItem('languages', index, 'proficiency', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      >
                        <option value="basic">Basic</option>
                        <option value="conversational">Conversational</option>
                        <option value="fluent">Fluent</option>
                        <option value="native">Native</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('languages', index)}
                        className="p-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('languages', { name: '', proficiency: 'basic' })}
                    className="flex items-center px-4 py-2 text-blue-600 hover:text-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Language
                  </button>
                </div>
              </div>

              {/* Certifications Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Certifications
                </h3>
                <div className="space-y-4">
                  {employeeData.certifications.map((cert, index) => (
                    <div key={index} className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={cert.name}
                          onChange={(e) => updateArrayItem('certifications', index, 'name', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Certification Name"
                        />
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) => updateArrayItem('certifications', index, 'issuer', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Issuing Organization"
                        />
                        <input
                          type="date"
                          value={cert.issueDate ? cert.issueDate.split('T')[0] : ''}
                          onChange={(e) => updateArrayItem('certifications', index, 'issueDate', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            type="date"
                            value={cert.expiryDate ? cert.expiryDate.split('T')[0] : ''}
                            onChange={(e) => updateArrayItem('certifications', index, 'expiryDate', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            placeholder="Expiry Date"
                          />
                          <button
                            type="button"
                            onClick={() => removeArrayItem('certifications', index)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={cert.credentialId || ''}
                        onChange={(e) => updateArrayItem('certifications', index, 'credentialId', e.target.value)}
                        className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Credential ID (optional)"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('certifications', { name: '', issuer: '', issueDate: '', expiryDate: '', credentialId: '' })}
                    className="flex items-center px-4 py-2 text-blue-600 hover:text-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Certification
                  </button>
                </div>
              </div>

              {/* Work Experience Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <Briefcase className="h-5 w-5 mr-2" />
                  Work Experience
                </h3>
                <div className="space-y-4">
                  {employeeData.workExperience.map((exp, index) => (
                    <div key={index} className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => updateArrayItem('workExperience', index, 'company', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Company Name"
                        />
                        <input
                          type="text"
                          value={exp.position}
                          onChange={(e) => updateArrayItem('workExperience', index, 'position', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Job Position"
                        />
                        <input
                          type="date"
                          value={exp.startDate ? exp.startDate.split('T')[0] : ''}
                          onChange={(e) => updateArrayItem('workExperience', index, 'startDate', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                        <div className="flex items-center gap-2">
                          {!exp.current && (
                            <input
                              type="date"
                              value={exp.endDate ? exp.endDate.split('T')[0] : ''}
                              onChange={(e) => updateArrayItem('workExperience', index, 'endDate', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                          )}
                          <label className="flex items-center space-x-2 text-sm">
                            <input
                              type="checkbox"
                              checked={exp.current}
                              onChange={(e) => updateArrayItem('workExperience', index, 'current', e.target.checked)}
                              className="rounded"
                            />
                            <span className="text-gray-700 dark:text-gray-300">Current</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => removeArrayItem('workExperience', index)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={exp.location || ''}
                        onChange={(e) => updateArrayItem('workExperience', index, 'location', e.target.value)}
                        className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Location (City, Country)"
                      />
                      <textarea
                        value={exp.description || ''}
                        onChange={(e) => updateArrayItem('workExperience', index, 'description', e.target.value)}
                        className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Job description, responsibilities, achievements..."
                        rows={3}
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('workExperience', { company: '', position: '', startDate: '', endDate: '', current: false, description: '', location: '' })}
                    className="flex items-center px-4 py-2 text-blue-600 hover:text-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Work Experience
                  </button>
                </div>
              </div>

              {/* Education Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <GraduationCap className="h-5 w-5 mr-2" />
                  Education
                </h3>
                <div className="space-y-4">
                  {employeeData.education.map((edu, index) => (
                    <div key={index} className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => updateArrayItem('education', index, 'institution', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Institution/University"
                        />
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => updateArrayItem('education', index, 'degree', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Degree (e.g., Bachelor's, Master's)"
                        />
                        <input
                          type="text"
                          value={edu.fieldOfStudy}
                          onChange={(e) => updateArrayItem('education', index, 'fieldOfStudy', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Field of Study"
                        />
                        <input
                          type="text"
                          value={edu.grade || ''}
                          onChange={(e) => updateArrayItem('education', index, 'grade', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Grade/GPA (optional)"
                        />
                        <input
                          type="date"
                          value={edu.startDate ? edu.startDate.split('T')[0] : ''}
                          onChange={(e) => updateArrayItem('education', index, 'startDate', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                        <div className="flex items-center gap-2">
                          {!edu.current && (
                            <input
                              type="date"
                              value={edu.endDate ? edu.endDate.split('T')[0] : ''}
                              onChange={(e) => updateArrayItem('education', index, 'endDate', e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                          )}
                          <label className="flex items-center space-x-2 text-sm">
                            <input
                              type="checkbox"
                              checked={edu.current}
                              onChange={(e) => updateArrayItem('education', index, 'current', e.target.checked)}
                              className="rounded"
                            />
                            <span className="text-gray-700 dark:text-gray-300">Current</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => removeArrayItem('education', index)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <textarea
                        value={edu.description || ''}
                        onChange={(e) => updateArrayItem('education', index, 'description', e.target.value)}
                        className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Additional details, achievements, relevant coursework..."
                        rows={2}
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('education', { institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', current: false, grade: '', description: '' })}
                    className="flex items-center px-4 py-2 text-blue-600 hover:text-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Education
                  </button>
                </div>
              </div>

              {/* Additional Details */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Additional Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Contract Type
                    </label>
                    <select
                      value={employeeData.contractType}
                      onChange={(e) => updateField('contractType', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="permanent">Permanent</option>
                      <option value="contract">Contract</option>
                      <option value="temporary">Temporary</option>
                      <option value="intern">Intern</option>
                      <option value="consultant">Consultant</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Work Location
                    </label>
                    <input
                      type="text"
                      value={employeeData.workLocation}
                      onChange={(e) => updateField('workLocation', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="e.g., Remote, Office, Hybrid"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Shift Pattern
                    </label>
                    <select
                      value={employeeData.shiftPattern}
                      onChange={(e) => updateField('shiftPattern', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="day_shift">Day Shift (9 AM - 5 PM)</option>
                      <option value="evening_shift">Evening Shift (2 PM - 10 PM)</option>
                      <option value="night_shift">Night Shift (10 PM - 6 AM)</option>
                      <option value="rotating">Rotating Shifts</option>
                      <option value="flexible">Flexible Hours</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Visa Status
                    </label>
                    <select
                      value={employeeData.visaStatus}
                      onChange={(e) => updateField('visaStatus', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="">Select Status</option>
                      <option value="citizen">Citizen</option>
                      <option value="permanent_resident">Permanent Resident</option>
                      <option value="work_visa">Work Visa</option>
                      <option value="student_visa">Student Visa</option>
                      <option value="dependent_visa">Dependent Visa</option>
                      <option value="refugee">Refugee Status</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Probation End Date
                    </label>
                    <input
                      type="date"
                      value={employeeData.probationEndDate ? employeeData.probationEndDate.split('T')[0] : ''}
                      onChange={(e) => updateField('probationEndDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 5: Benefits & Work Schedule */}
          {currentStep === 5 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
            >
              <div className="flex items-center mb-6">
                <Shield className="h-6 w-6 text-blue-600 mr-3" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Benefits & Work Schedule
                </h2>
              </div>

              {/* Benefits */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Benefits
                </h3>
                
                {/* Insurance Benefits */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">Insurance Benefits</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(employeeData.benefits)
                      .filter(([key]) => key.includes('Insurance'))
                      .map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updateField(`benefits.${key}`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Leave Benefits */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">Leave Benefits</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(employeeData.benefits)
                      .filter(([key]) => key.includes('Leave') || key.includes('Days') || key.includes('TimeOff'))
                      .map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updateField(`benefits.${key}`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Allowances */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">Allowances</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(employeeData.benefits)
                      .filter(([key]) => key.includes('Allowance'))
                      .map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updateField(`benefits.${key}`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Development & Training */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">Development & Training</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(employeeData.benefits)
                      .filter(([key]) => key.includes('Development') || key.includes('Training') || key.includes('Education') || key.includes('Conference') || key.includes('Certification'))
                      .map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updateField(`benefits.${key}`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Work Arrangements */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">Work Arrangements</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(employeeData.benefits)
                      .filter(([key]) => key.includes('Work') || key.includes('Remote') || key.includes('Flexible') || key.includes('Compressed') || key.includes('Job') || key.includes('Sabbatical'))
                      .map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updateField(`benefits.${key}`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Financial Benefits */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">Financial Benefits</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(employeeData.benefits)
                      .filter(([key]) => key.includes('Stock') || key.includes('Bonus') || key.includes('Profit') || key.includes('Retirement'))
                      .map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updateField(`benefits.${key}`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Wellness & Support */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">Wellness & Support</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(employeeData.benefits)
                      .filter(([key]) => key.includes('Wellness') || key.includes('Assistance') || key.includes('Program') || key.includes('Gym') || key.includes('Volunteer'))
                      .map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updateField(`benefits.${key}`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Other Benefits */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">Other Benefits</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(employeeData.benefits)
                      .filter(([key]) => !key.includes('Insurance') && !key.includes('Leave') && !key.includes('Days') && !key.includes('TimeOff') && !key.includes('Allowance') && !key.includes('Development') && !key.includes('Training') && !key.includes('Education') && !key.includes('Conference') && !key.includes('Certification') && !key.includes('Work') && !key.includes('Remote') && !key.includes('Flexible') && !key.includes('Compressed') && !key.includes('Job') && !key.includes('Sabbatical') && !key.includes('Stock') && !key.includes('Bonus') && !key.includes('Profit') && !key.includes('Retirement') && !key.includes('Wellness') && !key.includes('Assistance') && !key.includes('Program') && !key.includes('Gym') && !key.includes('Volunteer'))
                      .map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => updateField(`benefits.${key}`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>
              </div>

              {/* Work Schedule */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Work Schedule
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={employeeData.workSchedule.startTime}
                      onChange={(e) => updateField('workSchedule.startTime', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={employeeData.workSchedule.endTime}
                      onChange={(e) => updateField('workSchedule.endTime', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Timezone
                    </label>
                    <input
                      type="text"
                      value={employeeData.workSchedule.timezone}
                      onChange={(e) => updateField('workSchedule.timezone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="e.g., UTC, EST, PST"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={employeeData.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Additional notes about the employee"
                    rows={4}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 6: Review & Documents */}
          {currentStep === 6 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
            >
              <div className="flex items-center mb-6">
                <FileText className="h-6 w-6 text-blue-600 mr-3" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Review & Submit
                </h2>
              </div>

              <div className="space-y-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                    Employee Summary
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Name:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">
                        {employeeData.firstName} {employeeData.lastName}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Email:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{employeeData.email}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Position:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{employeeData.position}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Department:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{employeeData.department}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Employment Type:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{employeeData.employmentType}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Status:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{employeeData.status}</span>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Please review all the information above before submitting the changes.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
          
          {/* Navigation Buttons */}
          <div className="flex justify-between pt-8 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`flex items-center px-4 py-2 rounded-lg ${
                currentStep === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-800'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </button>

            <div className="flex space-x-4">
              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {submitting ? (
                    <LoadingSpinner size="small" className="mr-2" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  {submitting ? 'Updating...' : 'Update Employee'}
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Success/Error Messages */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
          >
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              <span className="text-green-700 dark:text-green-300">{success}</span>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
          >
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-red-700 dark:text-red-300">{error}</span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default EditEmployee;
