const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  // Basic Department Information
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  
  // Company Reference
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  
  // Department Manager
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null,
  },
  
  // Department Details
  budget: {
    type: Number,
    default: 0,
  },
  location: {
    type: String,
    trim: true,
  },
  
  // Department Status
  isActive: {
    type: Boolean,
    default: true,
  },
  
  // Department Type
  type: {
    type: String,
    enum: ['operational', 'support', 'management', 'technical', 'sales', 'marketing', 'finance', 'hr', 'it', 'other'],
    default: 'operational',
  },
  
  // Department Hierarchy
  parentDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    default: null,
  },
  
  // Department Employees (virtual population)
  employees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
  }],
  
  // Department Settings
  settings: {
    allowOvertime: {
      type: Boolean,
      default: true,
    },
    maxEmployees: {
      type: Number,
      default: 50,
    },
    workingHours: {
      start: {
        type: String,
        default: '09:00',
      },
      end: {
        type: String,
        default: '17:00',
      },
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
  },
  
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HR',
    required: true,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HR',
  },
  
}, {
  timestamps: true,
});

// Index for search functionality
departmentSchema.index({ 
  name: 'text', 
  description: 'text',
  company: 1,
  isActive: 1 
});

// Compound index for unique department names within a company
departmentSchema.index({ 
  name: 1, 
  company: 1 
}, { 
  unique: true 
});

// Virtual for employee count
departmentSchema.virtual('employeeCount').get(function() {
  return this.employees ? this.employees.length : 0;
});

// Virtual for department hierarchy level
departmentSchema.virtual('hierarchyLevel').get(function() {
  if (!this.parentDepartment) return 1;
  // This would need to be calculated recursively in practice
  return 2; // Simplified for now
});

// Pre-save middleware to ensure unique department names within company
departmentSchema.pre('save', async function(next) {
  if (this.isModified('name') || this.isModified('company')) {
    const existingDepartment = await this.constructor.findOne({
      name: { $regex: new RegExp(`^${this.name}$`, 'i') },
      company: this.company,
      _id: { $ne: this._id }
    });
    
    if (existingDepartment) {
      throw new Error('Department with this name already exists in the company');
    }
  }
  next();
});

// Pre-remove middleware to check for employees
departmentSchema.pre('remove', async function(next) {
  if (this.employees && this.employees.length > 0) {
    throw new Error('Cannot delete department with active employees');
  }
  next();
});

// Static method to get departments by company
departmentSchema.statics.getByCompany = function(companyId) {
  return this.find({ company: companyId, isActive: true })
    .populate('manager', 'firstName lastName email')
    .populate('employees', 'firstName lastName email position');
};

// Static method to get department statistics
departmentSchema.statics.getStatistics = function(companyId = null) {
  const match = companyId ? { company: companyId } : {};
  
  return this.aggregate([
    { $match: { ...match, isActive: true } },
    {
      $group: {
        _id: null,
        totalDepartments: { $sum: 1 },
        totalBudget: { $sum: '$budget' },
        avgBudget: { $avg: '$budget' },
        departmentsByType: {
          $push: {
            type: '$type',
            name: '$name',
            employeeCount: { $size: '$employees' }
          }
        }
      }
    }
  ]);
};

// Instance method to add employee to department
departmentSchema.methods.addEmployee = function(employeeId) {
  if (!this.employees.includes(employeeId)) {
    this.employees.push(employeeId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Instance method to remove employee from department
departmentSchema.methods.removeEmployee = function(employeeId) {
  this.employees = this.employees.filter(id => id.toString() !== employeeId.toString());
  return this.save();
};

// Instance method to get department hierarchy
departmentSchema.methods.getHierarchy = async function() {
  const hierarchy = [];
  let currentDept = this;
  
  while (currentDept) {
    hierarchy.unshift({
      id: currentDept._id,
      name: currentDept.name,
      type: currentDept.type
    });
    
    if (currentDept.parentDepartment) {
      currentDept = await this.constructor.findById(currentDept.parentDepartment);
    } else {
      currentDept = null;
    }
  }
  
  return hierarchy;
};

module.exports = mongoose.model('Department', departmentSchema); 