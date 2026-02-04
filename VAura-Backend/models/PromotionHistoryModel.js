const mongoose = require('mongoose');

const promotionHistorySchema = new mongoose.Schema({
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
  
  // Previous Position Information
  previousPosition: {
    type: String,
    required: true,
    trim: true,
  },
  previousJobTitle: {
    type: String,
    trim: true,
  },
  previousDepartment: {
    type: String,
    trim: true,
  },
  previousSalary: {
    baseSalary: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'USD',
    }
  },
  
  // New Position Information
  newPosition: {
    type: String,
    required: true,
    trim: true,
  },
  newJobTitle: {
    type: String,
    trim: true,
  },
  newDepartment: {
    type: String,
    trim: true,
  },
  newSalary: {
    baseSalary: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'USD',
    }
  },
  
  // Promotion Details
  promotionDate: {
    type: Date,
    required: true,
  },
  effectiveDate: {
    type: Date,
    required: true,
  },
  promotionType: {
    type: String,
    enum: ['vertical', 'lateral', 'diagonal'],
    default: 'vertical',
  },
  reason: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  
  // Documents
  promotionLetter: {
    fileName: String,
    fileUrl: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    }
  },
  
  // Approval Information
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HR',
    required: true,
  },
  approvedDate: {
    type: Date,
    default: Date.now,
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'approved',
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
promotionHistorySchema.index({ employee: 1, promotionDate: -1 });
promotionHistorySchema.index({ company: 1, promotionDate: -1 });
promotionHistorySchema.index({ status: 1 });

// Include virtuals in JSON output
promotionHistorySchema.set('toJSON', { virtuals: true });
promotionHistorySchema.set('toObject', { virtuals: true });

// Virtual for salary increase percentage
promotionHistorySchema.virtual('salaryIncreasePercentage').get(function() {
  if (!this.previousSalary?.baseSalary || !this.newSalary?.baseSalary) return 0;
  if (this.previousSalary.baseSalary === 0) return 0;
  
  const increase = this.newSalary.baseSalary - this.previousSalary.baseSalary;
  const percentage = (increase / this.previousSalary.baseSalary) * 100;
  
  // Handle NaN and Infinity cases
  if (isNaN(percentage) || !isFinite(percentage)) return 0;
  
  return parseFloat(percentage.toFixed(2));
});

// Virtual for salary increase amount
promotionHistorySchema.virtual('salaryIncreaseAmount').get(function() {
  if (!this.previousSalary?.baseSalary || !this.newSalary?.baseSalary) return 0;
  
  return this.newSalary.baseSalary - this.previousSalary.baseSalary;
});

// Static method to get promotion history for employee
promotionHistorySchema.statics.getByEmployee = function(employeeId) {
  return this.find({ employee: employeeId })
    .populate('approvedBy', 'firstName lastName email')
    .populate('createdBy', 'firstName lastName email')
    .sort({ promotionDate: -1 });
};

// Static method to get promotion statistics
promotionHistorySchema.statics.getStatistics = function(companyId = null) {
  const match = companyId ? { company: companyId } : {};
  
  return this.aggregate([
    { $match: { ...match, status: 'approved' } },
    {
      $group: {
        _id: null,
        totalPromotions: { $sum: 1 },
        avgSalaryIncrease: { 
          $avg: { 
            $subtract: ['$newSalary.baseSalary', '$previousSalary.baseSalary'] 
          } 
        },
        promotionsByType: {
          $push: {
            type: '$promotionType',
            count: 1
          }
        }
      }
    }
  ]);
};

module.exports = mongoose.model('PromotionHistory', promotionHistorySchema);
