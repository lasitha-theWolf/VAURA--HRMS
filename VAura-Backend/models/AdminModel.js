const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config/config');

const SystemAdminSchema = new mongoose.Schema({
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
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false // Don't include password in queries by default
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
  // Password recovery fields
  passwordResetToken: {
    type: String,
    default: null
  },
  passwordResetTokenExpiry: {
    type: Date,
    default: null
  },
  passwordResetAttempts: {
    type: Number,
    default: 0
  },
  passwordResetLockoutUntil: {
    type: Date,
    default: null
  },
  // Security fields
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  accountLockoutUntil: {
    type: Date,
    default: null
  },
  lastLogin: {
    type: Date,
    default: null
  },
  lastPasswordChange: {
    type: Date,
    default: Date.now
  },
  // Two-factor authentication
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },
  twoFactorSecret: {
    type: String,
    default: null
  },
  // Account settings
  emailNotifications: {
    type: Boolean,
    default: true
  },
  securityAlerts: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'SystemAdmin',
    default: null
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

// Update the updatedAt field before saving
SystemAdminSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Hash password before saving
SystemAdminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(config.BCRYPT_SALT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
    this.lastPasswordChange = new Date();
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
SystemAdminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate JWT token
SystemAdminSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { 
      id: this._id, 
      email: this.email, 
      role: this.role 
    },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRE }
  );
};

// Generate registration token
SystemAdminSchema.methods.generateRegistrationToken = function() {
  const token = crypto.randomBytes(32).toString('hex');
  
  this.registrationToken = token;
  this.registrationTokenExpiry = new Date(Date.now() + config.REGISTRATION_LINK_EXPIRY * 60 * 60 * 1000);
  
  return token;
};

// Generate password reset token
SystemAdminSchema.methods.generatePasswordResetToken = function() {
  const token = crypto.randomBytes(32).toString('hex');
  
  this.passwordResetToken = token;
  this.passwordResetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  this.passwordResetAttempts = 0;
  
  return token;
};

// Clear password reset token
SystemAdminSchema.methods.clearPasswordResetToken = function() {
  this.passwordResetToken = null;
  this.passwordResetTokenExpiry = null;
  this.passwordResetAttempts = 0;
  this.passwordResetLockoutUntil = null;
};

// Increment failed login attempts
SystemAdminSchema.methods.incrementFailedLoginAttempts = function() {
  this.failedLoginAttempts += 1;
  
  // Lock account after 5 failed attempts for 30 minutes
  if (this.failedLoginAttempts >= 5) {
    this.accountLockoutUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
  }
};

// Reset failed login attempts
SystemAdminSchema.methods.resetFailedLoginAttempts = function() {
  this.failedLoginAttempts = 0;
  this.accountLockoutUntil = null;
};

// Check if account is locked
SystemAdminSchema.methods.isAccountLocked = function() {
  if (!this.accountLockoutUntil) return false;
  return new Date() < this.accountLockoutUntil;
};

// Virtual for full name
SystemAdminSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtual fields are serialized
SystemAdminSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.password;
    delete ret.registrationToken;
    delete ret.passwordResetToken;
    delete ret.twoFactorSecret;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('SystemAdmin', SystemAdminSchema); 