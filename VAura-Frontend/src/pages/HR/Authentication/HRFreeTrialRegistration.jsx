import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Phone, 
  Building, 
  Plus, 
  Trash2, 
  CheckCircle, 
  AlertCircle,
  ArrowRight,
  Shield,
  Users,
  MapPin,
  Calendar,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import config from '../../../config/config';
import LoadingSpinner from '../../../components/LoadingSpinner';
import LogoUpload from '../../../components/LogoUpload';

const HRFreeTrialRegistration = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    companies: [
      {
        name: '',
        industry: '',
        location: '',
        description: '',
        foundedYear: '',
        employees: '',
        logoUrl: ''
      }
    ]
  });

  // Store selected logo files for each company
  const [logoFiles, setLogoFiles] = useState({});
  

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCompanyChange = (index, field, value) => {
    const updatedCompanies = [...formData.companies];
    updatedCompanies[index] = {
      ...updatedCompanies[index],
      [field]: value
    };
    
    setFormData(prev => ({
      ...prev,
      companies: updatedCompanies
    }));
    
    // Clear company-specific errors
    if (errors[`companies.${index}.${field}`]) {
      setErrors(prev => ({
        ...prev,
        [`companies.${index}.${field}`]: ''
      }));
    }
  };

  const handleLogoFileSelect = (index, file) => {
    setLogoFiles(prev => ({
      ...prev,
      [index]: file
    }));
  };

  const handleLogoFileRemove = (index) => {
    setLogoFiles(prev => {
      const newFiles = { ...prev };
      delete newFiles[index];
      return newFiles;
    });
  };

  const addCompany = () => {
    const newIndex = formData.companies.length;
    setFormData(prev => ({
      ...prev,
      companies: [
        ...prev.companies,
        {
          name: '',
          industry: '',
          location: '',
          description: '',
          foundedYear: '',
          employees: '',
          logoUrl: ''
        }
      ]
    }));
  };

  const removeCompany = (index) => {
    if (formData.companies.length > 1) {
      setFormData(prev => ({
        ...prev,
        companies: prev.companies.filter((_, i) => i !== index)
      }));
      
      // Also remove any associated logo file
      setLogoFiles(prev => {
        const newFiles = { ...prev };
        delete newFiles[index];
        return newFiles;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Personal information validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[\+]?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    // Company validation
    formData.companies.forEach((company, index) => {
      if (!company.name.trim()) {
        newErrors[`companies.${index}.name`] = 'Company name is required';
      }
      
      if (!company.industry.trim()) {
        newErrors[`companies.${index}.industry`] = 'Industry is required';
      }
      
      if (!company.location.trim()) {
        newErrors[`companies.${index}.location`] = 'Location is required';
      }
      
      if (!company.employees) {
        newErrors[`companies.${index}.employees`] = 'Number of employees is required';
      } else if (isNaN(company.employees) || parseInt(company.employees) < 1) {
        newErrors[`companies.${index}.employees`] = 'Number of employees must be at least 1';
      }
      
      if (company.foundedYear && (isNaN(company.foundedYear) || 
          parseInt(company.foundedYear) < 1800 || 
          parseInt(company.foundedYear) > new Date().getFullYear())) {
        newErrors[`companies.${index}.foundedYear`] = 'Founded year must be between 1800 and current year';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      // First, upload all logo files
      const uploadedLogos = {};
      
      for (const [index, file] of Object.entries(logoFiles)) {
        if (file) {
          try {
            const formData = new FormData();
            formData.append('logo', file);

            const uploadResponse = await fetch(`${config.API_BASE_URL}/upload/company-logo`, {
              method: 'POST',
              body: formData,
            });

            const uploadData = await uploadResponse.json();

            if (uploadData.success) {
              uploadedLogos[index] = uploadData.data.fileUrl;
            } else {
              throw new Error(`Failed to upload logo for company ${parseInt(index) + 1}: ${uploadData.message}`);
            }
          } catch (uploadError) {
            console.error('Logo upload error:', uploadError);
            throw new Error(`Failed to upload logo for company ${parseInt(index) + 1}. Please try again.`);
          }
        }
      }

      // Prepare the data for submission with uploaded logo URLs
      const submitData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        companies: formData.companies.map((company, index) => ({
          name: company.name,
          industry: company.industry,
          location: company.location,
          description: company.description || '',
          foundedYear: company.foundedYear ? parseInt(company.foundedYear) : null,
          employees: parseInt(company.employees),
          logoUrl: uploadedLogos[index] || company.logoUrl || ''
        }))
      };

      console.log('Submitting data:', submitData);
      
      const response = await fetch(`${config.API_BASE_URL}/admin/hr-management/free-trial-registration`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });
      
      const data = await response.json();
      console.log('Response:', { status: response.status, data });
      
      if (response.ok) {
        setIsSuccess(true);
        setTimeout(() => {
          navigate('/hr/login');
        }, 3000);
      } else {
        // If registration fails, clean up uploaded logos
        for (const logoUrl of Object.values(uploadedLogos)) {
          try {
            await fetch(`${config.API_BASE_URL}/upload/company-logo`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ fileUrl: logoUrl }),
            });
          } catch (cleanupError) {
            console.error('Failed to cleanup uploaded logo:', cleanupError);
          }
        }
        
        setErrors({ submit: data.message || 'Registration failed. Please try again.' });
      }
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ submit: error.message || 'Network error. Please check your connection and try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };



  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <motion.div 
          className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-8 max-w-md w-full mx-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-lg">
              <CheckCircle className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Registration Submitted!</h2>
            <p className="text-slate-600 mb-6">
              Your free trial registration has been submitted successfully! We've sent a confirmation email to your inbox with all the details.
            </p>
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
              <p className="text-sm text-blue-700">
                <strong>📧 Check your email:</strong> You should receive a confirmation email shortly with your registration details and next steps.
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-xl border border-green-200 mt-4">
              <p className="text-sm text-green-700">
                <strong>⏳ What's next:</strong> Our team will review your application within 24-48 hours and you'll receive another email once it's approved.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Elements - Only for left side */}
      <div className="absolute inset-0 lg:right-1/2 opacity-30">
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-br from-indigo-400/20 to-cyan-400/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-br from-purple-400/10 to-pink-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left Side - Registration Form */}
        <div className="lg:w-1/2 flex items-center justify-center p-8 relative bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
          <motion.div 
            className="w-full max-w-4xl relative z-10"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <motion.div 
                className="mx-auto h-20 w-20 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center mb-6 shadow-lg"
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Shield className="h-10 w-10 text-white" />
              </motion.div>
              <motion.h1 
                className="text-4xl font-bold text-slate-900 mb-3 tracking-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                Start Your Free Trial
              </motion.h1>
              <motion.p 
                className="text-lg text-slate-600"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Register for your HR management platform free trial
              </motion.p>
            </div>

            {/* Main Card */}
            <motion.div 
              className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
              whileHover={{ y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <form onSubmit={handleSubmit} className="p-8">
                <motion.div 
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-8"
                >
                  {/* Personal Information Section */}
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-6 flex items-center">
                      <User className="h-5 w-5 mr-2 text-blue-600" />
                      Personal Information
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* First Name */}
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-semibold text-slate-700 mb-2">
                          First Name *
                        </label>
                        <input
                          id="firstName"
                          name="firstName"
                          type="text"
                          required
                          value={formData.firstName}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                            errors.firstName ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                          }`}
                          placeholder="Enter your first name"
                        />
                        {errors.firstName && (
                          <p className="mt-2 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.firstName}
                          </p>
                        )}
                      </div>

                      {/* Last Name */}
                      <div>
                        <label htmlFor="lastName" className="block text-sm font-semibold text-slate-700 mb-2">
                          Last Name *
                        </label>
                        <input
                          id="lastName"
                          name="lastName"
                          type="text"
                          required
                          value={formData.lastName}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                            errors.lastName ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                          }`}
                          placeholder="Enter your last name"
                        />
                        {errors.lastName && (
                          <p className="mt-2 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.lastName}
                          </p>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                          Email Address *
                        </label>
                        <div className="relative">
                          <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 pl-12 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                              errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                            }`}
                            placeholder="Enter your email address"
                          />
                          <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                        </div>
                        {errors.email && (
                          <p className="mt-2 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.email}
                          </p>
                        )}
                      </div>

                      {/* Phone */}
                      <div>
                        <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-2">
                          Phone Number *
                        </label>
                        <div className="relative">
                          <input
                            id="phone"
                            name="phone"
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 pl-12 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                              errors.phone ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                            }`}
                            placeholder="Enter your phone number"
                          />
                          <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                        </div>
                        {errors.phone && (
                          <p className="mt-2 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>



                  {/* Company Information Section */}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-semibold text-slate-900 flex items-center">
                        <Building className="h-5 w-5 mr-2 text-blue-600" />
                        Company Information
                      </h3>
                      <button
                        type="button"
                        onClick={addCompany}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Company
                      </button>
                    </div>
                    
                    <AnimatePresence>
                      {formData.companies.map((company, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          className="p-6 border-2 border-gray-200 rounded-xl mb-6 bg-gray-50/50"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-lg font-semibold text-slate-900">
                              Company {index + 1}
                            </h4>
                            {formData.companies.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeCompany(index)}
                                className="flex items-center px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Remove
                              </button>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Company Name */}
                            <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Company Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={company.name}
                                onChange={(e) => handleCompanyChange(index, 'name', e.target.value)}
                                className={`w-full px-4 py-3 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                                  errors[`companies.${index}.name`] ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                                }`}
                                placeholder="Enter company name"
                              />
                              {errors[`companies.${index}.name`] && (
                                <p className="mt-2 text-sm text-red-600 flex items-center">
                                  <AlertCircle className="h-4 w-4 mr-1" />
                                  {errors[`companies.${index}.name`]}
                                </p>
                              )}
                            </div>

                            {/* Industry */}
                            <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Industry *
                              </label>
                              <input
                                type="text"
                                required
                                value={company.industry}
                                onChange={(e) => handleCompanyChange(index, 'industry', e.target.value)}
                                className={`w-full px-4 py-3 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                                  errors[`companies.${index}.industry`] ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                                }`}
                                placeholder="e.g., Technology, Healthcare, Finance"
                              />
                              {errors[`companies.${index}.industry`] && (
                                <p className="mt-2 text-sm text-red-600 flex items-center">
                                  <AlertCircle className="h-4 w-4 mr-1" />
                                  {errors[`companies.${index}.industry`]}
                                </p>
                              )}
                            </div>

                            {/* Location */}
                            <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Location *
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  required
                                  value={company.location}
                                  onChange={(e) => handleCompanyChange(index, 'location', e.target.value)}
                                  className={`w-full px-4 py-3 pl-12 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                                    errors[`companies.${index}.location`] ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                                  }`}
                                  placeholder="City, State/Province, Country"
                                />
                                <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                              </div>
                              {errors[`companies.${index}.location`] && (
                                <p className="mt-2 text-sm text-red-600 flex items-center">
                                  <AlertCircle className="h-4 w-4 mr-1" />
                                  {errors[`companies.${index}.location`]}
                                </p>
                              )}
                            </div>

                            {/* Number of Employees */}
                            <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Number of Employees *
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  required
                                  min="1"
                                  value={company.employees}
                                  onChange={(e) => handleCompanyChange(index, 'employees', e.target.value)}
                                  className={`w-full px-4 py-3 pl-12 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                                    errors[`companies.${index}.employees`] ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                                  }`}
                                  placeholder="Enter number of employees"
                                />
                                <Users className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                              </div>
                              {errors[`companies.${index}.employees`] && (
                                <p className="mt-2 text-sm text-red-600 flex items-center">
                                  <AlertCircle className="h-4 w-4 mr-1" />
                                  {errors[`companies.${index}.employees`]}
                                </p>
                              )}
                            </div>

                            {/* Founded Year */}
                            <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Founded Year
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  min="1800"
                                  max={new Date().getFullYear()}
                                  value={company.foundedYear}
                                  onChange={(e) => handleCompanyChange(index, 'foundedYear', e.target.value)}
                                  className={`w-full px-4 py-3 pl-12 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                                    errors[`companies.${index}.foundedYear`] ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                                  }`}
                                  placeholder="e.g., 2020"
                                />
                                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                              </div>
                              {errors[`companies.${index}.foundedYear`] && (
                                <p className="mt-2 text-sm text-red-600 flex items-center">
                                  <AlertCircle className="h-4 w-4 mr-1" />
                                  {errors[`companies.${index}.foundedYear`]}
                                </p>
                              )}
                            </div>

                            {/* Description */}
                            <div className="md:col-span-2">
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Company Description
                              </label>
                              <textarea
                                value={company.description}
                                onChange={(e) => handleCompanyChange(index, 'description', e.target.value)}
                                rows="3"
                                className="w-full px-4 py-3 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 border-gray-200 hover:border-gray-300"
                                placeholder="Brief description of your company (optional)"
                              />
                            </div>

                            {/* Company Logo */}
                            <div className="md:col-span-2">
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Company Logo
                              </label>
                              <LogoUpload
                                onFileSelect={(file) => handleLogoFileSelect(index, file)}
                                onFileRemove={() => handleLogoFileRemove(index)}
                                currentLogoUrl={company.logoUrl}
                                className="mt-2"
                              />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Submit Error */}
                  {errors.submit && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                      <p className="text-sm text-red-700 flex items-center">
                        <AlertCircle className="h-4 w-4 mr-2" />
                        {errors.submit}
                      </p>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center space-x-2">
                        <LoadingSpinner size="sm" />
                        <span>
                          {Object.keys(logoFiles).length > 0 
                            ? 'Uploading Logos & Submitting Registration...' 
                            : 'Submitting Registration...'
                          }
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center space-x-2">
                        <Shield className="h-5 w-5" />
                        <span>Submit Registration</span>
                        <ArrowRight className="h-5 w-5" />
                      </div>
                    )}
                  </button>

                  {/* Terms and Privacy */}
                  <div className="text-center">
                    <p className="text-sm text-slate-600">
                      By submitting this form, you agree to our{' '}
                      <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">Terms of Service</a>
                      {' '}and{' '}
                      <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">Privacy Policy</a>
                    </p>
                  </div>
                </motion.div>
              </form>
            </motion.div>
          </motion.div>
        </div>

        {/* Right Side - Welcome Section */}
        <div className="hidden lg:flex  top-0 right-0 w-1/2 h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `
                radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 2px, transparent 2px),
                radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 2px, transparent 2px)
              `,
              backgroundSize: '100px 100px'
            }} />
          </div>
          
          {/* Floating Elements */}
          <div className="absolute top-20 right-20 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="absolute bottom-32 left-20 w-40 h-40 bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 rounded-full blur-2xl animate-pulse delay-1000"></div>

          <motion.div 
            className="fixed top-0 right-0 h-screen w-1/2 flex flex-col justify-start pt-10 p-12 "
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div 
              className="mb-10"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <motion.h2 
                className="text-5xl font-bold mb-6 text-white leading-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                Start Your Free Trial
                <motion.span 
                  className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                >
                  Today
                </motion.span>
              </motion.h2>
              <motion.p 
                className="text-xl text-slate-300 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.6 }}
              >
                Join thousands of companies using our comprehensive HR management platform. Get started with a free trial and experience the difference.
              </motion.p>
            </motion.div>

            <motion.div 
              className="space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.6 }}
            >
              <motion.div 
                className="flex items-start space-x-6"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.0, duration: 0.6 }}
                whileHover={{ x: 10 }}
              >
                <motion.div 
                  className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Shield className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Free Trial</h3>
                  <p className="text-slate-300 leading-relaxed">Start with a 30-day free trial. No credit card required. Full access to all features.</p>
                </div>
              </motion.div>

              <motion.div 
                className="flex items-start space-x-6"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2, duration: 0.6 }}
                whileHover={{ x: 10 }}
              >
                <motion.div 
                  className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Building className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Multi-Company Support</h3>
                  <p className="text-slate-300 leading-relaxed">Manage multiple companies from a single platform. Perfect for HR consultants and multi-entity organizations.</p>
                </div>
              </motion.div>

              <motion.div 
                className="flex items-start space-x-6"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.4, duration: 0.6 }}
                whileHover={{ x: 10 }}
              >
                <motion.div 
                  className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Users className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Quick Setup</h3>
                  <p className="text-slate-300 leading-relaxed">Get up and running in minutes. Our team will help you set up your account and import your data.</p>
                </div>
              </motion.div>
            </motion.div>

            <motion.div 
              className="mt-8 p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6, duration: 0.6 }}
              whileHover={{ scale: 1.02 }}
            >
              <p className="text-sm text-slate-300 italic">
                "Join over 10,000+ companies that trust our platform for their HR management needs."
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HRFreeTrialRegistration; 