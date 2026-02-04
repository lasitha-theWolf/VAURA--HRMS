import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useSEO, SEO_CONFIGS } from '../../../hooks/useSEO';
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
  File,
  X
} from 'lucide-react';

const AddEmployeeEnhanced = () => {
  const { user, selectedCompany } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [totalSteps] = useState(6);
  const [companies, setCompanies] = useState([]);
  const [managers, setManagers] = useState([]);
  const [fileUploads, setFileUploads] = useState({});
  const [uploadProgress, setUploadProgress] = useState({});
  const [isUploading, setIsUploading] = useState({});

  // SEO Configuration
  useSEO(SEO_CONFIGS.hr.addEmployee);

  // Individual state variables for each field - this prevents re-rendering issues
  const [initials, setInitials] = useState('');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [preferredName, setPreferredName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [nationality, setNationality] = useState('');
  const [religion, setReligion] = useState('');
  const [race, setRace] = useState('');
  const [nic, setNic] = useState('');

  // Employment fields
  const [company, setCompany] = useState('');
  const [employeeId, setEmployeeId] = useState(''); // Manual employee ID input
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [jobCategory, setJobCategory] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [reportingManager, setReportingManager] = useState('');
  const [reportsTo, setReportsTo] = useState('');
  const [managerLevel, setManagerLevel] = useState('Individual Contributor');
  const [shift, setShift] = useState('day');
  const [startingSalary, setStartingSalary] = useState('');
  const [currentSalary, setCurrentSalary] = useState('');
  const [currency, setCurrency] = useState('USD');

  // Address fields
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  // Emergency Contact fields
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyRelationship, setEmergencyRelationship] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [emergencyEmail, setEmergencyEmail] = useState('');

  // Bank Details fields
  const [bankName, setBankName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [routingNumber, setRoutingNumber] = useState('');
  const [accountType, setAccountType] = useState('');
  const [bankAttachment, setBankAttachment] = useState(null);

  // Tax and Social Security fields
  const [tin, setTin] = useState('');
  const [etf, setEtf] = useState('');
  const [epf, setEpf] = useState('');

  // Benefits fields
  const [healthInsurance, setHealthInsurance] = useState(false);
  const [dentalInsurance, setDentalInsurance] = useState(false);
  const [visionInsurance, setVisionInsurance] = useState(false);
  const [lifeInsurance, setLifeInsurance] = useState(false);
  const [retirementPlan, setRetirementPlan] = useState(false);
  const [paidTimeOff, setPaidTimeOff] = useState(false);
  const [disabilityInsurance, setDisabilityInsurance] = useState(false);
  const [accidentInsurance, setAccidentInsurance] = useState(false);
  const [criticalIllnessInsurance, setCriticalIllnessInsurance] = useState(false);
  const [maternityLeave, setMaternityLeave] = useState(false);
  const [paternityLeave, setPaternityLeave] = useState(false);
  const [sickLeave, setSickLeave] = useState(false);
  const [vacationDays, setVacationDays] = useState(false);
  const [personalDays, setPersonalDays] = useState(false);
  const [bereavementLeave, setBereavementLeave] = useState(false);
  const [educationAssistance, setEducationAssistance] = useState(false);
  const [trainingPrograms, setTrainingPrograms] = useState(false);
  const [gymMembership, setGymMembership] = useState(false);
  const [mealAllowance, setMealAllowance] = useState(false);
  const [transportAllowance, setTransportAllowance] = useState(false);
  const [mobileAllowance, setMobileAllowance] = useState(false);
  const [laptopAllowance, setLaptopAllowance] = useState(false);
  const [homeOfficeAllowance, setHomeOfficeAllowance] = useState(false);
  const [stockOptions, setStockOptions] = useState(false);
  const [profitSharing, setProfitSharing] = useState(false);
  const [bonusProgram, setBonusProgram] = useState(false);
  const [flexibleWorkingHours, setFlexibleWorkingHours] = useState(false);
  const [remoteWork, setRemoteWork] = useState(false);
  const [compressedWorkWeek, setCompressedWorkWeek] = useState(false);

  // Additional Information fields
  // Additional Information - Enhanced structure
  const [skills, setSkills] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [workExperience, setWorkExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [notes, setNotes] = useState('');

  // Additional Employee Fields
  const [probationEndDate, setProbationEndDate] = useState('');
  const [contractType, setContractType] = useState('permanent');
  const [workLocation, setWorkLocation] = useState('');
  const [shiftPattern, setShiftPattern] = useState('day_shift');
  const [visaStatus, setVisaStatus] = useState('');
  const [emergencyContactSecondary, setEmergencyContactSecondary] = useState({
    name: '',
    relationship: '',
    phone: '',
    email: ''
  });

  // Helper functions for dynamic fields
  const addSkill = () => {
    setSkills([...skills, { name: '', level: 'beginner' }]);
  };

  const removeSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const updateSkill = (index, field, value) => {
    const updatedSkills = [...skills];
    updatedSkills[index][field] = value;
    setSkills(updatedSkills);
  };

  const addLanguage = () => {
    setLanguages([...languages, { name: '', proficiency: 'basic' }]);
  };

  const removeLanguage = (index) => {
    setLanguages(languages.filter((_, i) => i !== index));
  };

  const updateLanguage = (index, field, value) => {
    const updatedLanguages = [...languages];
    updatedLanguages[index][field] = value;
    setLanguages(updatedLanguages);
  };

  const addCertification = () => {
    setCertifications([...certifications, { 
      name: '', 
      issuer: '', 
      issueDate: '', 
      expiryDate: '', 
      credentialId: '' 
    }]);
  };

  const removeCertification = (index) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  const updateCertification = (index, field, value) => {
    const updatedCertifications = [...certifications];
    updatedCertifications[index][field] = value;
    setCertifications(updatedCertifications);
  };

  const addWorkExperience = () => {
    setWorkExperience([...workExperience, {
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      location: ''
    }]);
  };

  const removeWorkExperience = (index) => {
    setWorkExperience(workExperience.filter((_, i) => i !== index));
  };

  const updateWorkExperience = (index, field, value) => {
    const updatedWorkExperience = [...workExperience];
    updatedWorkExperience[index][field] = value;
    setWorkExperience(updatedWorkExperience);
  };

  const addEducation = () => {
    setEducation([...education, {
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      current: false,
      grade: '',
      description: ''
    }]);
  };

  const removeEducation = (index) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  const updateEducation = (index, field, value) => {
    const updatedEducation = [...education];
    updatedEducation[index][field] = value;
    setEducation(updatedEducation);
  };

  // Static departments list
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

  // Step configuration
  const steps = [
    { id: 1, title: 'Personal Info', icon: User, description: 'Basic personal information' },
    { id: 2, title: 'Employment', icon: Briefcase, description: 'Job details and salary' },
    { id: 3, title: 'Documents', icon: FileText, description: 'Upload required documents' },
    { id: 4, title: 'Address & Contact', icon: MapPin, description: 'Address and emergency contact' },
    { id: 5, title: 'Benefits', icon: Heart, description: 'Benefits and allowances' },
    { id: 6, title: 'Review', icon: CheckCircle, description: 'Review and submit' }
  ];

  // Set company when selectedCompany is available
  useEffect(() => {
    console.log('selectedCompany from context:', selectedCompany);
    if (selectedCompany?._id) {
      setCompany(selectedCompany._id);
    }
  }, [selectedCompany]);

  // Fetch data on component mount
  useEffect(() => {
    fetchCompanies();
    fetchManagers();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await HRDataService.companies.getAllCompanies();
      setCompanies(response.data || []);
    } catch (error) {
      console.error('Error fetching companies:', error);
      setError('Failed to load companies. Please try again.');
    }
  };

  const fetchManagers = async () => {
    try {
      // Build filters object
      const filters = {};
      
      // HR users can only see employees from their selected company
      if (selectedCompany?._id) {
        filters.company = selectedCompany._id;
      }

      const response = await HRDataService.employees.getAllEmployees(1, 100, filters);
      setManagers(response.data?.filter(emp => 
        ['Team Lead', 'Senior Manager', 'Manager', 'Assistant Manager'].includes(emp.managerLevel)
      ) || []);
    } catch (error) {
      console.error('Error fetching managers:', error);
    }
  };

  // File upload with drag and drop
  const onDrop = async (acceptedFiles, rejectedFiles, documentType) => {
    if (rejectedFiles.length > 0) {
      toast.error('Some files were rejected. Please check file type and size.');
      return;
    }

    if (acceptedFiles.length > 0) {
      // Set uploading state for this specific document type
      setIsUploading(prev => ({ ...prev, [documentType]: true }));
      
      // Initialize progress for each file
      const fileProgress = {};
      acceptedFiles.forEach((file, index) => {
        fileProgress[`${documentType}_${index}`] = 0;
      });
      setUploadProgress(prev => ({ ...prev, ...fileProgress }));

      // Simulate upload progress for each file (much faster)
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        const fileKey = `${documentType}_${i}`;
        
        // Very quick progress simulation
        for (let progress = 0; progress <= 100; progress += 50) {
          await new Promise(resolve => setTimeout(resolve, 30)); // Very fast: 30ms delay
          setUploadProgress(prev => ({
            ...prev,
            [fileKey]: progress
          }));
        }
        
        // Add file to uploads after progress completes
        setFileUploads(prev => ({
          ...prev,
          [documentType]: [...(prev[documentType] || []), file]
        }));
      }
      
      // Clear uploading state for this document type
      setIsUploading(prev => ({ ...prev, [documentType]: false }));
      
      // Clear progress after a short delay
      setTimeout(() => {
        const progressKeys = Object.keys(uploadProgress).filter(key => key.startsWith(documentType));
        setUploadProgress(prev => {
          const newProgress = { ...prev };
          progressKeys.forEach(key => delete newProgress[key]);
          return newProgress;
        });
      }, 500); // Reduced from 1000ms to 500ms
      
      toast.success(`${acceptedFiles.length} file(s) uploaded successfully!`);
    }
  };

  const removeFile = (documentType, index) => {
    setFileUploads(prev => ({
      ...prev,
      [documentType]: prev[documentType]?.filter((_, i) => i !== index) || []
    }));
    
    // Remove progress for this file
    const fileKey = `${documentType}_${index}`;
    setUploadProgress(prev => {
      const newProgress = { ...prev };
      delete newProgress[fileKey];
      return newProgress;
    });
  };

  // Check if any upload is in progress
  const hasAnyUploadInProgress = () => {
    return Object.values(isUploading).some(uploading => uploading);
  };

  // Step validation
  const validateCurrentStep = () => {
    switch (currentStep) {
      case 1: // Personal Information
        if (!firstName) {
          setError('First name is required');
          return false;
        }
        if (!lastName) {
          setError('Last name is required');
          return false;
        }
        if (!email) {
          setError('Email is required');
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setError('Please enter a valid email address');
          return false;
        }
        if (!phone) {
          setError('Phone number is required');
          return false;
        }
        if (!dateOfBirth) {
          setError('Date of birth is required');
          return false;
        }
        if (!gender) {
          setError('Gender is required');
          return false;
        }
        break;
      case 2: // Employment Information
        if (!employeeId) {
          setError('Employee ID is required');
          return false;
        }
        if (!department) {
          setError('Department is required');
          return false;
        }
        if (!position) {
          setError('Position is required');
          return false;
        }
        if (!employmentType) {
          setError('Employment type is required');
          return false;
        }
        if (!startDate) {
          setError('Start date is required');
          return false;
        }
        if (!startingSalary) {
          setError('Starting salary is required');
          return false;
        }
        break;
      case 3: // Documents - Optional, no validation required
        break;
      case 4: // Address & Emergency Contact
        if (!street) {
          setError('Street address is required');
          return false;
        }
        if (!city) {
          setError('City is required');
          return false;
        }
        if (!country) {
          setError('Country is required');
          return false;
        }
        if (!emergencyName) {
          setError('Emergency contact name is required');
          return false;
        }
        if (!emergencyPhone) {
          setError('Emergency contact phone is required');
          return false;
        }
        break;
      case 5: // Benefits & Additional Information - Optional
        break;
      case 6: // Review - No validation needed, just display
        break;
    }
    setError(''); // Clear any previous errors
    return true;
  };

  // Step navigation
  const nextStep = () => {
    console.log('Attempting to go to next step from step:', currentStep);
    console.log('Current form data:', {
      firstName, lastName, email, phone, dateOfBirth, gender,
      department, position, employmentType, startDate, startingSalary,
      street, city, country, emergencyName, emergencyPhone
    });
    
    // Clear any previous errors first
    setError('');
    
    if (validateCurrentStep() && currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      console.log('Validation failed for step:', currentStep);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step) => {
    if (step >= 1 && step <= totalSteps) {
      setCurrentStep(step);
    }
  };

  const generateEmployeeId = () => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `EMP${timestamp}${random}`;
  };

  // Helper function to clean data - remove empty strings and null values
  const cleanData = (data) => {
    const cleaned = {};
    for (const [key, value] of Object.entries(data)) {
      // Skip empty strings, null, undefined, and empty arrays
      if (value !== '' && value !== null && value !== undefined && 
          !(Array.isArray(value) && value.length === 0)) {
        if (typeof value === 'object' && !Array.isArray(value)) {
          const cleanedNested = cleanData(value);
          if (Object.keys(cleanedNested).length > 0) {
            cleaned[key] = cleanedNested;
          }
        } else {
          cleaned[key] = value;
        }
      }
    }
    return cleaned;
  };

  const handleSubmit = async () => {
    // Validate all required fields before submission
    if (!firstName || !lastName || !email || !phone || !dateOfBirth || !gender ||
        !department || !position || !employmentType || !startDate || !startingSalary ||
        !street || !city || !country || !emergencyName || !emergencyPhone) {
      setError('Please fill in all required fields before submitting');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      // Upload bank attachment first if it exists
      let bankAttachmentData = null;
      if (bankAttachment) {
        try {
          toast.loading('Uploading bank document...', { id: 'bank-upload' });
          const uploadResponse = await FileUploadService.uploadBankDocument(bankAttachment, 'temp-employee-id');
          
          if (uploadResponse.success) {
            bankAttachmentData = {
              fileName: uploadResponse.data.fileName,
              fileUrl: uploadResponse.data.fileUrl,
              fileSize: bankAttachment.size,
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

      // Create employee data structure
      const rawEmployeeData = {
        // Personal Information
        ...(initials && initials !== '' && { initials }),
        firstName,
        ...(middleName && middleName !== '' && { middleName }),
        lastName,
        ...(preferredName && preferredName !== '' && { preferredName }),
        email,
        phone,
        dateOfBirth,
        gender,
        ...(maritalStatus && maritalStatus !== '' && { maritalStatus }),
        ...(nationality && nationality !== '' && { nationality }),
        ...(religion && religion !== '' && { religion }),
        ...(race && race !== '' && { race }),
        ...(nic && nic !== '' && { nic }),
        
        // Employment Information - Always use HR's selected company
        company: selectedCompany?._id,
        employeeId,
        department,
        position,
        ...(jobCategory && jobCategory !== '' && { jobCategory }),
        employmentType,
        hireDate: startDate,
        ...(reportingManager && reportingManager !== '' && { reportingManager }),
        ...(reportsTo && reportsTo !== '' && { reportsTo }),
        ...(managerLevel && managerLevel !== '' && { managerLevel }),
        ...(shift && shift !== '' && { shift }),
        
        // Salary Information
        startingSalary: {
          baseSalary: parseFloat(startingSalary) || 0,
          currency
        },
        currentSalary: {
          baseSalary: parseFloat(currentSalary) || parseFloat(startingSalary) || 0,
          currency
        },
        
        // Address Information
        address: {
          street,
          city,
          ...(state && state !== '' && { state }),
          ...(postalCode && postalCode !== '' && { zipCode: postalCode }),
          country
        },
        
        // Emergency Contact
        emergencyContact: {
          name: emergencyName,
          ...(emergencyRelationship && emergencyRelationship !== '' && { relationship: emergencyRelationship }),
          phone: emergencyPhone,
          ...(emergencyEmail && emergencyEmail !== '' && { email: emergencyEmail })
        },
        
        // Bank Information
        bankInfo: {
          ...(bankName && bankName !== '' && { bankName }),
          ...(branchName && branchName !== '' && { branchName }),
          ...(accountNumber && accountNumber !== '' && { accountNumber }),
          ...(accountHolderName && accountHolderName !== '' && { accountHolderName }),
          ...(routingNumber && routingNumber !== '' && { routingNumber }),
          ...(accountType && accountType !== '' && { accountType }),
          ...(bankAttachmentData && { attachment: bankAttachmentData })
        },
        
        // Benefits
        benefits: {
          healthInsurance,
          dentalInsurance,
          visionInsurance,
          lifeInsurance,
          retirementPlan,
          paidTimeOff,
          disabilityInsurance,
          accidentInsurance,
          criticalIllnessInsurance,
          maternityLeave,
          paternityLeave,
          sickLeave,
          vacationDays,
          personalDays,
          bereavementLeave,
          educationAssistance,
          trainingPrograms,
          gymMembership,
          mealAllowance,
          transportAllowance,
          mobileAllowance,
          laptopAllowance,
          homeOfficeAllowance,
          stockOptions,
          profitSharing,
          bonusProgram,
          flexibleWorkingHours,
          remoteWork,
          compressedWorkWeek
        },
        
        // Additional Information
        ...(skills && skills.length > 0 && { skills }),
        ...(languages && languages.length > 0 && { languages }),
        ...(certifications && certifications.length > 0 && { certifications }),
        ...(workExperience && workExperience.length > 0 && { workExperience }),
        ...(education && education.length > 0 && { education }),
        ...(notes && notes !== '' && { notes }),
        
        // Tax and Social Security Information
        ...(tin && tin !== '' && { tin }),
        ...(etf && etf !== '' && { etf }),
        ...(epf && epf !== '' && { epf }),
        
        // Additional Employee Details
        ...(probationEndDate && probationEndDate !== '' && { probationEndDate }),
        ...(contractType && contractType !== '' && { contractType }),
        ...(workLocation && workLocation !== '' && { workLocation }),
        ...(shiftPattern && shiftPattern !== '' && { shiftPattern }),
        ...(visaStatus && visaStatus !== '' && { visaStatus }),
        ...(emergencyContactSecondary && Object.values(emergencyContactSecondary).some(v => v && v !== '') && { emergencyContactSecondary }),
        
        // System Information
        status: 'active'
      };

      // Clean the data to remove empty strings and null values
      const employeeData = cleanData(rawEmployeeData);
      
      console.log('Raw employee data:', rawEmployeeData);
      console.log('Cleaned employee data:', employeeData);
      console.log('visaStatus value:', visaStatus);
      const response = await HRDataService.employees.createEmployee(employeeData);
      
      if (response.success) {
        const createdEmployeeId = response.data._id || response.data.employeeId;
        
        // Upload documents if any
        if (Object.keys(fileUploads).length > 0) {
          try {
            const uploadPromises = [];
            
            for (const [documentType, files] of Object.entries(fileUploads)) {
              if (files && files.length > 0) {
                files.forEach(file => {
                  uploadPromises.push(
                    FileUploadService.uploadEmployeeDocument(file, createdEmployeeId, documentType)
                  );
                });
              }
            }
            
            if (uploadPromises.length > 0) {
              await Promise.all(uploadPromises);
              console.log('All documents uploaded successfully');
            }
          } catch (uploadError) {
            console.error('Error uploading documents:', uploadError);
            // Don't fail the entire operation if document upload fails
            toast.error('Employee created but some documents failed to upload');
          }
        }
        
        setSuccess('Employee added successfully!');
        toast.success('Employee added successfully!');
        
        setTimeout(() => {
          navigate('/hr/employees');
        }, 2000);
      } else {
        setError(response.message || 'Failed to add employee');
        toast.error(response.message || 'Failed to add employee');
      }
    } catch (error) {
      console.error('Error adding employee:', error);
      const errorMessage = error.message || 'Failed to add employee. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // File dropzone component
  const FileDropzone = ({ documentType, title, accept, multiple = false }) => {
    const isThisDropzoneUploading = isUploading[documentType] || false;
    
    // Calculate average progress for this document type
    const getAverageProgress = () => {
      const progressKeys = Object.keys(uploadProgress).filter(key => key.startsWith(documentType));
      if (progressKeys.length === 0) return 0;
      
      const totalProgress = progressKeys.reduce((sum, key) => sum + (uploadProgress[key] || 0), 0);
      return Math.round(totalProgress / progressKeys.length);
    };
    
    const averageProgress = getAverageProgress();
    
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      onDrop: (acceptedFiles, rejectedFiles) => onDrop(acceptedFiles, rejectedFiles, documentType),
      accept: accept,
      multiple: multiple,
      disabled: isThisDropzoneUploading
    });

    return (
      <div className="space-y-3">
        <label className="block text-sm font-medium mb-2">{title}</label>
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-4 sm:p-6 text-center transition-colors ${
            isThisDropzoneUploading
              ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 cursor-not-allowed opacity-75'
              : isDragActive
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 cursor-pointer'
                : isDark
                  ? 'border-gray-600 hover:border-gray-500 bg-gray-700 cursor-pointer'
                  : 'border-gray-300 hover:border-gray-400 bg-gray-50 cursor-pointer'
          }`}
        >
          <input {...getInputProps()} />
          {isThisDropzoneUploading ? (
            <LoadingSpinner size="md" className="mx-auto mb-2" />
          ) : (
            <Upload className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2 text-gray-400" />
          )}
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 px-2">
            {isThisDropzoneUploading
              ? `Uploading... ${averageProgress}%`
              : isDragActive
                ? 'Drop the files here...'
                : 'Drag & drop files here, or click to select files'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 break-words px-2">
            {typeof accept === 'object' 
              ? Object.keys(accept).map(mimeType => {
                  if (mimeType.includes('pdf')) return 'PDF';
                  if (mimeType.includes('image')) return 'Images';
                  if (mimeType.includes('word')) return 'Word';
                  return mimeType.split('/')[1];
                }).join(', ')
              : accept
            } - Max 10MB
          </p>
          
          {/* Progress bar inside dropzone */}
          {isThisDropzoneUploading && (
            <div className="mt-3 px-2">
              <div className={`w-full h-1.5 rounded-full ${
                isDark ? 'bg-gray-600' : 'bg-gray-200'
              }`}>
                <motion.div
                  className="h-1.5 bg-gradient-to-r from-blue-500 to-green-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${averageProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}
        </div>
        
        {/* Display uploaded files */}
        {fileUploads[documentType] && fileUploads[documentType].length > 0 && (
          <div className="space-y-2">
            {fileUploads[documentType].map((file, index) => {
              const fileKey = `${documentType}_${index}`;
              const progress = uploadProgress[fileKey] || 0;
              const isUploadingFile = isThisDropzoneUploading && progress < 100;
              
              return (
                <div 
                  key={index}
                  className={`p-3 rounded-lg border ${
                    isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                      <File className="h-4 w-4 text-blue-500 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    {!isUploadingFile && (
                      <button
                        type="button"
                        onClick={() => removeFile(documentType, index)}
                        className="p-1 text-red-500 hover:text-red-700 transition-colors flex-shrink-0 ml-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  {/* Progress Bar */}
                  {isUploadingFile && (
                    <div className="w-full">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-500">Uploading...</span>
                        <span className="text-xs text-gray-500">{progress}%</span>
                      </div>
                      <div className={`w-full h-2 rounded-full ${
                        isDark ? 'bg-gray-600' : 'bg-gray-200'
                      }`}>
                        <motion.div
                          className="h-2 bg-gradient-to-r from-blue-500 to-green-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Success indicator */}
                  {!isUploadingFile && progress === 100 && (
                    <div className="flex items-center space-x-1 text-green-600">
                      <CheckCircle className="h-3 w-3" />
                      <span className="text-xs">Uploaded successfully</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Header */}
        <div className={`rounded-xl shadow-lg p-4 sm:p-6 border mb-6 sm:mb-8 ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-4 sm:space-y-0">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Add New Employee
              </h1>
              <p className={`text-base sm:text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'} mt-1`}>
                Step {currentStep} of {totalSteps}: {steps[currentStep - 1]?.title}
              </p>
            </div>
            <button
              onClick={() => navigate('/hr/employees')}
              className={`w-full sm:w-auto px-4 py-2 border rounded-lg transition-colors flex items-center justify-center space-x-2 ${
                isDark 
                  ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                  : 'border-gray-300 hover:bg-gray-50 text-gray-700'
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="truncate">Back to Employees</span>
            </button>
          </div>

          {/* Progress bar */}
          <div className="relative">
            <div className={`w-full h-2 rounded-full ${
              isDark ? 'bg-gray-700' : 'bg-gray-200'
            }`}>
              <motion.div
                className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            
            {/* Step indicators */}
            <div className="flex justify-between absolute -top-2 w-full">
              {steps.map((step) => (
                <button
                  key={step.id}
                  onClick={() => goToStep(step.id)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    currentStep >= step.id
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : isDark
                        ? 'bg-gray-800 border-gray-600 text-gray-400'
                        : 'bg-white border-gray-300 text-gray-400'
                  }`}
                >
                  {currentStep > step.id ? (
                    <CheckCircle className="h-3 w-3" />
                  ) : (
                    <span className="text-xs">{step.id}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Step titles */}
          <div className="flex justify-between mt-4 text-xs overflow-x-auto">
            {steps.map((step) => (
              <span
                key={step.id}
                className={`flex-shrink-0 px-1 ${
                  currentStep >= step.id
                    ? 'text-blue-600 font-medium'
                    : isDark ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                {step.title}
              </span>
            ))}
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`rounded-xl p-4 border mb-6 ${isDark ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-200'}`}
          >
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <p className="text-red-700 dark:text-red-400">{error}</p>
            </div>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`rounded-xl p-4 border mb-6 ${isDark ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-200'}`}
          >
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <p className="text-green-700 dark:text-green-400">{success}</p>
            </div>
          </motion.div>
        )}

        {/* Form */}
        <div>
          <div className={`rounded-xl shadow-lg p-4 sm:p-6 border ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
          }`}>
            
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Personal Information</h2>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Basic personal details of the employee
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Initials
                    </label>
                    <input
                      type="text"
                      value={initials}
                      onChange={(e) => setInitials(e.target.value)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="e.g., J.D."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter first name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Middle Name
                    </label>
                    <input
                      type="text"
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter middle name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter last name"
                    />
                  </div>


                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Preferred Name
                    </label>
                    <input
                      type="text"
                      value={preferredName}
                      onChange={(e) => setPreferredName(e.target.value)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Preferred name or nickname"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter email address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      required
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      required
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Marital Status</label>
                    <select
                      value={maritalStatus}
                      onChange={(e) => setMaritalStatus(e.target.value)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="">Select status</option>
                      <option value="single">Single</option>
                      <option value="married">Married</option>
                      <option value="divorced">Divorced</option>
                      <option value="widowed">Widowed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Nationality</label>
                    <input
                      type="text"
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter nationality"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Religion</label>
                    <input
                      type="text"
                      value={religion}
                      onChange={(e) => setReligion(e.target.value)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter religion"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Race</label>
                    <input
                      type="text"
                      value={race}
                      onChange={(e) => setRace(e.target.value)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter race/ethnicity"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">NIC (National Identity Card)</label>
                    <input
                      type="text"
                      value={nic}
                      onChange={(e) => setNic(e.target.value)}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm sm:text-base ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter NIC number"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Employment Details */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Briefcase className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Employment Details</h2>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Job position, department, and salary information
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Company <span className="text-blue-600">(Auto-assigned)</span>
                    </label>
                    <div className={`w-full px-4 py-3 border rounded-lg ${
                      isDark 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-gray-50 border-gray-300 text-gray-900'
                    }`}>
                      {(() => {
                        // Use selectedCompany directly from context
                        if (selectedCompany?.name) {
                          return (
                            <>
                              {selectedCompany.name}
                              {selectedCompany.industry && (
                                <span className="text-sm text-gray-500 ml-2">- {selectedCompany.industry}</span>
                              )}
                            </>
                          );
                        }
                        
                        // Fallback: try to find from companies list
                        const foundCompany = companies.find(comp => comp._id === selectedCompany?._id);
                        if (foundCompany) {
                          return (
                            <>
                              {foundCompany.name}
                              {foundCompany.industry && (
                                <span className="text-sm text-gray-500 ml-2">- {foundCompany.industry}</span>
                              )}
                            </>
                          );
                        }
                        
                        // Final fallback
                        return 'No company selected';
                      })()}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Employee will be added to your selected company
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Employee ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      placeholder="Enter employee ID"
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Unique identifier for this employee
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Department <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      required
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="">Select department</option>
                      {staticDepartments.map(dept => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Position <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      required
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="e.g., Software Engineer, Account Manager"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Job Category
                    </label>
                    <select
                      value={jobCategory}
                      onChange={(e) => setJobCategory(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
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
                    <label className="block text-sm font-medium mb-2">
                      Employment Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={employmentType}
                      onChange={(e) => setEmploymentType(e.target.value)}
                      required
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="">Select type</option>
                      <option value="full-time">Full Time</option>
                      <option value="part-time">Part Time</option>
                      <option value="contract">Contract</option>
                      <option value="temporary">Temporary</option>
                      <option value="intern">Intern</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Reporting Manager</label>
                    <select
                      value={reportingManager}
                      onChange={(e) => setReportingManager(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="">Select manager</option>
                      {managers.map(manager => (
                        <option key={manager._id} value={manager._id}>
                          {manager.firstName} {manager.lastName} - {manager.position}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Manager Level</label>
                    <select
                      value={managerLevel}
                      onChange={(e) => setManagerLevel(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="Individual Contributor">Individual Contributor</option>
                      <option value="Team Lead">Team Lead</option>
                      <option value="Assistant Manager">Assistant Manager</option>
                      <option value="Manager">Manager</option>
                      <option value="Senior Manager">Senior Manager</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Starting Salary <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={startingSalary}
                      onChange={(e) => setStartingSalary(e.target.value)}
                      required
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter starting salary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Current Salary</label>
                    <input
                      type="number"
                      value={currentSalary}
                      onChange={(e) => setCurrentSalary(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter current salary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Currency</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="CAD">CAD</option>
                      <option value="AUD">AUD</option>
                      <option value="LKR">LKR</option>
                    </select>
                  </div>
                </div>

                {/* Additional Employment Details */}
                <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-blue-600" />
                    <span>Additional Employment Details</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Contract Type</label>
                      <select
                        value={contractType}
                        onChange={(e) => setContractType(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="permanent">Permanent</option>
                        <option value="contract">Contract</option>
                        <option value="temporary">Temporary</option>
                        <option value="intern">Intern</option>
                        <option value="consultant">Consultant</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Work Location</label>
                      <input
                        type="text"
                        value={workLocation}
                        onChange={(e) => setWorkLocation(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Office location or Remote"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Shift Pattern</label>
                      <select
                        value={shiftPattern}
                        onChange={(e) => setShiftPattern(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="day_shift">Day Shift (9 AM - 5 PM)</option>
                        <option value="evening_shift">Evening Shift (2 PM - 10 PM)</option>
                        <option value="night_shift">Night Shift (10 PM - 6 AM)</option>
                        <option value="rotating">Rotating Shifts</option>
                        <option value="flexible">Flexible Hours</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Reports To</label>
                      <input
                        type="text"
                        value={reportsTo}
                        onChange={(e) => setReportsTo(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter reporting manager name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Shift</label>
                      <select
                        value={shift}
                        onChange={(e) => setShift(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="day">Day Shift</option>
                        <option value="night">Night Shift</option>
                        <option value="morning">Morning Shift</option>
                        <option value="evening">Evening Shift</option>
                        <option value="rotating">Rotating Shift</option>
                        <option value="flexible">Flexible Hours</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Probation End Date</label>
                      <input
                        type="date"
                        value={probationEndDate}
                        onChange={(e) => setProbationEndDate(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Visa Status</label>
                      <select
                        value={visaStatus}
                        onChange={(e) => setVisaStatus(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="">Select visa status</option>
                        <option value="citizen">Citizen</option>
                        <option value="permanent_resident">Permanent Resident</option>
                        <option value="work_visa">Work Visa</option>
                        <option value="student_visa">Student Visa</option>
                        <option value="dependent_visa">Dependent Visa</option>
                        <option value="refugee">Refugee Status</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Tax and Social Security Information */}
                  <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-green-600" />
                      <span>Tax and Social Security Information</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2">TIN (Tax Identification Number)</label>
                        <input
                          type="text"
                          value={tin}
                          onChange={(e) => setTin(e.target.value)}
                          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                            isDark 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          placeholder="Enter TIN number"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">ETF (Employees' Trust Fund)</label>
                        <input
                          type="text"
                          value={etf}
                          onChange={(e) => setEtf(e.target.value)}
                          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                            isDark 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          placeholder="Enter ETF number"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">EPF (Employees' Provident Fund)</label>
                        <input
                          type="text"
                          value={epf}
                          onChange={(e) => setEpf(e.target.value)}
                          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                            isDark 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          placeholder="Enter EPF number"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Documents */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <FileText className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Document Upload</h2>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Upload required employee documents
                    </p>
                  </div>
                </div>

                {/* Global Upload Progress */}
                {hasAnyUploadInProgress() && (
                  <div className={`p-4 rounded-lg border ${
                    isDark ? 'bg-yellow-900/20 border-yellow-700' : 'bg-yellow-50 border-yellow-200'
                  }`}>
                    <div className="flex items-center space-x-3 mb-3">
                      <LoadingSpinner size="sm" />
                      <span className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                        Uploading documents...
                      </span>
                    </div>
                    <div className="text-xs text-yellow-700 dark:text-yellow-400">
                      Please wait while your files are being processed. Do not close this page.
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <FileDropzone
                    documentType="appointmentLetter"
                    title="Appointment Letter"
                    accept={{
                      'application/pdf': ['.pdf'],
                      'image/jpeg': ['.jpg', '.jpeg'],
                      'image/png': ['.png']
                    }}
                  />
                  <FileDropzone
                    documentType="offerLetter"
                    title="Offer Letter"
                    accept={{
                      'application/pdf': ['.pdf'],
                      'image/jpeg': ['.jpg', '.jpeg'],
                      'image/png': ['.png']
                    }}
                  />
                  <FileDropzone
                    documentType="policeReport"
                    title="Police Report"
                    accept={{
                      'application/pdf': ['.pdf'],
                      'image/jpeg': ['.jpg', '.jpeg'],
                      'image/png': ['.png']
                    }}
                  />
                  <FileDropzone
                    documentType="personalDetailForm"
                    title="Personal Detail Form"
                    accept={{
                      'application/pdf': ['.pdf'],
                      'image/jpeg': ['.jpg', '.jpeg'],
                      'image/png': ['.png']
                    }}
                  />
                  <FileDropzone
                    documentType="bCard"
                    title="B Card"
                    accept={{
                      'application/pdf': ['.pdf'],
                      'image/jpeg': ['.jpg', '.jpeg'],
                      'image/png': ['.png']
                    }}
                  />
                  <FileDropzone
                    documentType="idPhoto"
                    title="ID Photo"
                    accept={{
                      'image/jpeg': ['.jpg', '.jpeg'],
                      'image/png': ['.png']
                    }}
                  />
                  <FileDropzone
                    documentType="resume"
                    title="Resume/CV"
                    accept={{
                      'application/pdf': ['.pdf'],
                      'application/msword': ['.doc'],
                      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
                    }}
                  />
                  <FileDropzone
                    documentType="idProof"
                    title="ID Proof"
                    accept={{
                      'application/pdf': ['.pdf'],
                      'image/jpeg': ['.jpg', '.jpeg'],
                      'image/png': ['.png']
                    }}
                  />
                </div>
              </div>
            )}

            {/* Step 4: Address & Contact */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                    <MapPin className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Address & Emergency Contact</h2>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Home address and emergency contact information
                    </p>
                  </div>
                </div>
                
                {/* Address Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Home Address</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium mb-2">
                        Street Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        required
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter street address"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter city"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        State/Province <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        required
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter state/province"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Postal Code <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        required
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter postal code"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Country <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        required
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter country"
                      />
                    </div>
                  </div>
                </div>

                {/* Emergency Contact Section */}
                <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold">Emergency Contact</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Contact Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={emergencyName}
                        onChange={(e) => setEmergencyName(e.target.value)}
                        required
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter contact name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Relationship <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={emergencyRelationship}
                        onChange={(e) => setEmergencyRelationship(e.target.value)}
                        required
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="e.g., Spouse, Parent, Sibling"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Phone <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        required
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <input
                        type="email"
                        value={emergencyEmail}
                        onChange={(e) => setEmergencyEmail(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter email address"
                      />
                    </div>
                  </div>
                </div>

                {/* Bank Details Section */}
                <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold flex items-center">
                    <CreditCard className="h-5 w-5 mr-2 text-blue-600" />
                    Bank Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Bank Name</label>
                      <input
                        type="text"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter bank name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Branch Name</label>
                      <input
                        type="text"
                        value={branchName}
                        onChange={(e) => setBranchName(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter branch name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Account Number</label>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter account number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Account Holder Name</label>
                      <input
                        type="text"
                        value={accountHolderName}
                        onChange={(e) => setAccountHolderName(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter account holder name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Routing Number</label>
                      <input
                        type="text"
                        value={routingNumber}
                        onChange={(e) => setRoutingNumber(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Enter routing number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Account Type</label>
                      <select
                        value={accountType}
                        onChange={(e) => setAccountType(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="">Select account type</option>
                        <option value="checking">Checking</option>
                        <option value="savings">Savings</option>
                      </select>
                    </div>
                  </div>

                  {/* Bank Document Upload */}
                  <div className="mt-6">
                    <label className="block text-sm font-medium mb-2">Bank Document Attachment</label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setBankAttachment(file);
                          }
                        }}
                        className="hidden"
                        id="bank-attachment"
                      />
                      <label
                        htmlFor="bank-attachment"
                        className="cursor-pointer flex flex-col items-center"
                      >
                        <Upload className="h-8 w-8 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {bankAttachment ? bankAttachment.name : 'Click to upload bank document'}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          PDF, JPG, PNG, DOC, DOCX (Max 10MB)
                        </span>
                      </label>
                      {bankAttachment && (
                        <div className="mt-2 flex items-center justify-center space-x-2">
                          <File className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600">{bankAttachment.name}</span>
                          <button
                            type="button"
                            onClick={() => setBankAttachment(null)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Benefits */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                    <Heart className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Benefits & Additional Information</h2>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Employee benefits and additional details
                    </p>
                  </div>
                </div>
                
                {/* Benefits */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Benefits</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={healthInsurance}
                        onChange={(e) => setHealthInsurance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Health Insurance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={dentalInsurance}
                        onChange={(e) => setDentalInsurance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Dental Insurance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={visionInsurance}
                        onChange={(e) => setVisionInsurance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Vision Insurance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={lifeInsurance}
                        onChange={(e) => setLifeInsurance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Life Insurance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={retirementPlan}
                        onChange={(e) => setRetirementPlan(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Retirement Plan</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={paidTimeOff}
                        onChange={(e) => setPaidTimeOff(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Paid Time Off</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={disabilityInsurance}
                        onChange={(e) => setDisabilityInsurance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Disability Insurance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={accidentInsurance}
                        onChange={(e) => setAccidentInsurance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Accident Insurance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={criticalIllnessInsurance}
                        onChange={(e) => setCriticalIllnessInsurance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Critical Illness Insurance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={maternityLeave}
                        onChange={(e) => setMaternityLeave(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Maternity Leave</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={paternityLeave}
                        onChange={(e) => setPaternityLeave(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Paternity Leave</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={sickLeave}
                        onChange={(e) => setSickLeave(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Sick Leave</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={vacationDays}
                        onChange={(e) => setVacationDays(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Vacation Days</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={personalDays}
                        onChange={(e) => setPersonalDays(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Personal Days</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={bereavementLeave}
                        onChange={(e) => setBereavementLeave(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Bereavement Leave</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={educationAssistance}
                        onChange={(e) => setEducationAssistance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Education Assistance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={trainingPrograms}
                        onChange={(e) => setTrainingPrograms(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Training Programs</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={gymMembership}
                        onChange={(e) => setGymMembership(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Gym Membership</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={mealAllowance}
                        onChange={(e) => setMealAllowance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Meal Allowance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={transportAllowance}
                        onChange={(e) => setTransportAllowance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Transport Allowance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={mobileAllowance}
                        onChange={(e) => setMobileAllowance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Mobile Allowance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={laptopAllowance}
                        onChange={(e) => setLaptopAllowance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Laptop Allowance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={homeOfficeAllowance}
                        onChange={(e) => setHomeOfficeAllowance(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Home Office Allowance</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={stockOptions}
                        onChange={(e) => setStockOptions(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Stock Options</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={profitSharing}
                        onChange={(e) => setProfitSharing(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Profit Sharing</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={bonusProgram}
                        onChange={(e) => setBonusProgram(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Bonus Program</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={flexibleWorkingHours}
                        onChange={(e) => setFlexibleWorkingHours(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Flexible Working Hours</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={remoteWork}
                        onChange={(e) => setRemoteWork(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Remote Work</label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={compressedWorkWeek}
                        onChange={(e) => setCompressedWorkWeek(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label className="text-sm font-medium">Compressed Work Week</label>
                    </div>
                  </div>
                </div>

                {/* Additional Information */}
                <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  {/* Skills Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center space-x-2">
                        <Award className="h-5 w-5 text-blue-600" />
                        <span>Skills & Expertise</span>
                      </h3>
                      <button
                        type="button"
                        onClick={addSkill}
                        className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Skill</span>
                      </button>
                    </div>
                    <div className="space-y-3">
                      {skills.map((skill, index) => (
                        <div key={index} className={`p-4 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="md:col-span-2">
                              <input
                                type="text"
                                value={skill.name}
                                onChange={(e) => updateSkill(index, 'name', e.target.value)}
                                placeholder="Skill name (e.g., JavaScript, Project Management)"
                                className={`w-full px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                  isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                                }`}
                              />
                            </div>
                            <div className="flex items-center space-x-2">
                              <select
                                value={skill.level}
                                onChange={(e) => updateSkill(index, 'level', e.target.value)}
                                className={`flex-1 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                  isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                                }`}
                              >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                                <option value="expert">Expert</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => removeSkill(index)}
                                className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      {skills.length === 0 && (
                        <div className={`p-4 border-2 border-dashed rounded-lg text-center ${isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'}`}>
                          <Award className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No skills added yet. Click "Add Skill" to get started.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Languages Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center space-x-2">
                        <Globe className="h-5 w-5 text-green-600" />
                        <span>Languages</span>
                      </h3>
                      <button
                        type="button"
                        onClick={addLanguage}
                        className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Language</span>
                      </button>
                    </div>
                    <div className="space-y-3">
                      {languages.map((language, index) => (
                        <div key={index} className={`p-4 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="md:col-span-2">
                              <input
                                type="text"
                                value={language.name}
                                onChange={(e) => updateLanguage(index, 'name', e.target.value)}
                                placeholder="Language (e.g., English, Spanish, Mandarin)"
                                className={`w-full px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                  isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                                }`}
                              />
                            </div>
                            <div className="flex items-center space-x-2">
                              <select
                                value={language.proficiency}
                                onChange={(e) => updateLanguage(index, 'proficiency', e.target.value)}
                                className={`flex-1 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                  isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                                }`}
                              >
                                <option value="basic">Basic</option>
                                <option value="conversational">Conversational</option>
                                <option value="fluent">Fluent</option>
                                <option value="native">Native</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => removeLanguage(index)}
                                className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      {languages.length === 0 && (
                        <div className={`p-4 border-2 border-dashed rounded-lg text-center ${isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'}`}>
                          <Globe className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No languages added yet. Click "Add Language" to get started.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Certifications Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center space-x-2">
                        <FileText className="h-5 w-5 text-purple-600" />
                        <span>Certifications</span>
                      </h3>
                      <button
                        type="button"
                        onClick={addCertification}
                        className="px-3 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Certification</span>
                      </button>
                    </div>
                    <div className="space-y-3">
                      {certifications.map((cert, index) => (
                        <div key={index} className={`p-4 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={cert.name}
                              onChange={(e) => updateCertification(index, 'name', e.target.value)}
                              placeholder="Certification Name"
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <input
                              type="text"
                              value={cert.issuer}
                              onChange={(e) => updateCertification(index, 'issuer', e.target.value)}
                              placeholder="Issuing Organization"
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <input
                              type="date"
                              value={cert.issueDate}
                              onChange={(e) => updateCertification(index, 'issueDate', e.target.value)}
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <div className="flex items-center space-x-2">
                              <input
                                type="date"
                                value={cert.expiryDate}
                                onChange={(e) => updateCertification(index, 'expiryDate', e.target.value)}
                                placeholder="Expiry Date (optional)"
                                className={`flex-1 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                  isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => removeCertification(index)}
                                className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <input
                            type="text"
                            value={cert.credentialId}
                            onChange={(e) => updateCertification(index, 'credentialId', e.target.value)}
                            placeholder="Credential ID (optional)"
                            className={`w-full mt-3 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                              isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                            }`}
                          />
                        </div>
                      ))}
                      {certifications.length === 0 && (
                        <div className={`p-4 border-2 border-dashed rounded-lg text-center ${isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'}`}>
                          <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No certifications added yet. Click "Add Certification" to get started.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Work Experience Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center space-x-2">
                        <Briefcase className="h-5 w-5 text-orange-600" />
                        <span>Work Experience</span>
                      </h3>
                      <button
                        type="button"
                        onClick={addWorkExperience}
                        className="px-3 py-1 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Experience</span>
                      </button>
                    </div>
                    <div className="space-y-3">
                      {workExperience.map((exp, index) => (
                        <div key={index} className={`p-4 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => updateWorkExperience(index, 'company', e.target.value)}
                              placeholder="Company Name"
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <input
                              type="text"
                              value={exp.position}
                              onChange={(e) => updateWorkExperience(index, 'position', e.target.value)}
                              placeholder="Job Position"
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <input
                              type="date"
                              value={exp.startDate}
                              onChange={(e) => updateWorkExperience(index, 'startDate', e.target.value)}
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <div className="flex items-center space-x-2">
                              {!exp.current && (
                                <input
                                  type="date"
                                  value={exp.endDate}
                                  onChange={(e) => updateWorkExperience(index, 'endDate', e.target.value)}
                                  className={`flex-1 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                    isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                                  }`}
                                />
                              )}
                              <label className="flex items-center space-x-2 text-sm">
                                <input
                                  type="checkbox"
                                  checked={exp.current}
                                  onChange={(e) => updateWorkExperience(index, 'current', e.target.checked)}
                                  className="rounded"
                                />
                                <span>Current</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => removeWorkExperience(index)}
                                className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <input
                            type="text"
                            value={exp.location}
                            onChange={(e) => updateWorkExperience(index, 'location', e.target.value)}
                            placeholder="Location (City, Country)"
                            className={`w-full mt-3 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                              isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                            }`}
                          />
                          <textarea
                            value={exp.description}
                            onChange={(e) => updateWorkExperience(index, 'description', e.target.value)}
                            placeholder="Job description, responsibilities, achievements..."
                            rows="3"
                            className={`w-full mt-3 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                              isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                            }`}
                          />
                        </div>
                      ))}
                      {workExperience.length === 0 && (
                        <div className={`p-4 border-2 border-dashed rounded-lg text-center ${isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'}`}>
                          <Briefcase className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No work experience added yet. Click "Add Experience" to get started.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Education Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center space-x-2">
                        <User className="h-5 w-5 text-indigo-600" />
                        <span>Education</span>
                      </h3>
                      <button
                        type="button"
                        onClick={addEducation}
                        className="px-3 py-1 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Education</span>
                      </button>
                    </div>
                    <div className="space-y-3">
                      {education.map((edu, index) => (
                        <div key={index} className={`p-4 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={edu.institution}
                              onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                              placeholder="Institution/University"
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                              placeholder="Degree (e.g., Bachelor's, Master's)"
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <input
                              type="text"
                              value={edu.fieldOfStudy}
                              onChange={(e) => updateEducation(index, 'fieldOfStudy', e.target.value)}
                              placeholder="Field of Study"
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <input
                              type="text"
                              value={edu.grade}
                              onChange={(e) => updateEducation(index, 'grade', e.target.value)}
                              placeholder="Grade/GPA (optional)"
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <input
                              type="date"
                              value={edu.startDate}
                              onChange={(e) => updateEducation(index, 'startDate', e.target.value)}
                              className={`px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                              }`}
                            />
                            <div className="flex items-center space-x-2">
                              {!edu.current && (
                                <input
                                  type="date"
                                  value={edu.endDate}
                                  onChange={(e) => updateEducation(index, 'endDate', e.target.value)}
                                  className={`flex-1 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                                    isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                                  }`}
                                />
                              )}
                              <label className="flex items-center space-x-2 text-sm">
                                <input
                                  type="checkbox"
                                  checked={edu.current}
                                  onChange={(e) => updateEducation(index, 'current', e.target.checked)}
                                  className="rounded"
                                />
                                <span>Current</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => removeEducation(index)}
                                className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <textarea
                            value={edu.description}
                            onChange={(e) => updateEducation(index, 'description', e.target.value)}
                            placeholder="Additional details, achievements, relevant coursework..."
                            rows="2"
                            className={`w-full mt-3 px-3 py-2 border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                              isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300'
                            }`}
                          />
                        </div>
                      ))}
                      {education.length === 0 && (
                        <div className={`p-4 border-2 border-dashed rounded-lg text-center ${isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'}`}>
                          <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No education added yet. Click "Add Education" to get started.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Notes Section */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center space-x-2">
                      <File className="h-5 w-5 text-gray-600" />
                      <span>Additional Notes</span>
                    </h3>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows="4"
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      placeholder="Enter any additional notes or comments about the employee..."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: Review */}
            {currentStep === 6 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Review & Submit</h2>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Review all information before submitting
                    </p>
                  </div>
                </div>
                
                {/* Review Summary */}
                <div className="space-y-6">
                  <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                    <h3 className="font-semibold mb-2">Personal Information</h3>
                    <div className="space-y-1 text-sm">
                      {initials && <p><span className="font-medium">Initials:</span> {initials}</p>}
                      <p><span className="font-medium">Name:</span> {firstName} {middleName && `${middleName} `}{lastName}</p>
                      {preferredName && <p><span className="font-medium">Preferred Name:</span> {preferredName}</p>}
                      <p><span className="font-medium">Email:</span> {email}</p>
                      <p><span className="font-medium">Phone:</span> {phone}</p>
                      <p><span className="font-medium">Gender:</span> {gender}</p>
                      {nationality && <p><span className="font-medium">Nationality:</span> {nationality}</p>}
                      {religion && <p><span className="font-medium">Religion:</span> {religion}</p>}
                      {race && <p><span className="font-medium">Race:</span> {race}</p>}
                      {nic && <p><span className="font-medium">NIC:</span> {nic}</p>}
                    </div>
                  </div>
                  <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                    <h3 className="font-semibold mb-2">Employment</h3>
                    <p>{position} • {department} • {employmentType}</p>
                    <p>Starting: {startingSalary} {currency}</p>
                  </div>
                  <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                    <h3 className="font-semibold mb-2">Documents Uploaded</h3>
                    <p>{Object.keys(fileUploads).length} document types uploaded</p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200 dark:border-gray-700 space-y-3 sm:space-y-0">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`w-full sm:w-auto px-4 sm:px-6 py-3 border rounded-lg transition-colors flex items-center justify-center space-x-2 ${
                  currentStep === 1
                    ? 'opacity-50 cursor-not-allowed'
                    : isDark
                      ? 'border-gray-600 hover:bg-gray-700 text-gray-300'
                      : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span>Adding Employee...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Add Employee</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddEmployeeEnhanced;
