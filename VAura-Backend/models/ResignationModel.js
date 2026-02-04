const mongoose = require('mongoose');

const resignationSchema = new mongoose.Schema({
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
  
  // Resignation Details
  resignationType: {
    type: String,
    enum: ['voluntary', 'involuntary', 'retirement', 'termination', 'mutual_agreement'],
    required: true,
  },
  resignationReason: {
    type: String,
    enum: [
      'better_opportunity',
      'career_growth',
      'salary_issues',
      'work_life_balance',
      'relocation',
      'personal_reasons',
      'health_issues',
      'retirement',
      'company_culture',
      'management_issues',
      'lack_of_growth',
      'job_dissatisfaction',
      'other'
    ],
    required: true,
  },
  detailedReason: {
    type: String,
    required: true,
    trim: true,
  },
  
  // Important Dates
  submissionDate: {
    type: Date,
    required: true,
  },
  intendedLastWorkingDate: {
    type: Date,
    required: true,
  },
  actualLastWorkingDate: {
    type: Date,
  },
  noticePeriod: {
    required: {
      type: Number, // in days
      required: true,
    },
    served: {
      type: Number, // in days
      default: 0,
    },
    waived: {
      type: Boolean,
      default: false,
    },
    paymentInLieu: {
      amount: Number,
      paid: {
        type: Boolean,
        default: false,
      }
    }
  },
  
  // Employee Information at Resignation
  employeeDetails: {
    position: String,
    department: String,
    yearsOfService: Number,
    currentSalary: {
      baseSalary: Number,
      currency: String,
      totalPackage: Number,
    },
    reportingManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    }
  },
  
  // Documents
  resignationLetter: {
    fileName: String,
    fileUrl: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    }
  },
  acceptanceLetter: {
    fileName: String,
    fileUrl: String,
    uploadDate: Date,
  },
  clearanceCertificate: {
    fileName: String,
    fileUrl: String,
    uploadDate: Date,
  },
  experienceLetter: {
    fileName: String,
    fileUrl: String,
    uploadDate: Date,
  },
  relievingLetter: {
    fileName: String,
    fileUrl: String,
    uploadDate: Date,
  },
  
  // Exit Interview
  exitInterview: {
    scheduled: {
      type: Boolean,
      default: false,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    interviewDate: Date,
    interviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HR',
    },
    feedback: {
      workEnvironment: {
        type: Number,
        min: 1,
        max: 5,
      },
      management: {
        type: Number,
        min: 1,
        max: 5,
      },
      careerGrowth: {
        type: Number,
        min: 1,
        max: 5,
      },
      compensation: {
        type: Number,
        min: 1,
        max: 5,
      },
      workLifeBalance: {
        type: Number,
        min: 1,
        max: 5,
      },
      overallSatisfaction: {
        type: Number,
        min: 1,
        max: 5,
      }
    },
    suggestions: String,
    wouldRecommendCompany: {
      type: Boolean,
    },
    wouldConsiderReturning: {
      type: Boolean,
    },
    interviewNotes: String,
  },
  
  // Handover Process
  handover: {
    required: {
      type: Boolean,
      default: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    handoverTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
    handoverDate: Date,
    handoverNotes: String,
    assetsHandedOver: [{
      assetType: String,
      assetId: String,
      description: String,
      returnDate: Date,
      condition: String,
    }],
    documentsHandedOver: [{
      fileName: String,
      fileUrl: String,
      description: String,
      handoverDate: Date,
    }],
    knowledgeTransfer: {
      completed: {
        type: Boolean,
        default: false,
      },
      sessions: [{
        date: Date,
        duration: Number, // in minutes
        topics: [String],
        attendees: [String],
        notes: String,
      }]
    }
  },
  
  // Financial Settlement
  financialSettlement: {
    finalSalary: {
      amount: Number,
      workingDays: Number,
      paid: {
        type: Boolean,
        default: false,
      },
      paymentDate: Date,
    },
    leaveEncashment: {
      leaveDays: Number,
      amount: Number,
      paid: {
        type: Boolean,
        default: false,
      },
      paymentDate: Date,
    },
    bonus: {
      amount: Number,
      prorated: {
        type: Boolean,
        default: false,
      },
      paid: {
        type: Boolean,
        default: false,
      },
      paymentDate: Date,
    },
    otherDues: [{
      type: String,
      amount: Number,
      description: String,
      paid: {
        type: Boolean,
        default: false,
      },
      paymentDate: Date,
    }],
    deductions: [{
      type: String,
      amount: Number,
      description: String,
      deducted: {
        type: Boolean,
        default: false,
      },
    }],
    finalSettlementAmount: Number,
    settlementPaid: {
      type: Boolean,
      default: false,
    },
    settlementDate: Date,
  },
  
  // Clearance Checklist
  clearanceChecklist: [{
    department: String,
    clearedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HR',
    },
    clearanceDate: Date,
    status: {
      type: String,
      enum: ['pending', 'cleared', 'issues'],
      default: 'pending',
    },
    notes: String,
    issuesResolved: {
      type: Boolean,
      default: true,
    }
  }],
  
  // Re-employment Eligibility
  reEmploymentEligible: {
    type: Boolean,
    default: true,
  },
  reEmploymentNotes: String,
  blacklistReason: String,
  
  // Status and Workflow
  status: {
    type: String,
    enum: [
      'submitted',
      'under_review',
      'accepted',
      'rejected',
      'notice_period',
      'handover_pending',
      'clearance_pending',
      'settlement_pending',
      'completed',
      'cancelled'
    ],
    default: 'submitted',
  },
  
  // Approval Workflow
  approvalWorkflow: [{
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HR',
    },
    approverRole: String,
    approvalDate: Date,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    comments: String,
  }],
  
  // Replacement Planning
  replacement: {
    required: {
      type: Boolean,
      default: false,
    },
    planned: {
      type: Boolean,
      default: false,
    },
    internalCandidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
    externalHiring: {
      type: Boolean,
      default: false,
    },
    jobPosting: {
      created: {
        type: Boolean,
        default: false,
      },
      jobId: String,
    },
    transitionPlan: String,
  },
  
  // Communication
  announcementMade: {
    type: Boolean,
    default: false,
  },
  announcementDate: Date,
  stakeholdersNotified: [{
    name: String,
    role: String,
    notificationDate: Date,
    method: String, // email, meeting, etc.
  }],
  
  // Metadata
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HR',
    required: true,
  },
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
resignationSchema.index({ employee: 1, submissionDate: -1 });
resignationSchema.index({ company: 1, submissionDate: -1 });
resignationSchema.index({ status: 1, resignationType: 1 });
resignationSchema.index({ actualLastWorkingDate: 1 });

// Include virtuals in JSON output
resignationSchema.set('toJSON', { virtuals: true });
resignationSchema.set('toObject', { virtuals: true });

// Virtual for notice period compliance
resignationSchema.virtual('noticePeriodCompliance').get(function() {
  if (!this.noticePeriod) return null;
  if (!this.noticePeriod.required || this.noticePeriod.required === 0) return 0;
  
  const compliance = (this.noticePeriod.served / this.noticePeriod.required) * 100;
  
  // Handle NaN and Infinity cases
  if (isNaN(compliance) || !isFinite(compliance)) return 0;
  
  return parseFloat(Math.min(compliance, 100).toFixed(2)); // Cap at 100% and format to 2 decimals
});

// Virtual for days until last working date
resignationSchema.virtual('daysUntilLastWorkingDate').get(function() {
  if (!this.intendedLastWorkingDate) return null;
  
  const today = new Date();
  const lastWorkingDate = new Date(this.intendedLastWorkingDate);
  const diffTime = lastWorkingDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
});

// Virtual for clearance completion percentage
resignationSchema.virtual('clearanceCompletionPercentage').get(function() {
  if (!this.clearanceChecklist || this.clearanceChecklist.length === 0) return 0;
  
  const clearedCount = this.clearanceChecklist.filter(item => item.status === 'cleared').length;
  return (clearedCount / this.clearanceChecklist.length) * 100;
});

// Pre-save middleware
resignationSchema.pre('save', function(next) {
  if (!this.submissionDate) {
    this.submissionDate = new Date();
  }
  
  // Auto-calculate served notice period if actualLastWorkingDate is set
  if (this.actualLastWorkingDate && this.submissionDate) {
    const submissionDate = new Date(this.submissionDate);
    const lastWorkingDate = new Date(this.actualLastWorkingDate);
    const diffTime = lastWorkingDate - submissionDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays >= 0) {
      this.noticePeriod = this.noticePeriod || {};
      this.noticePeriod.served = diffDays;
    }
  } else if (this.intendedLastWorkingDate && this.submissionDate && !this.actualLastWorkingDate) {
    // If no actualLastWorkingDate, calculate from intendedLastWorkingDate
    const submissionDate = new Date(this.submissionDate);
    const intendedDate = new Date(this.intendedLastWorkingDate);
    const diffTime = intendedDate - submissionDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays >= 0) {
      this.noticePeriod = this.noticePeriod || {};
      // Only set served if not manually set
      if (this.noticePeriod.served === undefined || this.noticePeriod.served === 0) {
        this.noticePeriod.served = diffDays;
      }
    }
  }
  
  // Calculate years of service
  if (this.employee && !this.employeeDetails?.yearsOfService) {
    // This would need to be calculated from employee hire date
    // For now, setting as placeholder
    this.employeeDetails = this.employeeDetails || {};
  }
  
  next();
});

// Static method to get resignations by employee
resignationSchema.statics.getByEmployee = function(employeeId) {
  return this.find({ employee: employeeId })
    .populate('employeeDetails.reportingManager', 'firstName lastName position')
    .populate('exitInterview.interviewer', 'firstName lastName email')
    .populate('handover.handoverTo', 'firstName lastName position')
    .populate('processedBy', 'firstName lastName email')
    .sort({ submissionDate: -1 });
};

// Static method to get pending resignations
resignationSchema.statics.getPendingResignations = function(companyId = null) {
  const match = { status: { $in: ['submitted', 'under_review', 'accepted', 'notice_period'] } };
  if (companyId) match.company = companyId;
  
  return this.find(match)
    .populate('employee', 'firstName lastName employeeId position')
    .populate('processedBy', 'firstName lastName email')
    .sort({ submissionDate: 1 });
};

// Static method to get resignation statistics
resignationSchema.statics.getStatistics = function(companyId = null, period = 'year') {
  const match = companyId ? { company: companyId } : {};
  
  // Set date range based on period
  const now = new Date();
  if (period === 'month') {
    match.submissionDate = {
      $gte: new Date(now.getFullYear(), now.getMonth(), 1),
      $lt: new Date(now.getFullYear(), now.getMonth() + 1, 1)
    };
  } else if (period === 'year') {
    match.submissionDate = {
      $gte: new Date(now.getFullYear(), 0, 1),
      $lt: new Date(now.getFullYear() + 1, 0, 1)
    };
  }
  
  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalResignations: { $sum: 1 },
        voluntaryResignations: {
          $sum: { $cond: [{ $eq: ['$resignationType', 'voluntary'] }, 1, 0] }
        },
        involuntaryResignations: {
          $sum: { $cond: [{ $eq: ['$resignationType', 'involuntary'] }, 1, 0] }
        },
        resignationsByReason: {
          $push: {
            reason: '$resignationReason',
            type: '$resignationType'
          }
        },
        avgNoticePeriodCompliance: {
          $avg: {
            $multiply: [
              { $divide: ['$noticePeriod.served', '$noticePeriod.required'] },
              100
            ]
          }
        }
      }
    }
  ]);
};

// Instance method to accept resignation
resignationSchema.methods.accept = function(acceptedBy, comments = '') {
  this.status = 'accepted';
  this.approvalWorkflow.push({
    approver: acceptedBy,
    approverRole: 'hr_manager',
    approvalDate: new Date(),
    status: 'approved',
    comments: comments
  });
  return this.save();
};

// Instance method to reject resignation
resignationSchema.methods.reject = function(rejectedBy, reason) {
  this.status = 'rejected';
  this.approvalWorkflow.push({
    approver: rejectedBy,
    approverRole: 'hr_manager',
    approvalDate: new Date(),
    status: 'rejected',
    comments: reason
  });
  return this.save();
};

// Instance method to start notice period
resignationSchema.methods.startNoticePeriod = function() {
  this.status = 'notice_period';
  return this.save();
};

// Instance method to complete resignation
resignationSchema.methods.complete = function(completedBy, finalDate) {
  this.status = 'completed';
  this.actualLastWorkingDate = finalDate || this.intendedLastWorkingDate;
  this.updatedBy = completedBy;
  return this.save();
};

// Instance method to calculate settlement amount
resignationSchema.methods.calculateSettlement = function() {
  let totalAmount = 0;
  
  // Add final salary
  if (this.financialSettlement?.finalSalary?.amount) {
    totalAmount += this.financialSettlement.finalSalary.amount;
  }
  
  // Add leave encashment
  if (this.financialSettlement?.leaveEncashment?.amount) {
    totalAmount += this.financialSettlement.leaveEncashment.amount;
  }
  
  // Add bonus
  if (this.financialSettlement?.bonus?.amount) {
    totalAmount += this.financialSettlement.bonus.amount;
  }
  
  // Add other dues
  if (this.financialSettlement?.otherDues?.length) {
    totalAmount += this.financialSettlement.otherDues.reduce((sum, due) => sum + (due.amount || 0), 0);
  }
  
  // Subtract deductions
  if (this.financialSettlement?.deductions?.length) {
    totalAmount -= this.financialSettlement.deductions.reduce((sum, deduction) => sum + (deduction.amount || 0), 0);
  }
  
  this.financialSettlement = this.financialSettlement || {};
  this.financialSettlement.finalSettlementAmount = totalAmount;
  
  return totalAmount;
};

module.exports = mongoose.model('Resignation', resignationSchema);
