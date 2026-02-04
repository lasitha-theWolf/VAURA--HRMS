const Department = require('../../models/DepartmentModel');
const Company = require('../../models/CompanyModel');

// Get all departments
const getAllDepartments = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', companyId } = req.query;
    
    let query = {};
    
    // Add search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Add company filter if provided
    if (companyId) {
      query.company = companyId;
    }
    
    const departments = await Department.find(query)
      .populate('company', 'name industry')
      .populate('manager', 'firstName lastName email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Department.countDocuments(query);
    
    res.json({
      success: true,
      data: departments,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch departments'
    });
  }
};

// Get departments by company
const getDepartmentsByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const departments = await Department.find({ company: companyId })
      .populate('manager', 'firstName lastName email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Department.countDocuments({ company: companyId });
    
    res.json({
      success: true,
      data: departments,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('Error fetching departments by company:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch departments'
    });
  }
};

// Get department by ID
const getDepartmentById = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    const department = await Department.findById(departmentId)
      .populate('company', 'name industry address')
      .populate('manager', 'firstName lastName email phone')
      .populate('employees', 'firstName lastName email position');
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }
    
    res.json({
      success: true,
      data: department
    });
  } catch (error) {
    console.error('Error fetching department:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch department'
    });
  }
};

// Create new department
const createDepartment = async (req, res) => {
  try {
    const { name, description, company, manager, budget, location } = req.body;
    
    // Check if company exists
    const companyExists = await Company.findById(company);
    if (!companyExists) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }
    
    // Check if department name already exists in the company
    const existingDepartment = await Department.findOne({
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      company: company
    });
    
    if (existingDepartment) {
      return res.status(400).json({
        success: false,
        message: 'Department with this name already exists in the company'
      });
    }
    
    const department = new Department({
      name,
      description,
      company,
      manager,
      budget,
      location,
      createdBy: req.hr._id
    });
    
    await department.save();
    
    const populatedDepartment = await Department.findById(department._id)
      .populate('company', 'name industry')
      .populate('manager', 'firstName lastName email');
    
    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: populatedDepartment
    });
  } catch (error) {
    console.error('Error creating department:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create department'
    });
  }
};

// Update department
const updateDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const updateData = req.body;
    
    const department = await Department.findById(departmentId);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }
    
    // Check if name is being updated and if it already exists
    if (updateData.name && updateData.name !== department.name) {
      const existingDepartment = await Department.findOne({
        name: { $regex: new RegExp(`^${updateData.name}$`, 'i') },
        company: department.company,
        _id: { $ne: departmentId }
      });
      
      if (existingDepartment) {
        return res.status(400).json({
          success: false,
          message: 'Department with this name already exists in the company'
        });
      }
    }
    
    const updatedDepartment = await Department.findByIdAndUpdate(
      departmentId,
      { ...updateData, updatedBy: req.hr._id },
      { new: true, runValidators: true }
    ).populate('company', 'name industry')
     .populate('manager', 'firstName lastName email');
    
    res.json({
      success: true,
      message: 'Department updated successfully',
      data: updatedDepartment
    });
  } catch (error) {
    console.error('Error updating department:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update department'
    });
  }
};

// Delete department
const deleteDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    const department = await Department.findById(departmentId);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }
    
    // Check if department has employees
    if (department.employees && department.employees.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete department with active employees'
      });
    }
    
    await Department.findByIdAndDelete(departmentId);
    
    res.json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting department:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete department'
    });
  }
};

// Search departments
const searchDepartments = async (req, res) => {
  try {
    const { q: searchTerm, companyId } = req.query;
    
    if (!searchTerm) {
      return res.status(400).json({
        success: false,
        message: 'Search term is required'
      });
    }
    
    let query = {
      $or: [
        { name: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } }
      ]
    };
    
    if (companyId) {
      query.company = companyId;
    }
    
    const departments = await Department.find(query)
      .populate('company', 'name industry')
      .populate('manager', 'firstName lastName email')
      .limit(20);
    
    res.json({
      success: true,
      data: departments
    });
  } catch (error) {
    console.error('Error searching departments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search departments'
    });
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentsByCompany,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  searchDepartments
}; 