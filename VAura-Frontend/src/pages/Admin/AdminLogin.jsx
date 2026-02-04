import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useSEO, SEO_CONFIGS } from '../../hooks/useSEO';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  Shield, 
  Building2, 
  Users, 
  ArrowRight, 
  CheckCircle, 
  Sparkles,
  Zap,
  BarChart3,
  Globe,
  Star,
  ArrowUpRight,
  Sun,
  Moon,
  Target,
  UserPlus,
  Calendar,
  Clock,
  DollarSign,
  Award,
  FileText,
  Activity,
  PieChart,
  Briefcase,
  GraduationCap,
  Heart,
  Play,
  Phone,
  CheckCircle2,
  TrendingUp,
  Settings,
  Database,
  Key,
  Eye as EyeIcon,
  Server,
  Cpu,
  Network
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { loginSystemAdmin, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  // SEO Configuration
  useSEO(SEO_CONFIGS.admin.login);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    // Simulate loading animation
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const onSubmit = async (data) => {
    try {
      const result = await loginSystemAdmin(data.email, data.password);
      if (result.success) {
        navigate('/admin/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('Login error:', error);
      // Error is already handled by the loginSystemAdmin function
    }
  };


  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-500 ${isDark ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float-delayed"></div>
        <div className="absolute bottom-20 left-1/4 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-float-delayed-2"></div>
        <div className="absolute top-1/2 right-1/3 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Geometric Pattern Overlay */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.3) 1px, transparent 1px),
            radial-gradient(circle at 75% 75%, rgba(147, 51, 234, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px, 40px 40px'
        }}></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Side - Content */}
            <div className={`transform transition-all duration-1000 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mr-4 shadow-xl">
                    <Building2 className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      VAura
                    </h1>
                    <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Administrative Control Center</p>
                  </div>
                </div>
                
                <h2 className="text-5xl font-bold mb-6 leading-tight">
                  Master Your
                  <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    HR Ecosystem
                  </span>
                </h2>
                <p className={`text-xl leading-relaxed mb-8 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  Access powerful administrative tools to manage your entire HR ecosystem with precision and efficiency.
                </p>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className={`flex items-center p-4 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-3">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Admin Management</h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Role-based permissions</p>
                  </div>
                </div>

                <div className={`flex items-center p-4 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Company Oversight</h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Multi-company management</p>
                  </div>
                </div>

                <div className={`flex items-center p-4 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-3">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Enterprise Security</h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Bank-level protection</p>
                  </div>
                </div>

                <div className={`flex items-center p-4 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center mr-3">
                    <BarChart3 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Real-time Analytics</h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Advanced insights</p>
                  </div>
                </div>
              </div>

              {/* Additional Features */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className={`flex items-center p-4 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
                    <Settings className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>System Configuration</h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Advanced settings</p>
                  </div>
                </div>

                <div className={`flex items-center p-4 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center mr-3">
                    <Database className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Data Management</h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Comprehensive control</p>
                  </div>
                </div>

                <div className={`flex items-center p-4 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center mr-3">
                    <Server className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Infrastructure</h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>System monitoring</p>
                  </div>
                </div>

                <div className={`flex items-center p-4 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center mr-3">
                    <Key className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Access Control</h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Granular permissions</p>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">99.9%</div>
                    <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Uptime</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">24/7</div>
                    <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Support</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">256-bit</div>
                    <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Encryption</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 mb-1">50+</div>
                    <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Companies</div>
                  </div>
                </div>
              </div>
              
              {/* Testimonials */}
              <div className={`p-6 rounded-2xl mt-6 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                <div className="flex items-center mb-4">
                  <Star className="h-5 w-5 text-yellow-500 fill-current mr-1" />
                  <Star className="h-5 w-5 text-yellow-500 fill-current mr-1" />
                  <Star className="h-5 w-5 text-yellow-500 fill-current mr-1" />
                  <Star className="h-5 w-5 text-yellow-500 fill-current mr-1" />
                  <Star className="h-5 w-5 text-yellow-500 fill-current mr-3" />
                  <span className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>4.9/5 Rating</span>
                </div>
                <p className={`text-sm italic mb-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  "The admin portal gives us complete control over our HR operations. The security features and analytics are exceptional."
                </p>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white text-xs font-bold">MJ</span>
                  </div>
                  <div>
                    <div className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Michael Johnson</div>
                    <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>CTO, EnterpriseCorp</div>
                  </div>
                </div>
              </div>

              {/* Security Badges */}
              <div className={`p-6 rounded-2xl mt-6 ${isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                <h3 className={`text-sm font-semibold mb-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Enterprise Security</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className={`flex items-center p-3 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-white'}`}>
                    <Shield className="h-4 w-4 text-green-500 mr-2" />
                    <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>SOC 2 Type II</span>
                  </div>
                  <div className={`flex items-center p-3 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-white'}`}>
                    <Lock className="h-4 w-4 text-blue-500 mr-2" />
                    <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>256-bit AES</span>
                  </div>
                  <div className={`flex items-center p-3 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-white'}`}>
                    <CheckCircle2 className="h-4 w-4 text-purple-500 mr-2" />
                    <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>ISO 27001</span>
                  </div>
                  <div className={`flex items-center p-3 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-white'}`}>
                    <EyeIcon className="h-4 w-4 text-orange-500 mr-2" />
                    <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Audit Trails</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Login Form */}
            <div className={`transform transition-all duration-1000 delay-300 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
              <div className={`backdrop-blur-xl ${isDark ? 'bg-gray-900/50 border-gray-700' : 'bg-white/50 border-gray-200'} rounded-3xl border p-8 shadow-2xl`}>
                
                {/* Form Header */}
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-600 to-purple-600 dark:from-white dark:via-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
                    Admin Portal
                  </h1>
                  <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Welcome back to your workspace</p>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Access your comprehensive administrative system</p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Email Field */}
                  <div>
                    <label htmlFor="email" className={`block text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
                      Email Address
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className={`h-5 w-5 transition-colors duration-300 ${isDark ? 'text-gray-400 group-focus-within:text-blue-400' : 'text-gray-400 group-focus-within:text-blue-500'}`} />
                      </div>
                      <input
                        id="email"
                        type="email"
                        className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          isDark 
                            ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500' 
                            : 'bg-white border-gray-200 text-gray-900 placeholder-gray-600 focus:border-blue-500'
                        } ${errors.email ? 'border-red-500 focus:ring-red-500/20' : ''}`}
                        placeholder="Enter your email"
                        {...register('email', {
                          required: 'Email is required',
                          pattern: {
                            value: /^\S+@\S+$/i,
                            message: 'Please enter a valid email',
                          },
                        })}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-2 text-sm text-red-500 flex items-center">
                        <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div>
                    <label htmlFor="password" className={`block text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
                      Password
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className={`h-5 w-5 transition-colors duration-300 ${isDark ? 'text-gray-400 group-focus-within:text-blue-400' : 'text-gray-400 group-focus-within:text-blue-500'}`} />
                      </div>
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        className={`w-full pl-12 pr-12 py-4 border-2 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          isDark 
                            ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500' 
                            : 'bg-white border-gray-200 text-gray-900 placeholder-gray-600 focus:border-blue-500'
                        } ${errors.password ? 'border-red-500 focus:ring-red-500/20' : ''}`}
                        placeholder="Enter your password"
                        {...register('password', {
                          required: 'Password is required',
                        })}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-2 text-sm text-red-500 flex items-center">
                        <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group relative w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <LoadingSpinner size="sm" className="mr-3" />
                        <span>Signing in...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <span>Sign In to Dashboard</span>
                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                      </div>
                    )}
                  </button>
                </form>

                {/* Additional Links */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between text-sm">
                    <Link 
                      to="/" 
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors flex items-center"
                    >
                      <ArrowUpRight className="h-4 w-4 mr-1" />
                      Back to Home
                    </Link>
                    <button
                      onClick={toggleTheme}
                      className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                    >
                      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Quick Links */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Quick Access</h3>
                  <div className="space-y-2">
                    <Link 
                      to="/hr/login" 
                      className={`flex items-center text-sm transition-colors p-2 rounded-lg ${isDark ? 'text-gray-400 hover:text-blue-400 hover:bg-gray-800' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`}
                    >
                      <Users className="h-4 w-4 mr-2" />
                      HR Portal
                    </Link>
                    <a 
                      href="#" 
                      className={`flex items-center text-sm transition-colors p-2 rounded-lg ${isDark ? 'text-gray-400 hover:text-blue-400 hover:bg-gray-800' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Documentation
                    </a>
                    <a 
                      href="#" 
                      className={`flex items-center text-sm transition-colors p-2 rounded-lg ${isDark ? 'text-gray-400 hover:text-blue-400 hover:bg-gray-800' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`}
                    >
                      <Heart className="h-4 w-4 mr-2" />
                      Support Center
                    </a>
                    <a 
                      href="#" 
                      className={`flex items-center text-sm transition-colors p-2 rounded-lg ${isDark ? 'text-gray-400 hover:text-blue-400 hover:bg-gray-800' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Demo Video
                    </a>
                  </div>
                </div>

                {/* Support Info */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Need Help?</h3>
                  <div className="space-y-2">
                    <div className={`flex items-center text-sm p-2 rounded-lg ${isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-600 bg-gray-50'}`}>
                      <Mail className="h-4 w-4 mr-2 text-blue-500" />
                      admin@hrsystem.com
                    </div>
                    <div className={`flex items-center text-sm p-2 rounded-lg ${isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-600 bg-gray-50'}`}>
                      <Phone className="h-4 w-4 mr-2 text-green-500" />
                      +1 (555) 987-6543
                    </div>
                    <div className={`flex items-center text-sm p-2 rounded-lg ${isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-600 bg-gray-50'}`}>
                      <Clock className="h-4 w-4 mr-2 text-purple-500" />
                      Priority Support
                    </div>
                  </div>
                </div>

                {/* Platform Highlights */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Enterprise Features</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className={`flex items-center text-xs p-2 rounded-lg ${isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-600 bg-gray-50'}`}>
                      <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                      Advanced Analytics
                    </div>
                    <div className={`flex items-center text-xs p-2 rounded-lg ${isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-600 bg-gray-50'}`}>
                      <Network className="h-3 w-3 mr-1 text-blue-500" />
                      Multi-tenant
                    </div>
                    <div className={`flex items-center text-xs p-2 rounded-lg ${isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-600 bg-gray-50'}`}>
                      <Cpu className="h-3 w-3 mr-1 text-yellow-500" />
                      High Performance
                    </div>
                    <div className={`flex items-center text-xs p-2 rounded-lg ${isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-600 bg-gray-50'}`}>
                      <Sparkles className="h-3 w-3 mr-1 text-purple-500" />
                      AI-powered
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin; 