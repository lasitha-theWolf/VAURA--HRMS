const mongoose = require('mongoose');

const AdminRegistrationSchema = new mongoose.Schema({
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
  role: {
    type: String,
    enum: ['super_admin', 'admin'],
    default: 'admin'
  },
  registrationToken: {
    type: String,
    required: true,
    unique: true
  },
  registrationTokenExpiry: {
    type: Date,
    required: true
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  adminId: {
    type: mongoose.Schema.ObjectId,
    ref: 'SystemAdmin',
    default: null
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'SystemAdmin',
    required: true
  },
  registeredAt: {
    type: Date,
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
AdminRegistrationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for full name
AdminRegistrationSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Check if token is expired
AdminRegistrationSchema.methods.isTokenExpired = function() {
  return Date.now() > this.registrationTokenExpiry;
};

// Ensure virtual fields are serialized
AdminRegistrationSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    // Only hide the full token, but keep last 8 characters for reference
    if (ret.registrationToken) {
      ret.tokenPreview = ret.registrationToken.slice(-8);
    }
    delete ret.__v;
    return ret;
  }
});

// Method to get registration link (only for admin management)
AdminRegistrationSchema.methods.getRegistrationLink = function(frontendUrl) {
  return `${frontendUrl}/admin/register/${this.registrationToken}`;
};

module.exports = mongoose.model('AdminRegistration', AdminRegistrationSchema); 