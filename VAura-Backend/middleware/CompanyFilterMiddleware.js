/**
 * Company Filter Middleware
 * Ensures HR users can only access data from their selected company
 * This is a critical security middleware to prevent cross-company data leaks
 */

const enforceCompanyFilter = async (req, res, next) => {
  try {
    // Only apply to HR users
    if (!req.hr) {
      return next();
    }

    // Check if HR has a selected company
    if (!req.hr.selectedCompany) {
      console.error('HR user without selected company:', {
        hrId: req.hr._id,
        email: req.hr.email,
        companies: req.hr.companies
      });
      
      return res.status(403).json({
        success: false,
        message: 'No company selected. Please select a company to continue.'
      });
    }

    // Log company filter for audit trail
    console.log('Company filter applied:', {
      hrId: req.hr._id,
      hrEmail: req.hr.email,
      selectedCompany: req.hr.selectedCompany,
      endpoint: req.originalUrl,
      method: req.method
    });

    // Add company filter to query params for GET requests
    if (req.method === 'GET') {
      req.query.company = req.hr.selectedCompany;
    }

    // Add company to body for POST/PUT/PATCH requests
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      // Only add if not already specified
      if (req.body && !req.body.company) {
        req.body.company = req.hr.selectedCompany;
      }
    }

    next();
  } catch (error) {
    console.error('Company filter middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Security filter error'
    });
  }
};

/**
 * Verify company access for specific company ID in URL params
 * Use this for routes like /api/hr/companies/:companyId/...
 */
const verifyCompanyAccess = async (req, res, next) => {
  try {
    // Only apply to HR users
    if (!req.hr) {
      return next();
    }

    // Get company ID from params
    const { companyId } = req.params;
    
    if (!companyId) {
      return next();
    }

    // Check if HR has access to this company
    const hasAccess = req.hr.companies.some(company => 
      company._id?.toString() === companyId.toString() || 
      company.toString() === companyId.toString()
    );

    if (!hasAccess) {
      console.warn('Unauthorized company access attempt:', {
        hrId: req.hr._id,
        hrEmail: req.hr.email,
        requestedCompanyId: companyId,
        hrCompanies: req.hr.companies.map(c => c._id?.toString() || c.toString()),
        endpoint: req.originalUrl
      });
      
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to access this company.'
      });
    }

    console.log('Company access verified:', {
      hrId: req.hr._id,
      companyId: companyId,
      endpoint: req.originalUrl
    });

    next();
  } catch (error) {
    console.error('Company access verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Access verification error'
    });
  }
};

module.exports = {
  enforceCompanyFilter,
  verifyCompanyAccess
};

