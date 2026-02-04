const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  // Basic Company Information
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  registrationNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  
  // Contact Information
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  website: {
    type: String,
    trim: true,
  },
  
  // Address Information
  address: {
    street: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    postalCode: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
  },
  
  // Business Information
  industry: {
    type: String,
    required: true,
    trim: true,
  },
  companySize: {
    type: String,
    required: true,
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
  },
  description: {
    type: String,
    trim: true,
  },
  logoUrl: {
    type: String,
    trim: true,
  },
  color: {
    type: String,
    required: true,
    trim: true,
    default: '#3B82F6', // Default blue color
    validate: {
      validator: function(v) {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
      },
      message: 'Color must be a valid hex color code (e.g., #3B82F6 or #FFF)'
    }
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved', // Manually created companies are approved by default
  },
  
  // Free trial related fields
  sourceRegistration: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HRRegistration',
    default: null, // null for manually created companies
  },
  foundedYear: {
    type: Number,
    min: [1800, 'Founded year must be after 1800'],
    max: [new Date().getFullYear(), 'Founded year cannot be in the future'],
  },
  employees: {
    type: Number,
    min: [1, 'Number of employees must be at least 1'],
    max: [1000000, 'Number of employees cannot exceed 1,000,000'],
  },
  
  // Approval tracking
  approvalNotes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Approval notes cannot exceed 1000 characters'],
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SystemAdmin',
    default: null,
  },
  approvedAt: {
    type: Date,
    default: null,
  },
  
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SystemAdmin',
    required: function() {
      // Required only if not from a registration
      return !this.sourceRegistration;
    },
  },
  
}, {
  timestamps: true,
});

// Create indexes for better performance
companySchema.index({ name: 1 }, { unique: true });
companySchema.index({ registrationNumber: 1 }, { unique: true });
companySchema.index({ email: 1 });
companySchema.index({ status: 1 });
companySchema.index({ isActive: 1 });
companySchema.index({ industry: 1 });
companySchema.index({ companySize: 1 });
companySchema.index({ sourceRegistration: 1 }, { sparse: true });
companySchema.index({ createdBy: 1 });
companySchema.index({ approvedBy: 1 }, { sparse: true });
companySchema.index({ createdAt: -1 });

// Compound indexes for common queries
companySchema.index({ status: 1, isActive: 1 });
companySchema.index({ industry: 1, status: 1 });
companySchema.index({ status: 1, createdAt: -1 });

// Text index for search functionality
companySchema.index({ 
  name: 'text', 
  email: 'text', 
  registrationNumber: 'text', 
  industry: 'text',
  'address.city': 'text',
  'address.state': 'text',
  'address.country': 'text'
});

module.exports = mongoose.model('Company', companySchema); 