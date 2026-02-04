const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/config');

const HRSchema = new mongoose.Schema({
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
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email'
    ]
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    maxlength: [20, 'Phone number cannot exceed 20 characters']
  },
  password: {
    type: String,
    required: function() {
      // Only required if the account is registered (completed setup)
      return this.isRegistered === true;
    },
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false // Don't include password in queries by default
  },
  department: {
    type: String,
    required: function() {
      // Only required if the account is registered (completed setup)
      return this.isRegistered === true;
    },
    trim: true,
    maxlength: [100, 'Department cannot exceed 100 characters']
  },
  position: {
    type: String,
    required: function() {
      // Only required if the account is registered (completed setup)
      return this.isRegistered === true;
    },
    trim: true,
    maxlength: [100, 'Position cannot exceed 100 characters']
  },
  employeeId: {
    type: String,
    required: function() {
      // Only required if the account is registered (completed setup)
      return this.isRegistered === true;
    },
    unique: true,
    trim: true,
    maxlength: [20, 'Employee ID cannot exceed 20 characters']
  },
  companies: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Company',
    required: true
  }],
  // HR Role - determines HR hierarchy
  hrRole: {
    type: String,
    enum: ['super_admin_hr', 'regular_hr'],
    default: 'regular_hr'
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
    },
    canManagePayroll: {
      type: Boolean,
      default: false
    },
    canViewPayroll: {
      type: Boolean,
      default: false
    },
    canManagePerformance: {
      type: Boolean,
      default: false
    },
    canViewPerformance: {
      type: Boolean,
      default: false
    },
    canManageRecruitment: {
      type: Boolean,
      default: false
    },
    canViewRecruitment: {
      type: Boolean,
      default: false
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isRegistered: {
    type: Boolean,
    default: false
  },
  registrationToken: {
    type: String,
    default: null
  },
  registrationTokenExpiry: {
    type: Date,
    default: null
  },
  passwordResetToken: {
    type: String,
    default: null
  },
  passwordResetTokenExpiry: {
    type: Date,
    default: null
  },
  lastPasswordChange: {
    type: Date
  },
  lastLogin: {
    type: Date,
    default: null
  },
  
  // Security fields for failed login attempts
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  accountLockoutUntil: {
    type: Date
  },
  lastLoginAttempt: {
    type: Date
  },
  
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'SystemAdmin',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes for better performance
HRSchema.index({ email: 1 }, { unique: true });
HRSchema.index({ employeeId: 1 }, { unique: true, sparse: true });
HRSchema.index({ companies: 1 });
HRSchema.index({ createdBy: 1 });
HRSchema.index({ hrRole: 1 });
HRSchema.index({ isActive: 1 });
HRSchema.index({ isRegistered: 1 });
HRSchema.index({ registrationToken: 1 }, { unique: true, sparse: true });
HRSchema.index({ passwordResetToken: 1 }, { unique: true, sparse: true });
HRSchema.index({ accountLockoutUntil: 1 }, { sparse: true });
HRSchema.index({ lastLogin: -1 });
// Compound indexes for common queries
HRSchema.index({ companies: 1, hrRole: 1 });
HRSchema.index({ isActive: 1, isRegistered: 1 });
HRSchema.index({ companies: 1, isActive: 1 });

// Update the updatedAt field before saving
HRSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Hash password before saving
HRSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(config.BCRYPT_SALT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
HRSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate JWT token
HRSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { 
      id: this._id, 
      email: this.email, 
      role: 'hr',
      hrRole: this.hrRole,
      companies: this.companies
    },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRE }
  );
};

// Generate registration token
HRSchema.methods.generateRegistrationToken = function() {
  const crypto = require('crypto');
  const token = crypto.randomBytes(32).toString('hex');
  
  this.registrationToken = token;
  this.registrationTokenExpiry = new Date(Date.now() + config.REGISTRATION_LINK_EXPIRY * 60 * 60 * 1000);
  
  return token;
};

// Generate password reset token
HRSchema.methods.generatePasswordResetToken = function() {
  const crypto = require('crypto');
  const token = crypto.randomBytes(32).toString('hex');
  
  this.passwordResetToken = token;
  this.passwordResetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry
  
  return token;
};

// Clear password reset token
HRSchema.methods.clearPasswordResetToken = function() {
  this.passwordResetToken = undefined;
  this.passwordResetTokenExpiry = undefined;
};

// Check if account is locked
HRSchema.methods.isAccountLocked = function() {
  return !!(this.accountLockoutUntil && this.accountLockoutUntil > new Date());
};

// Increment failed login attempts
HRSchema.methods.incrementFailedLoginAttempts = function() {
  const maxAttempts = 5;
  const lockoutDuration = 30 * 60 * 1000; // 30 minutes in milliseconds

  // Update last login attempt
  this.lastLoginAttempt = new Date();

  // If there's no previous failed attempts or the lockout period has expired
  if (!this.failedLoginAttempts || (this.accountLockoutUntil && this.accountLockoutUntil < new Date())) {
    this.failedLoginAttempts = 1;
    this.accountLockoutUntil = undefined;
    return;
  }

  // Increment failed attempts
  this.failedLoginAttempts += 1;

  // Lock account if max attempts reached
  if (this.failedLoginAttempts >= maxAttempts) {
    this.accountLockoutUntil = new Date(Date.now() + lockoutDuration);
  }
};

// Reset failed login attempts
HRSchema.methods.resetFailedLoginAttempts = function() {
  this.failedLoginAttempts = 0;
  this.accountLockoutUntil = undefined;
  this.lastLoginAttempt = new Date();
};

// Virtual for full name
HRSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtual fields are serialized
HRSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.password;
    delete ret.registrationToken;
    delete ret.passwordResetToken;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('HR', HRSchema); 