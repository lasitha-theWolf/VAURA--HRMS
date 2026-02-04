const mongoose = require('mongoose');

const salaryRevisionHistorySchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true,
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  
  // Revision Details
  revisionType: {
    type: String,
    enum: ['promotion', 'performance', 'market_adjustment', 'annual_increment', 'bonus', 'allowance', 'other'],
    required: true,
  },
  revisionCategory: {
    type: String,
    enum: ['base_salary', 'allowance', 'bonus', 'commission', 'overtime', 'benefit'],
    required: true,
  },
  
  // Previous Salary Information
  previousSalary: {
    baseSalary: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
      default: 'USD',
    },
    payFrequency: {
      type: String,
      enum: ['weekly', 'bi-weekly', 'monthly', 'annual'],
      default: 'monthly',
    },
    allowances: [{
      type: {
        type: String,
        trim: true,
      },
      amount: Number,
      description: String,
    }],
    totalPackage: {
      type: Number,
      required: true,
    }
  },
  
  // New Salary Information
  newSalary: {
    baseSalary: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
      default: 'USD',
    },
    payFrequency: {
      type: String,
      enum: ['weekly', 'bi-weekly', 'monthly', 'annual'],
      default: 'monthly',
    },
    allowances: [{
      type: {
        type: String,
        trim: true,
      },
      amount: Number,
      description: String,
    }],
    totalPackage: {
      type: Number,
      required: true,
    }
  },
  
  // Revision Timeline
  requestDate: {
    type: Date,
    required: true,
  },
  effectiveDate: {
    type: Date,
    required: true,
  },
  reviewDate: {
    type: Date,
  },
  nextReviewDate: {
    type: Date,
  },
  
  // Justification and Details
  reason: {
    type: String,
    required: true,
    trim: true,
  },
  businessJustification: {
    type: String,
    trim: true,
  },
  performanceRating: {
    type: Number,
    min: 1,
    max: 5,
  },
  marketComparison: {
    industryAverage: Number,
    companyRange: {
      min: Number,
      max: Number,
    },
    benchmarkSource: String,
  },
  
  // Budget Information
  budgetDetails: {
    budgetYear: String,
    departmentBudget: Number,
    budgetUtilization: Number,
    budgetApprover: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HR',
    }
  },
  
  // Documents
  revisionLetter: {
    fileName: String,
    fileUrl: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    }
  },
  performanceReview: {
    fileName: String,
    fileUrl: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    }
  },
  marketStudy: {
    fileName: String,
    fileUrl: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    }
  },
  supportingDocuments: [{
    fileName: String,
    fileUrl: String,
    description: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    }
  }],
  
  // Approval Workflow
  approvalWorkflow: [{
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HR',
      required: true,
    },
    approverRole: {
      type: String,
      enum: ['hr_manager', 'department_head', 'finance_manager', 'ceo', 'other'],
    },
    approvalDate: Date,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    comments: String,
    budgetApproval: {
      amount: Number,
      approved: Boolean,
      notes: String,
    }
  }],
  
  // Status and Implementation
  status: {
    type: String,
    enum: ['draft', 'pending_approval', 'approved', 'rejected', 'implemented', 'cancelled'],
    default: 'draft',
  },
  implementationDate: {
    type: Date,
  },
  implementationNotes: {
    type: String,
    trim: true,
  },
  
  // Employee Notification
  employeeNotified: {
    type: Boolean,
    default: false,
  },
  notificationDate: {
    type: Date,
  },
  employeeAcknowledged: {
    type: Boolean,
    default: false,
  },
  employeeSignature: {
    fileName: String,
    fileUrl: String,
    signedDate: Date,
  },
  
  // Related Records
  relatedPromotion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PromotionHistory',
  },
  relatedTransfer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TransferHistory',
  },
  
  // Impact Analysis
  impactAnalysis: {
    annualImpact: Number,
    payrollImpact: Number,
    benefitsImpact: Number,
    taxImplications: String,
    notes: String,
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

// Indexes
salaryRevisionHistorySchema.index({ employee: 1, effectiveDate: -1 });
salaryRevisionHistorySchema.index({ company: 1, effectiveDate: -1 });
salaryRevisionHistorySchema.index({ status: 1, revisionType: 1 });
salaryRevisionHistorySchema.index({ 'approvalWorkflow.approver': 1, 'approvalWorkflow.status': 1 });

// Include virtuals in JSON output
salaryRevisionHistorySchema.set('toJSON', { virtuals: true });
salaryRevisionHistorySchema.set('toObject', { virtuals: true });

// Virtual for salary increase amount
salaryRevisionHistorySchema.virtual('salaryIncreaseAmount').get(function() {
  return this.newSalary.baseSalary - this.previousSalary.baseSalary;
});

// Virtual for salary increase percentage
salaryRevisionHistorySchema.virtual('salaryIncreasePercentage').get(function() {
  if (!this.previousSalary?.baseSalary || !this.newSalary?.baseSalary) return 0;
  if (this.previousSalary.baseSalary === 0) return 0;
  
  const increase = this.newSalary.baseSalary - this.previousSalary.baseSalary;
  const percentage = (increase / this.previousSalary.baseSalary) * 100;
  
  // Handle NaN and Infinity cases
  if (isNaN(percentage) || !isFinite(percentage)) return 0;
  
  return parseFloat(percentage.toFixed(2));
});

// Virtual for total package increase
salaryRevisionHistorySchema.virtual('packageIncreaseAmount').get(function() {
  return this.newSalary.totalPackage - this.previousSalary.totalPackage;
});

// Virtual for total package increase percentage
salaryRevisionHistorySchema.virtual('packageIncreasePercentage').get(function() {
  if (!this.previousSalary?.totalPackage || !this.newSalary?.totalPackage) return 0;
  if (this.previousSalary.totalPackage === 0) return 0;
  
  const increase = this.newSalary.totalPackage - this.previousSalary.totalPackage;
  const percentage = (increase / this.previousSalary.totalPackage) * 100;
  
  // Handle NaN and Infinity cases
  if (isNaN(percentage) || !isFinite(percentage)) return 0;
  
  return parseFloat(percentage.toFixed(2));
});

// Virtual for approval status
salaryRevisionHistorySchema.virtual('approvalStatus').get(function() {
  if (!this.approvalWorkflow.length) return 'no_approval_required';
  
  const hasRejection = this.approvalWorkflow.some(approval => approval.status === 'rejected');
  if (hasRejection) return 'rejected';
  
  const allApproved = this.approvalWorkflow.every(approval => approval.status === 'approved');
  if (allApproved) return 'fully_approved';
  
  const hasPending = this.approvalWorkflow.some(approval => approval.status === 'pending');
  if (hasPending) return 'pending_approval';
  
  return 'unknown';
});

// Pre-save middleware
salaryRevisionHistorySchema.pre('save', function(next) {
  if (!this.requestDate) {
    this.requestDate = new Date();
  }
  
  // Auto-calculate total package if not provided
  if (!this.previousSalary.totalPackage) {
    const allowancesTotal = this.previousSalary.allowances?.reduce((sum, allowance) => sum + (allowance.amount || 0), 0) || 0;
    this.previousSalary.totalPackage = this.previousSalary.baseSalary + allowancesTotal;
  }
  
  if (!this.newSalary.totalPackage) {
    const allowancesTotal = this.newSalary.allowances?.reduce((sum, allowance) => sum + (allowance.amount || 0), 0) || 0;
    this.newSalary.totalPackage = this.newSalary.baseSalary + allowancesTotal;
  }
  
  // Set implementation date when status changes to implemented
  if (this.status === 'implemented' && !this.implementationDate) {
    this.implementationDate = new Date();
  }
  
  next();
});

// Static method to get salary revisions for employee
salaryRevisionHistorySchema.statics.getByEmployee = function(employeeId, status = null) {
  const match = { employee: employeeId };
  if (status) match.status = status;
  
  return this.find(match)
    .populate('approvalWorkflow.approver', 'firstName lastName email')
    .populate('budgetDetails.budgetApprover', 'firstName lastName email')
    .populate('createdBy', 'firstName lastName email')
    .populate('relatedPromotion')
    .populate('relatedTransfer')
    .sort({ effectiveDate: -1 });
};

// Static method to get pending approvals
salaryRevisionHistorySchema.statics.getPendingApprovals = function(approverId) {
  return this.find({
    'approvalWorkflow.approver': approverId,
    'approvalWorkflow.status': 'pending',
    status: 'pending_approval'
  })
    .populate('employee', 'firstName lastName employeeId position')
    .populate('createdBy', 'firstName lastName email')
    .sort({ requestDate: 1 });
};

// Static method to get salary revision statistics
salaryRevisionHistorySchema.statics.getStatistics = function(companyId = null, year = null) {
  const match = companyId ? { company: companyId } : {};
  
  if (year) {
    match.effectiveDate = {
      $gte: new Date(year, 0, 1),
      $lt: new Date(year + 1, 0, 1)
    };
  }
  
  return this.aggregate([
    { $match: { ...match, status: 'implemented' } },
    {
      $group: {
        _id: null,
        totalRevisions: { $sum: 1 },
        totalIncreaseAmount: { 
          $sum: { 
            $subtract: ['$newSalary.baseSalary', '$previousSalary.baseSalary'] 
          } 
        },
        avgIncreasePercentage: {
          $avg: {
            $multiply: [
              { $divide: [
                { $subtract: ['$newSalary.baseSalary', '$previousSalary.baseSalary'] },
                '$previousSalary.baseSalary'
              ] },
              100
            ]
          }
        },
        revisionsByType: {
          $push: {
            type: '$revisionType',
            amount: { $subtract: ['$newSalary.baseSalary', '$previousSalary.baseSalary'] }
          }
        }
      }
    }
  ]);
};

// Instance method to approve by specific approver
salaryRevisionHistorySchema.methods.approveBy = function(approverId, comments = '', budgetApproval = null) {
  const approvalIndex = this.approvalWorkflow.findIndex(
    approval => approval.approver.toString() === approverId.toString()
  );
  
  if (approvalIndex !== -1) {
    this.approvalWorkflow[approvalIndex].status = 'approved';
    this.approvalWorkflow[approvalIndex].approvalDate = new Date();
    this.approvalWorkflow[approvalIndex].comments = comments;
    
    if (budgetApproval) {
      this.approvalWorkflow[approvalIndex].budgetApproval = budgetApproval;
    }
    
    // Check if all approvals are complete
    const allApproved = this.approvalWorkflow.every(
      approval => approval.status === 'approved'
    );
    
    if (allApproved) {
      this.status = 'approved';
    }
  }
  
  return this.save();
};

// Instance method to reject by specific approver
salaryRevisionHistorySchema.methods.rejectBy = function(approverId, comments) {
  const approvalIndex = this.approvalWorkflow.findIndex(
    approval => approval.approver.toString() === approverId.toString()
  );
  
  if (approvalIndex !== -1) {
    this.approvalWorkflow[approvalIndex].status = 'rejected';
    this.approvalWorkflow[approvalIndex].approvalDate = new Date();
    this.approvalWorkflow[approvalIndex].comments = comments;
    
    this.status = 'rejected';
  }
  
  return this.save();
};

// Instance method to implement revision
salaryRevisionHistorySchema.methods.implement = async function(implementationNotes = '') {
  const Employee = require('./EmployeeModel');
  
  this.status = 'implemented';
  this.implementationDate = new Date();
  this.implementationNotes = implementationNotes;
  
  // Update employee's current salary when implementing the revision
  await Employee.findByIdAndUpdate(this.employee, {
    'currentSalary.baseSalary': this.newSalary.baseSalary,
    'currentSalary.currency': this.newSalary.currency
  });
  
  return this.save();
};

// Instance method to notify employee
salaryRevisionHistorySchema.methods.notifyEmployee = function() {
  this.employeeNotified = true;
  this.notificationDate = new Date();
  return this.save();
};

module.exports = mongoose.model('SalaryRevisionHistory', salaryRevisionHistorySchema);
