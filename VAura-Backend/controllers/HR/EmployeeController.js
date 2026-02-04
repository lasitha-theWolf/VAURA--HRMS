const Employee = require('../../models/EmployeeModel');
const Department = require('../../models/DepartmentModel');
const Company = require('../../models/CompanyModel');

// Get all employees
const getAllEmployees = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status, department, company, gender, maritalStatus, employmentType } = req.query;
    
    let query = {};
    
    // Filter by HR's selected company if available
    if (req.hr && req.hr.selectedCompany) {
      query.company = req.hr.selectedCompany._id || req.hr.selectedCompany;
    } else if (company) {
      query.company = company;
    }
    
    // Add search filter
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { position: { $regex: search, $options: 'i' } },
        { nationality: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Add filters
    if (status) query.status = status;
    if (department) query.department = department;
    if (gender) query.gender = gender;
    if (maritalStatus) query.maritalStatus = maritalStatus;
    if (employmentType) query.employmentType = employmentType;
    
    const employees = await Employee.find(query)
      .populate('company', 'name industry color')
      .populate('reportingManager', 'firstName lastName position employeeId')
      .populate('createdBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Employee.countDocuments(query);
    
    res.json({
      success: true,
      data: employees,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employees'
    });
  }
};

// Get employee by ID
const getEmployeeById = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    const employee = await Employee.findById(employeeId)
      .populate('company', 'name industry address')
      .populate('department', 'name description')
      .populate('emergencyContact', 'name relationship phone email');
    
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }
    
    // Security: Ensure HR can only view employees from their selected company
    if (req.hr && req.hr.selectedCompany) {
      const selectedCompanyId = (req.hr.selectedCompany._id || req.hr.selectedCompany).toString();
      const employeeCompanyId = employee.company._id.toString();
      
      if (employeeCompanyId !== selectedCompanyId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view employees from your selected company.'
        });
      }
    }
    
    res.json({
      success: true,
      data: employee
    });
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employee'
    });
  }
};

// Update employee documents
const updateEmployeeDocuments = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { documentType, fileName, fileUrl, notes } = req.body;

    if (!documentType || !fileName || !fileUrl) {
      return res.status(400).json({
        success: false,
        message: 'Document type, file name, and file URL are required'
      });
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }
    
    // Security: Ensure HR can only update documents for employees from their selected company
    if (req.hr && req.hr.selectedCompany) {
      const selectedCompanyId = (req.hr.selectedCompany._id || req.hr.selectedCompany).toString();
      const employeeCompanyId = employee.company.toString();
      
      if (employeeCompanyId !== selectedCompanyId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only update documents for employees from your selected company.'
        });
      }
    }

    // Array-type document fields
    const arrayDocumentTypes = [
      'educationCertificates',
      'experienceCertificates',
      'paySlips',
      'salaryZipFiles',
      'onboardingDocuments',
      'offboardingDocuments',
      'other'
    ];

    // Update the specific document type
    if (arrayDocumentTypes.includes(documentType)) {
      // For array types, push to the array
      if (!employee.documents[documentType]) {
        employee.documents[documentType] = [];
      }
      employee.documents[documentType].push({
        fileName,
        fileUrl,
        uploadDate: new Date(),
        notes: notes || ''
      });
    } else {
      // For single document types, replace the object
      employee.documents[documentType] = {
        fileName,
        fileUrl,
        uploadDate: new Date(),
        notes: notes || ''
      };
    }

    await employee.save();

    res.json({
      success: true,
      message: 'Document updated successfully',
      data: employee.documents[documentType]
    });
  } catch (error) {
    console.error('Update employee documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update employee documents',
      error: error.message
    });
  }
};

// Create new employee
const createEmployee = async (req, res) => {
  try {
    const employeeData = req.body;
    
    // Set company from HR's selected company if not provided
    if (!employeeData.company && req.hr && req.hr.selectedCompany) {
      employeeData.company = req.hr.selectedCompany._id || req.hr.selectedCompany;
    }
    
    // Check if company exists
    if (employeeData.company) {
      const companyExists = await Company.findById(employeeData.company);
      if (!companyExists) {
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }
      
      // Ensure HR has access to this company
      if (req.hr && req.hr.selectedCompany) {
        const selectedCompanyId = req.hr.selectedCompany._id || req.hr.selectedCompany;
        // Convert both to strings for comparison (middleware sends string, HR object has ObjectId)
        if (employeeData.company.toString() !== selectedCompanyId.toString()) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. You can only add employees to your selected company.'
          });
        }
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Company is required'
      });
    }
    
    // Check if email already exists
    if (employeeData.email) {
      const existingEmployee = await Employee.findOne({ email: employeeData.email });
      if (existingEmployee) {
        return res.status(400).json({
          success: false,
          message: 'Employee with this email already exists'
        });
      }
    }
    
    // Set currentSalary same as startingSalary if not provided
    if (employeeData.startingSalary && !employeeData.currentSalary) {
      employeeData.currentSalary = employeeData.startingSalary;
    }
    
    const employee = new Employee({
      ...employeeData,
      createdBy: req.hr._id
    });
    
    await employee.save();
    
    const populatedEmployee = await Employee.findById(employee._id)
      .populate('company', 'name industry color')
      .populate('reportingManager', 'firstName lastName position employeeId')
      .populate('createdBy', 'firstName lastName email');
    
    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: populatedEmployee
    });
  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create employee'
    });
  }
};

// Update employee
const updateEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const updateData = req.body;
    
    const employee = await Employee.findById(employeeId);
    
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }
    
    // Security: Ensure HR can only update employees from their selected company
    if (req.hr && req.hr.selectedCompany) {
      const selectedCompanyId = (req.hr.selectedCompany._id || req.hr.selectedCompany).toString();
      const employeeCompanyId = employee.company.toString();
      
      if (employeeCompanyId !== selectedCompanyId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only update employees from your selected company.'
        });
      }
    }
    
    // Check if email is being updated and if it already exists
    if (updateData.email && updateData.email !== employee.email) {
      const existingEmployee = await Employee.findOne({ 
        email: updateData.email,
        _id: { $ne: employeeId }
      });
      
      if (existingEmployee) {
        return res.status(400).json({
          success: false,
          message: 'Employee with this email already exists'
        });
      }
    }
    
    const updatedEmployee = await Employee.findByIdAndUpdate(
      employeeId,
      { ...updateData, updatedBy: req.hr._id },
      { new: true, runValidators: true }
    ).populate('company', 'name industry')
     .populate('department', 'name');
    
    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: updatedEmployee
    });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update employee'
    });
  }
};

// Delete employee
const deleteEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    const employee = await Employee.findById(employeeId);
    
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }
    
    // Security: Ensure HR can only delete employees from their selected company
    if (req.hr && req.hr.selectedCompany) {
      const selectedCompanyId = (req.hr.selectedCompany._id || req.hr.selectedCompany).toString();
      const employeeCompanyId = employee.company.toString();
      
      if (employeeCompanyId !== selectedCompanyId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only delete employees from your selected company.'
        });
      }
    }
    
    await Employee.findByIdAndDelete(employeeId);
    
    res.json({
      success: true,
      message: 'Employee deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete employee'
    });
  }
};

// Get employees by company
const getEmployeesByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const employees = await Employee.find({ company: companyId })
      .populate('department', 'name')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Employee.countDocuments({ company: companyId });
    
    res.json({
      success: true,
      data: employees,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('Error fetching employees by company:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employees'
    });
  }
};

// Get employees by department
const getEmployeesByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const employees = await Employee.find({ department: departmentId })
      .populate('company', 'name industry')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Employee.countDocuments({ department: departmentId });
    
    res.json({
      success: true,
      data: employees,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('Error fetching employees by department:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employees'
    });
  }
};

// Search employees
const searchEmployees = async (req, res) => {
  try {
    const { q: searchTerm, status, department, company } = req.query;
    
    if (!searchTerm) {
      return res.status(400).json({
        success: false,
        message: 'Search term is required'
      });
    }
    
    let query = {
      $or: [
        { firstName: { $regex: searchTerm, $options: 'i' } },
        { lastName: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } },
        { employeeId: { $regex: searchTerm, $options: 'i' } },
        { position: { $regex: searchTerm, $options: 'i' } }
      ]
    };
    
    if (status) query.status = status;
    if (department) query.department = department;
    if (company) query.company = company;
    
    const employees = await Employee.find(query)
      .populate('company', 'name industry')
      .populate('department', 'name')
      .limit(20);
    
    res.json({
      success: true,
      data: employees
    });
  } catch (error) {
    console.error('Error searching employees:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search employees'
    });
  }
};

// Get employee statistics
const getEmployeeStatistics = async (req, res) => {
  try {
    let baseQuery = {};
    
    // Filter by HR's selected company if available
    if (req.hr && req.hr.selectedCompany) {
      baseQuery.company = req.hr.selectedCompany;
    }
    
    const totalEmployees = await Employee.countDocuments(baseQuery);
    const activeEmployees = await Employee.countDocuments({ ...baseQuery, status: 'active' });
    const inactiveEmployees = await Employee.countDocuments({ ...baseQuery, status: 'inactive' });
    
    // Employees by department
    const employeesByDepartment = await Employee.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Employees by company
    const employeesByCompany = await Employee.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$company', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json({
      success: true,
      data: {
        total: totalEmployees,
        active: activeEmployees,
        inactive: inactiveEmployees,
        byDepartment: employeesByDepartment,
        byCompany: employeesByCompany
      }
    });
  } catch (error) {
    console.error('Error fetching employee statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employee statistics'
    });
  }
};

// Get employee count by status
const getEmployeeCountByStatus = async (req, res) => {
  try {
    let baseQuery = {};
    
    // Filter by HR's selected company if available
    if (req.hr && req.hr.selectedCompany) {
      baseQuery.company = req.hr.selectedCompany;
    }
    
    const countByStatus = await Employee.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json({
      success: true,
      data: countByStatus
    });
  } catch (error) {
    console.error('Error fetching employee count by status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employee count by status'
    });
  }
};

// Get employee count by department
const getEmployeeCountByDepartment = async (req, res) => {
  try {
    let baseQuery = {};
    
    // Filter by HR's selected company if available
    if (req.hr && req.hr.selectedCompany) {
      baseQuery.company = req.hr.selectedCompany;
    }
    
    const countByDepartment = await Employee.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json({
      success: true,
      data: countByDepartment
    });
  } catch (error) {
    console.error('Error fetching employee count by department:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employee count by department'
    });
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  updateEmployeeDocuments,
  getEmployeesByCompany,
  getEmployeesByDepartment,
  searchEmployees,
  getEmployeeStatistics,
  getEmployeeCountByStatus,
  getEmployeeCountByDepartment
}; 