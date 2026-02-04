import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, CheckCircle, Shield, Building, Mail, CreditCard, Briefcase, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import config from '../../../config/config';
import LoadingSpinner from '../../../components/LoadingSpinner';

const HRRegistration = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [registrationData, setRegistrationData] = useState(null);
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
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

  const floatingVariants = {
    animate: {
      y: [0, -20, 0],
      x: [0, 10, -10, 0],
      rotate: [0, 2, -2, 0],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const pulseVariants = {
    animate: {
      scale: [1, 1.2, 1],
      opacity: [0.3, 0.7, 0.3],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const slideVariants = {
    animate: {
      x: ["-100%", "100%"],
      transition: {
        duration: 8,
        repeat: Infinity,
        ease: "linear"
      }
    }
  };

  const morphVariants = {
    animate: {
      borderRadius: ["50%", "25%", "50%", "75%", "50%"],
      scale: [1, 1.1, 0.9, 1.05, 1],
      transition: {
        duration: 5,
        repeat: Infinity,
        ease: "easeInOut"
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

  useEffect(() => {
    checkRegistrationStatus();
  }, [token]);

  const checkRegistrationStatus = async () => {
    try {
      const response = await fetch(`${config.API_BASE_URL}/hr/management/registration-status/${token}`);
      const data = await response.json();
      
      if (response.ok) {
        setRegistrationData(data.data.registration);
      } else {
        setMessage(data.message || 'Invalid or expired registration link');
      }
    } catch (error) {
      console.error('Error checking registration status:', error);
      setMessage('Network error. Please try again.');
    } finally {
      setLoading(false);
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

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch(`${config.API_BASE_URL}/hr/management/complete-registration/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password: formData.password }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setIsSuccess(true);
        setMessage('Registration completed successfully! You can now log in to your HR portal.');
        setTimeout(() => {
          navigate('/hr/login');
        }, 3000);
      } else {
        setMessage(data.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setMessage('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[@$!%*?&]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(formData.password);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-gray-100">
          <LoadingSpinner size="xl" />
          <p className="mt-4 text-slate-600 font-medium">Loading registration details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-br from-indigo-400/20 to-cyan-400/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-br from-purple-400/10 to-pink-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left Side - Registration Form */}
        <div className="flex-1 flex items-center justify-center p-8 relative">
          {/* Animated Background Elements for Left Side */}
          <motion.div 
            className="absolute inset-0 overflow-hidden"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Floating Orbs */}
            <motion.div 
              className="absolute top-10 left-10 w-20 h-20 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-xl"
              variants={pulseVariants}
              animate="animate"
            />
            <motion.div 
              className="absolute top-32 right-16 w-16 h-16 bg-gradient-to-br from-indigo-400/10 to-blue-400/10 rounded-full blur-lg"
              variants={floatingVariants}
              animate="animate"
              transition={{ delay: 0.5 }}
            />
            <motion.div 
              className="absolute bottom-24 left-16 w-24 h-24 bg-gradient-to-br from-purple-400/10 to-pink-400/10 rounded-full blur-xl"
              variants={pulseVariants}
              animate="animate"
              transition={{ delay: 1 }}
            />
            <motion.div 
              className="absolute bottom-40 right-20 w-12 h-12 bg-gradient-to-br from-cyan-400/10 to-blue-400/10 rounded-full blur-lg"
              variants={floatingVariants}
              animate="animate"
              transition={{ delay: 1.5 }}
            />
            
            {/* Advanced Floating Elements */}
            <motion.div 
              className="absolute top-16 left-1/4 w-14 h-14 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 rounded-2xl"
              animate={{
                y: [0, -30, 0],
                rotate: [0, 180, 360],
                transition: {
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut"
                }
              }}
            />
            <motion.div 
              className="absolute bottom-32 right-1/4 w-10 h-10 bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-xl"
              animate={{
                y: [0, 25, 0],
                x: [0, -15, 0],
                scale: [1, 1.2, 1],
                transition: {
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1
                }
              }}
            />
            <motion.div 
              className="absolute top-1/3 right-16 w-8 h-8 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 rounded-lg"
              variants={morphVariants}
              animate="animate"
            />
            <motion.div 
              className="absolute bottom-1/3 left-20 w-12 h-12 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-full"
              animate={{
                x: [0, 20, -20, 0],
                y: [0, -10, 10, 0],
                rotate: [0, 90, 180, 270, 360],
                transition: {
                  duration: 10,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 2
                }
              }}
            />
            
            {/* Floating Particles */}
            <motion.div 
              className="absolute top-20 left-1/4 w-2 h-2 bg-blue-400/20 rounded-full"
              animate={{
                scale: [1, 2, 1],
                opacity: [0.3, 1, 0.3],
                transition: {
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }
              }}
            />
            <motion.div 
              className="absolute top-40 right-1/4 w-1 h-1 bg-purple-400/20 rounded-full"
              animate={{
                scale: [1, 3, 1],
                opacity: [0.3, 1, 0.3],
                transition: {
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1
                }
              }}
            />
            <motion.div 
              className="absolute bottom-32 left-1/3 w-3 h-3 bg-indigo-400/20 rounded-full"
              animate={{
                scale: [1, 2.5, 1],
                opacity: [0.3, 1, 0.3],
                transition: {
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1.5
                }
              }}
            />
            
            {/* Subtle Moving Shapes */}
            <motion.div 
              className="absolute top-16 right-12 w-8 h-8 border border-blue-400/10 rounded-lg"
              animate={{
                rotate: [0, 360],
                transition: {
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }
              }}
            />
          </motion.div>
          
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
                Complete Registration
              </motion.h1>
              <motion.p 
                className="text-lg text-slate-600"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Set up your secure HR portal access
              </motion.p>
            </div>

            {/* Main Card */}
            <motion.div 
              className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
              whileHover={{ y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              {/* Registration Details */}
              {registrationData && !isSuccess && (
                <div className="p-8 border-b border-gray-100 bg-gradient-to-r from-slate-50 to-gray-50">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-slate-900">HR Profile Details</h3>
                    <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-500">Full Name</p>
                        <p className="text-slate-900 font-semibold truncate">{registrationData.firstName} {registrationData.lastName}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <Mail className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-500">Email</p>
                        <p className="text-slate-900 font-semibold truncate" title={registrationData.email}>{registrationData.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <CreditCard className="h-5 w-5 text-purple-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-500">Employee ID</p>
                        <p className="text-slate-900 font-semibold truncate">{registrationData.employeeId}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Briefcase className="h-5 w-5 text-orange-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-500">Position</p>
                        <p className="text-slate-900 font-semibold truncate">{registrationData.position}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <Building className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-500 mb-2">Assigned Companies</p>
                      <div className="flex flex-wrap gap-2">
                        {registrationData.companies.map((company) => (
                          <span
                            key={company._id}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-sm"
                          >
                            {company.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Success State */}
              {isSuccess && (
                <div className="p-8 text-center">
                  <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-lg">
                    <CheckCircle className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">Registration Completed!</h2>
                  <p className="text-slate-600 mb-6">Your HR portal access has been successfully set up.</p>
                  <div className="flex items-center justify-center space-x-2 text-sm text-slate-500">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                    <span>Redirecting to login...</span>
                  </div>
                </div>
              )}

              {/* Form */}
              {registrationData && !isSuccess && (
                <div className="p-8">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Password Field */}
                    <div>
                      <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-2">
                        Create Password
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={formData.password}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 pr-12 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                            errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                          }`}
                          placeholder="Enter your secure password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      
                      {/* Password Strength Indicator */}
                      {formData.password && (
                        <div className="mt-3">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-sm font-medium text-slate-600">Password strength:</span>
                            <div className="flex space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <div
                                  key={i}
                                  className={`h-2 w-6 rounded-full transition-colors duration-200 ${
                                    i < passwordStrength
                                      ? passwordStrength <= 2
                                        ? 'bg-red-400'
                                        : passwordStrength <= 3
                                        ? 'bg-yellow-400'
                                        : 'bg-green-400'
                                      : 'bg-gray-200'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {errors.password && (
                        <p className="mt-2 text-sm text-red-600 flex items-center">
                          <span className="w-4 h-4 mr-2">⚠️</span>
                          {errors.password}
                        </p>
                      )}
                      
                      <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <p className="text-xs font-medium text-slate-700 mb-2">Password Requirements:</p>
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                          <div className={`flex items-center space-x-1 ${formData.password.length >= 8 ? 'text-green-600' : ''}`}>
                            <span>{formData.password.length >= 8 ? '✓' : '○'}</span>
                            <span>8+ characters</span>
                          </div>
                          <div className={`flex items-center space-x-1 ${/[A-Z]/.test(formData.password) ? 'text-green-600' : ''}`}>
                            <span>{/[A-Z]/.test(formData.password) ? '✓' : '○'}</span>
                            <span>Uppercase letter</span>
                          </div>
                          <div className={`flex items-center space-x-1 ${/[a-z]/.test(formData.password) ? 'text-green-600' : ''}`}>
                            <span>{/[a-z]/.test(formData.password) ? '✓' : '○'}</span>
                            <span>Lowercase letter</span>
                          </div>
                          <div className={`flex items-center space-x-1 ${/\d/.test(formData.password) ? 'text-green-600' : ''}`}>
                            <span>{/\d/.test(formData.password) ? '✓' : '○'}</span>
                            <span>Number</span>
                          </div>
                          <div className={`flex items-center space-x-1 ${/[@$!%*?&]/.test(formData.password) ? 'text-green-600' : ''}`}>
                            <span>{/[@$!%*?&]/.test(formData.password) ? '✓' : '○'}</span>
                            <span>Special character</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Confirm Password Field */}
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-700 mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 pr-12 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                            errors.confirmPassword ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
                          }`}
                          placeholder="Re-enter your password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="mt-2 text-sm text-red-600 flex items-center">
                          <span className="w-4 h-4 mr-2">⚠️</span>
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span>Completing Registration...</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center space-x-2">
                          <Lock className="h-5 w-5" />
                          <span>Complete Registration</span>
                        </div>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* Error Messages */}
              {message && !isSuccess && (
                <div className="mx-8 mb-8">
                  <div className={`p-4 rounded-xl border-2 ${
                    registrationData ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
                  }`}>
                    <p className={`text-sm font-medium ${
                      registrationData ? 'text-red-700' : 'text-amber-700'
                    }`}>
                      {message}
                    </p>
                  </div>
                </div>
              )}

              {/* No Registration Data */}
              {!registrationData && !loading && (
                <div className="p-8 text-center">
                  <div className="mx-auto w-20 h-20 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center mb-6 shadow-lg">
                    <User className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Registration Link Invalid</h3>
                  <p className="text-slate-600 mb-6">
                    This registration link may have expired or is invalid. Please contact your administrator for assistance.
                  </p>
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <p className="text-sm text-gray-600">
                      Need help? Contact your system administrator or HR department.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>

        {/* Right Side - Welcome Section */}
        <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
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

          <div className="relative z-10 flex flex-col justify-center p-12 max-w-2xl">
            <div className="mb-12">
              <h2 className="text-5xl font-bold mb-6 text-white leading-tight">
                Welcome to the Future of 
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"> HR Management</span>
              </h2>
              <p className="text-xl text-slate-300 leading-relaxed">
                Complete your secure registration to access your comprehensive HR management portal with enterprise-grade security and intuitive design.
              </p>
            </div>

            <div className="space-y-8">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Enterprise Security</h3>
                  <p className="text-slate-300 leading-relaxed">Advanced encryption and multi-factor authentication protect your sensitive HR data with military-grade security.</p>
                </div>
              </div>

              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Building className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Multi-Company Management</h3>
                  <p className="text-slate-300 leading-relaxed">Seamlessly manage HR operations across multiple companies with centralized control and detailed analytics.</p>
                </div>
              </div>

              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Intelligent Dashboard</h3>
                  <p className="text-slate-300 leading-relaxed">Access comprehensive HR tools, real-time analytics, and automated workflows designed for modern HR professionals.</p>
                </div>
              </div>
            </div>

            <div className="mt-12 p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
              <p className="text-sm text-slate-300 italic">
                "Transforming HR management with cutting-edge technology, intuitive design, and enterprise-grade security."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRRegistration; 