import { useEffect } from 'react';

/**
 * Custom hook for managing SEO meta tags and page titles
 * @param {Object} options - SEO configuration options
 * @param {string} options.title - Page title
 * @param {string} options.description - Meta description
 * @param {string} options.keywords - Meta keywords (comma-separated)
 * @param {string} options.image - Open Graph image URL
 * @param {string} options.url - Canonical URL
 * @param {string} options.type - Open Graph type (website, article, etc.)
 * @param {string} options.author - Page author
 * @param {boolean} options.noIndex - Whether to prevent indexing
 */
export const useSEO = ({
  title = 'VAura - HR Management System',
  description = 'Comprehensive HR management system for modern businesses. Manage employees, attendance, payroll, and more with VAura.',
  keywords = 'HR management, employee management, payroll, attendance, human resources, HR software',
  image = '/og-image.jpg',
  url = window.location.href,
  type = 'website',
  author = 'VAura',
  noIndex = false
} = {}) => {
  useEffect(() => {
    // Update document title
    document.title = title;

    // Update or create meta tags
    const updateMetaTag = (name, content, property = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let metaTag = document.querySelector(selector);
      
      if (!metaTag) {
        metaTag = document.createElement('meta');
        if (property) {
          metaTag.setAttribute('property', name);
        } else {
          metaTag.setAttribute('name', name);
        }
        document.head.appendChild(metaTag);
      }
      
      metaTag.setAttribute('content', content);
    };

    // Basic meta tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    updateMetaTag('author', author);
    
    // Robots meta tag
    updateMetaTag('robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    // Open Graph tags
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:image', image, true);
    updateMetaTag('og:url', url, true);
    updateMetaTag('og:type', type, true);
    updateMetaTag('og:site_name', 'VAura', true);

    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', image);

    // Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', url);

    // Viewport meta tag (ensure it exists)
    let viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) {
      viewportMeta = document.createElement('meta');
      viewportMeta.setAttribute('name', 'viewport');
      viewportMeta.setAttribute('content', 'width=device-width, initial-scale=1.0');
      document.head.appendChild(viewportMeta);
    }

  }, [title, description, keywords, image, url, type, author, noIndex]);
};

/**
 * SEO configurations for different page types
 */
export const SEO_CONFIGS = {
  // Landing page
  landing: {
    title: 'VAura - Modern HR Management System | Streamline Your Workforce',
    description: 'Transform your HR operations with VAura. Complete employee management, attendance tracking, payroll processing, and performance management in one powerful platform.',
    keywords: 'HR management system, employee management software, HR software, workforce management, payroll system, attendance tracking, performance management, HR automation'
  },

  // Admin pages
  admin: {
    dashboard: {
      title: 'Admin Dashboard | VAura HR Management',
      description: 'Comprehensive admin dashboard for managing your HR system, users, and company settings.',
      keywords: 'admin dashboard, HR admin, system management, user management'
    },
    login: {
      title: 'Admin Login | VAura HR Management',
      description: 'Secure admin login to access VAura HR management system.',
      keywords: 'admin login, HR admin access, secure login'
    },
    management: {
      title: 'Admin Management | VAura HR Management',
      description: 'Manage system administrators and their permissions in VAura.',
      keywords: 'admin management, user permissions, system administration'
    },
    hrManagement: {
      title: 'HR Management | VAura Admin Panel',
      description: 'Manage HR personnel, their roles, and company assignments.',
      keywords: 'HR management, HR personnel, role management, company assignment'
    },
    companyManagement: {
      title: 'Company Management | VAura Admin Panel',
      description: 'Manage companies, their settings, and organizational structure.',
      keywords: 'company management, organization management, company settings'
    },
    profile: {
      title: 'Admin Profile | VAura HR Management',
      description: 'Manage your admin profile and account settings.',
      keywords: 'admin profile, account settings, profile management'
    }
  },

  // HR pages
  hr: {
    dashboard: {
      title: 'HR Dashboard | VAura HR Management',
      description: 'Your comprehensive HR dashboard for managing employees, attendance, and HR operations.',
      keywords: 'HR dashboard, employee management, HR operations, workforce overview'
    },
    login: {
      title: 'HR Login | VAura HR Management',
      description: 'Secure HR login to access your company\'s HR management system.',
      keywords: 'HR login, employee portal, secure access'
    },
    employees: {
      title: 'Employee Management | VAura HR System',
      description: 'Comprehensive employee management system. Add, edit, and manage employee information.',
      keywords: 'employee management, employee database, HR records, employee information'
    },
    addEmployee: {
      title: 'Add New Employee | VAura HR System',
      description: 'Add new employees to your organization with comprehensive personal and employment information.',
      keywords: 'add employee, new employee, employee onboarding, HR records'
    },
    editEmployee: {
      title: 'Edit Employee | VAura HR System',
      description: 'Update employee information, personal details, and employment records.',
      keywords: 'edit employee, update employee, employee information, HR records'
    },
    employeeProfile: {
      title: 'Employee Profile | VAura HR System',
      description: 'View comprehensive employee profile with personal, employment, and performance information.',
      keywords: 'employee profile, employee details, HR records, employee information'
    },
    employeeDirectory: {
      title: 'Employee Directory | VAura HR System',
      description: 'Browse and search your organization\'s employee directory.',
      keywords: 'employee directory, staff directory, employee search, organization chart'
    },
    profile: {
      title: 'HR Profile | VAura HR Management',
      description: 'Manage your HR profile and account settings.',
      keywords: 'HR profile, account settings, profile management'
    }
  },

  // Authentication pages
  auth: {
    registration: {
      title: 'HR Registration | VAura HR Management',
      description: 'Complete your HR registration to access the VAura HR management system.',
      keywords: 'HR registration, account setup, HR access'
    },
    passwordSetup: {
      title: 'Setup Password | VAura HR Management',
      description: 'Set up your secure password for VAura HR management system.',
      keywords: 'password setup, account security, HR access'
    },
    companySelection: {
      title: 'Select Company | VAura HR Management',
      description: 'Select your company to access the appropriate HR management features.',
      keywords: 'company selection, organization access, HR portal'
    }
  }
};

/**
 * Generate dynamic SEO config based on route and data
 */
export const generateSEOConfig = (route, data = {}) => {
  const baseConfig = SEO_CONFIGS[route] || SEO_CONFIGS.landing;
  
  // Add dynamic data to title and description if available
  if (data.employeeName) {
    return {
      ...baseConfig,
      title: `${data.employeeName} - ${baseConfig.title}`,
      description: `View and manage ${data.employeeName}'s profile and employment information. ${baseConfig.description}`
    };
  }
  
  if (data.companyName) {
    return {
      ...baseConfig,
      title: `${data.companyName} - ${baseConfig.title}`,
      description: `Manage ${data.companyName}'s HR operations. ${baseConfig.description}`
    };
  }
  
  return baseConfig;
};
