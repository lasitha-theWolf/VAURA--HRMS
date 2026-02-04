const Company = require('../../models/CompanyModel');

// Get all companies (HR can view companies they have access to)
const getAllCompanies = async (req, res) => {
  try {
    // Get HR user from request (set by middleware)
    const hr = req.hr;
    
    if (!hr || !hr.companies || hr.companies.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'No companies assigned to this HR user'
      });
    }

    // Get companies assigned to this HR user
    const companies = await Company.find({
      _id: { $in: hr.companies },
      status: 'approved' // Only show approved companies
    })
    .select('name industry location website employeeCount logo color')
    .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      data: companies
    });
  } catch (error) {
    console.error('Error in getAllCompanies:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get company by ID
const getCompanyById = async (req, res) => {
  try {
    const { companyId } = req.params;
    const hr = req.hr;
    
    // Check if HR has access to this company
    const hasAccess = hr.companies.some(company => 
      company.toString() === companyId
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have access to this company.'
      });
    }

    const company = await Company.findOne({
      _id: companyId,
      status: 'approved'
    }).select('name industry location website employeeCount logo color description foundedYear');

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: company
    });
  } catch (error) {
    console.error('Error in getCompanyById:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Search companies
const searchCompanies = async (req, res) => {
  try {
    const { q: searchTerm } = req.query;
    const hr = req.hr;
    
    if (!searchTerm) {
      return res.status(400).json({
        success: false,
        message: 'Search term is required'
      });
    }

    if (!hr || !hr.companies || hr.companies.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'No companies assigned to this HR user'
      });
    }
    
    // Search only within companies assigned to this HR user
    const companies = await Company.find({
      _id: { $in: hr.companies },
      status: 'approved',
      $or: [
        { name: { $regex: searchTerm, $options: 'i' } },
        { industry: { $regex: searchTerm, $options: 'i' } },
        { location: { $regex: searchTerm, $options: 'i' } }
      ]
    })
    .select('name industry location website employeeCount logo color')
    .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      data: companies
    });
  } catch (error) {
    console.error('Error in searchCompanies:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllCompanies,
  getCompanyById,
  searchCompanies
}; 