const mongoose = require('mongoose');

const transferHistorySchema = new mongoose.Schema({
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
  
  // Transfer Type
  transferType: {
    type: String,
    enum: ['department', 'location', 'company', 'temporary', 'permanent'],
    required: true,
  },
  
  // Previous Information
  previousDetails: {
    department: {
      type: String,
      trim: true,
    },
    position: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
    workSchedule: {
      startTime: String,
      endTime: String,
      workDays: [String],
    }
  },
  
  // New Information
  newDetails: {
    department: {
      type: String,
      trim: true,
    },
    position: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
    workSchedule: {
      startTime: String,
      endTime: String,
      workDays: [String],
    }
  },
  
  // Transfer Details
  requestDate: {
    type: Date,
    required: true,
  },
  effectiveDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date, // For temporary transfers
  },
  reason: {
    type: String,
    required: true,
    trim: true,
  },
  businessJustification: {
    type: String,
    trim: true,
  },
  
  // Employee Preferences
  isVoluntary: {
    type: Boolean,
    default: true,
  },
  employeeConsent: {
    type: Boolean,
    default: false,
  },
  employeeComments: {
    type: String,
    trim: true,
  },
  
  // Salary and Benefits Impact
  salaryChange: {
    previousSalary: {
      baseSalary: Number,
      currency: String,
    },
    newSalary: {
      baseSalary: Number,
      currency: String,
    },
    salaryChangeReason: String,
  },
  benefitsImpact: {
    description: String,
    effectiveDate: Date,
  },
  
  // Documents
  transferLetter: {
    fileName: String,
    fileUrl: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    }
  },
  employeeAgreement: {
    fileName: String,
    fileUrl: String,
    signedDate: Date,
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
  
  // Handover Process
  handoverRequired: {
    type: Boolean,
    default: false,
  },
  handoverCompleted: {
    type: Boolean,
    default: false,
  },
  handoverDate: {
    type: Date,
  },
  handoverNotes: {
    type: String,
    trim: true,
  },
  handoverDocuments: [{
    fileName: String,
    fileUrl: String,
    description: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    }
  }],
  
  // Training Requirements
  trainingRequired: {
    type: Boolean,
    default: false,
  },
  trainingCompleted: {
    type: Boolean,
    default: false,
  },
  trainingDetails: {
    description: String,
    startDate: Date,
    endDate: Date,
    trainer: String,
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    }
  },
  
  // Status and Approval
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'in_progress', 'completed', 'cancelled'],
    default: 'pending',
  },
  approvalWorkflow: [{
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HR',
    },
    approvalDate: Date,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    comments: String,
  }],
  
  // Completion and Review
  completionDate: {
    type: Date,
  },
  reviewRequired: {
    type: Boolean,
    default: false,
  },
  reviewDate: {
    type: Date,
  },
  reviewNotes: {
    type: String,
    trim: true,
  },
  
  // Metadata
  requestedBy: {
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
transferHistorySchema.index({ employee: 1, effectiveDate: -1 });
transferHistorySchema.index({ company: 1, effectiveDate: -1 });
transferHistorySchema.index({ status: 1, transferType: 1 });
transferHistorySchema.index({ 'previousDetails.department': 1, 'newDetails.department': 1 });

// Virtual for transfer duration (for temporary transfers)
transferHistorySchema.virtual('transferDuration').get(function() {
  if (!this.endDate || !this.effectiveDate) return null;
  
  const durationMs = this.endDate - this.effectiveDate;
  const durationDays = Math.ceil(durationMs / (1000 * 60 * 60 * 24));
  
  return durationDays;
});

// Virtual for is active transfer
transferHistorySchema.virtual('isActive').get(function() {
  const now = new Date();
  const isEffective = this.effectiveDate <= now;
  const isNotEnded = !this.endDate || this.endDate > now;
  const isValidStatus = ['approved', 'in_progress', 'completed'].includes(this.status);
  
  return isEffective && isNotEnded && isValidStatus;
});

// Pre-save middleware
transferHistorySchema.pre('save', function(next) {
  if (!this.requestDate) {
    this.requestDate = new Date();
  }
  
  // If transfer is completed, set completion date
  if (this.status === 'completed' && !this.completionDate) {
    this.completionDate = new Date();
  }
  
  next();
});

// Static method to get transfers for employee
transferHistorySchema.statics.getByEmployee = function(employeeId, status = null) {
  const match = { employee: employeeId };
  if (status) match.status = status;
  
  return this.find(match)
    .populate('previousDetails.manager', 'firstName lastName position')
    .populate('newDetails.manager', 'firstName lastName position')
    .populate('requestedBy', 'firstName lastName email')
    .populate('createdBy', 'firstName lastName email')
    .sort({ effectiveDate: -1 });
};

// Static method to get pending transfers requiring approval
transferHistorySchema.statics.getPendingApprovals = function(approverId) {
  return this.find({
    'approvalWorkflow.approver': approverId,
    'approvalWorkflow.status': 'pending',
    status: 'pending'
  })
    .populate('employee', 'firstName lastName employeeId position')
    .populate('requestedBy', 'firstName lastName email')
    .sort({ requestDate: 1 });
};

// Static method to get transfer statistics
transferHistorySchema.statics.getStatistics = function(companyId = null) {
  const match = companyId ? { company: companyId } : {};
  
  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalTransfers: { $sum: 1 },
        pendingTransfers: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        completedTransfers: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        transfersByType: {
          $push: {
            type: '$transferType',
            isVoluntary: '$isVoluntary'
          }
        }
      }
    }
  ]);
};

// Instance method to approve transfer
transferHistorySchema.methods.approve = function(approverId, comments = '') {
  const approvalIndex = this.approvalWorkflow.findIndex(
    approval => approval.approver.toString() === approverId.toString()
  );
  
  if (approvalIndex !== -1) {
    this.approvalWorkflow[approvalIndex].status = 'approved';
    this.approvalWorkflow[approvalIndex].approvalDate = new Date();
    this.approvalWorkflow[approvalIndex].comments = comments;
    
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

// Instance method to reject transfer
transferHistorySchema.methods.reject = function(approverId, comments) {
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

// Instance method to complete transfer
transferHistorySchema.methods.complete = function(completionNotes = '') {
  this.status = 'completed';
  this.completionDate = new Date();
  this.handoverCompleted = true;
  
  if (completionNotes) {
    this.handoverNotes = completionNotes;
  }
  
  return this.save();
};

module.exports = mongoose.model('TransferHistory', transferHistorySchema);
