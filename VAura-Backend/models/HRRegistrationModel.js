const mongoose = require('mongoose');
const config = require('../config/config');

const HRRegistrationSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email'
    ]
  },
  password: {
    type: String,
    required: false, // Optional for free trial registrations
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false // Don't include password in queries by default
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    maxlength: [20, 'Phone number cannot exceed 20 characters']
  },
  // Company details for free trial registration
  companies: [{
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters']
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      trim: true,
      maxlength: [100, 'Industry cannot exceed 100 characters']
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    foundedYear: {
      type: Number,
      min: [1800, 'Founded year must be after 1800'],
      max: [new Date().getFullYear(), 'Founded year cannot be in the future']
    },
    employees: {
      type: Number,
      required: [true, 'Number of employees is required'],
      min: [1, 'Number of employees must be at least 1'],
      max: [1000000, 'Number of employees cannot exceed 1,000,000']
    }
  }],
  // Registration status and approval
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending'
  },
  approvalNotes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Approval notes cannot exceed 1000 characters']
  },
  approvedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'SystemAdmin',
    default: null
  },
  approvedAt: {
    type: Date,
    default: null
  },
  // Legacy fields for existing system
  department: {
    type: String,
    trim: true,
    maxlength: [100, 'Department cannot exceed 100 characters']
  },
  position: {
    type: String,
    trim: true,
    maxlength: [100, 'Position cannot exceed 100 characters']
  },
  employeeId: {
    type: String,
    trim: true,
    maxlength: [20, 'Employee ID cannot exceed 20 characters']
  },
  permissions: {
    canViewAllEmployees: {
      type: Boolean,
      default: true
    },
    canManageEmployees: {
      type: Boolean,
      default: true
    },
    canViewReports: {
      type: Boolean,
      default: true
    },
    canManageAttendance: {
      type: Boolean,
      default: true
    },
    canManageLeave: {
      type: Boolean,
      default: true
    }
  },
  registrationToken: {
    type: String,
    unique: true,
    sparse: true // Allow null values
  },
  registrationTokenExpiry: {
    type: Date,
    default: null
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  hrId: {
    type: mongoose.Schema.ObjectId,
    ref: 'HR',
    default: null
  },
  registeredAt: {
    type: Date,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'SystemAdmin',
    default: null // Can be null for free trial registrations
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  // Pre-assigned companies (before approval)
  assignedCompanies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  }],
  
  assignmentNotes: {
    type: String
  },
  
  assignedAt: {
    type: Date
  },
  
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SystemAdmin'
  }
});

// Create indexes for better performance
HRRegistrationSchema.index({ email: 1 });
HRRegistrationSchema.index({ status: 1 });
HRRegistrationSchema.index({ registrationToken: 1 }, { sparse: true, unique: true });
HRRegistrationSchema.index({ createdAt: -1 });

// Update the updatedAt field before saving
HRRegistrationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Check if token is expired
HRRegistrationSchema.methods.isTokenExpired = function() {
  if (!this.registrationTokenExpiry) return false;
  return new Date() > this.registrationTokenExpiry;
};

// Get days remaining until expiry
HRRegistrationSchema.methods.getDaysUntilExpiry = function() {
  if (!this.registrationTokenExpiry) return null;
  const now = new Date();
  const expiry = new Date(this.registrationTokenExpiry);
  const diffTime = expiry - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

// Virtual for full name
HRRegistrationSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for registration link
HRRegistrationSchema.virtual('registrationLink').get(function() {
  if (!this.registrationToken) return null;
  return `${config.FRONTEND_URL}/hr/register/${this.registrationToken}`;
});

// Ensure virtual fields are serialized
HRRegistrationSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('HRRegistration', HRRegistrationSchema); 