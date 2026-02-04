const mongoose = require('mongoose');

const warningHistorySchema = new mongoose.Schema({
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
  
  // Warning Details
  warningType: {
    type: String,
    enum: ['verbal', 'written', 'final', 'suspension'],
    required: true,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
  },
  category: {
    type: String,
    enum: [
      'attendance',
      'performance',
      'conduct',
      'policy_violation',
      'safety',
      'harassment',
      'insubordination',
      'other'
    ],
    required: true,
  },
  
  // Incident Information
  incidentDate: {
    type: Date,
    required: true,
  },
  warningDate: {
    type: Date,
    required: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  consequences: {
    type: String,
    trim: true,
  },
  improvementPlan: {
    type: String,
    trim: true,
  },
  reviewDate: {
    type: Date,
  },
  
  // Employee Response
  employeeAcknowledged: {
    type: Boolean,
    default: false,
  },
  employeeResponse: {
    type: String,
    trim: true,
  },
  employeeSignature: {
    fileName: String,
    fileUrl: String,
    signedDate: Date,
  },
  
  // Documents
  warningLetter: {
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
  
  // Witnesses
  witnesses: [{
    name: {
      type: String,
      trim: true,
    },
    position: {
      type: String,
      trim: true,
    },
    statement: {
      type: String,
      trim: true,
    }
  }],
  
  // Follow-up Actions
  followUpRequired: {
    type: Boolean,
    default: false,
  },
  followUpDate: {
    type: Date,
  },
  followUpNotes: {
    type: String,
    trim: true,
  },
  followUpCompleted: {
    type: Boolean,
    default: false,
  },
  
  // Status and Resolution
  status: {
    type: String,
    enum: ['active', 'resolved', 'escalated', 'dismissed'],
    default: 'active',
  },
  resolutionDate: {
    type: Date,
  },
  resolutionNotes: {
    type: String,
    trim: true,
  },
  
  // Approval Information
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HR',
    required: true,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HR',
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
warningHistorySchema.index({ employee: 1, warningDate: -1 });
warningHistorySchema.index({ company: 1, warningDate: -1 });
warningHistorySchema.index({ status: 1, severity: 1 });
warningHistorySchema.index({ warningType: 1, category: 1 });

// Virtual for warning level (based on count)
warningHistorySchema.virtual('warningLevel').get(function() {
  // This would be calculated based on employee's total warnings
  // Implementation would require aggregation
  return 'first'; // placeholder
});

// Pre-save middleware to set default dates
warningHistorySchema.pre('save', function(next) {
  if (!this.warningDate) {
    this.warningDate = new Date();
  }
  
  if (!this.incidentDate) {
    this.incidentDate = this.warningDate;
  }
  
  next();
});

// Static method to get warnings for employee
warningHistorySchema.statics.getByEmployee = function(employeeId, status = null) {
  const match = { employee: employeeId };
  if (status) match.status = status;
  
  return this.find(match)
    .populate('issuedBy', 'firstName lastName email')
    .populate('approvedBy', 'firstName lastName email')
    .populate('createdBy', 'firstName lastName email')
    .sort({ warningDate: -1 });
};

// Static method to get active warnings count for employee
warningHistorySchema.statics.getActiveWarningsCount = function(employeeId) {
  return this.countDocuments({ 
    employee: employeeId, 
    status: 'active' 
  });
};

// Static method to get warning statistics
warningHistorySchema.statics.getStatistics = function(companyId = null) {
  const match = companyId ? { company: companyId } : {};
  
  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalWarnings: { $sum: 1 },
        activeWarnings: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        warningsByType: {
          $push: {
            type: '$warningType',
            severity: '$severity',
            category: '$category'
          }
        }
      }
    }
  ]);
};

// Instance method to acknowledge warning
warningHistorySchema.methods.acknowledge = function(employeeResponse = '') {
  this.employeeAcknowledged = true;
  this.employeeResponse = employeeResponse;
  return this.save();
};

// Instance method to resolve warning
warningHistorySchema.methods.resolve = function(resolutionNotes = '') {
  this.status = 'resolved';
  this.resolutionDate = new Date();
  this.resolutionNotes = resolutionNotes;
  return this.save();
};

module.exports = mongoose.model('WarningHistory', warningHistorySchema);
