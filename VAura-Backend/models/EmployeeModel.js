const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  // Basic Personal Information
  initials: {
    type: String,
    trim: true,
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  middleName: {
    type: String,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  preferredName: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  dateOfBirth: {
    type: Date,
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer-not-to-say'],
  },
  maritalStatus: {
    type: String,
    enum: ['single', 'married', 'divorced', 'widowed'],
  },
  nationality: {
    type: String,
    trim: true,
  },
  religion: {
    type: String,
    trim: true,
  },
  race: {
    type: String,
    trim: true,
  },
  nic: {
    type: String,
    trim: true,
  },
  
  // Employee Identification
  employeeId: {
    type: String,
    unique: true,
    sparse: true, // Allow multiple null values
  },
  employeeNumber: {
    type: String,
    unique: true,
    sparse: true, // This allows multiple null values
  },
  
  // Employment Information
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  department: {
    type: String, // Changed to string to use static departments
    trim: true,
  },
  position: {
    type: String,
    required: true,
    trim: true,
  },
  jobTitle: {
    type: String,
    trim: true,
  },
  jobCategory: {
    type: String,
    enum: ['Technical', 'Non-Technical', 'Management', 'Manager', 'Consultant', 'Lead', 'Sales', 'Marketing', 'Finance', 'Operations', 'Human Resources', 'Customer Service', 'Administration', 'Other'],
    trim: true,
  },
  employmentType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'temporary', 'intern'],
    default: 'full-time',
  },
  hireDate: {
    type: Date,
    required: true,
  },
  terminationDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'terminated', 'on-leave', 'suspended', 'resigned'],
    default: 'active',
  },
  
  // Job Details
  reportingManager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
  },
  reportsTo: {
    type: String,
    trim: true,
  },
  managerLevel: {
    type: String,
    enum: ['Team Lead', 'Senior Manager', 'Manager', 'Assistant Manager', 'Individual Contributor'],
    default: 'Individual Contributor',
  },
  shift: {
    type: String,
    enum: ['day', 'night', 'morning', 'evening', 'rotating', 'flexible'],
    default: 'day',
  },
  startingSalary: {
    baseSalary: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
  },
  currentSalary: {
    baseSalary: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
  },
  
  // Address Information
  address: {
    street: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    zipCode: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
    },
  },
  
  // Emergency Contact
  emergencyContact: {
    name: {
      type: String,
      trim: true,
    },
    relationship: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
  },
  
  // Bank Information
  bankInfo: {
    bankName: {
      type: String,
      trim: true,
    },
    branchName: {
      type: String,
      trim: true,
    },
    accountNumber: {
      type: String,
      trim: true,
    },
    accountHolderName: {
      type: String,
      trim: true,
    },
    routingNumber: {
      type: String,
      trim: true,
    },
    accountType: {
      type: String,
      enum: ['checking', 'savings'],
    },
    attachment: {
      fileName: {
        type: String,
        trim: true,
      },
      fileUrl: {
        type: String,
        trim: true,
      },
      fileSize: {
        type: Number,
      },
      uploadDate: {
        type: Date,
        default: Date.now,
      },
      notes: {
        type: String,
        trim: true,
      },
    },
  },
  
  // Salary and Benefits
  salary: {
    baseSalary: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    payFrequency: {
      type: String,
      enum: ['weekly', 'bi-weekly', 'monthly', 'annual'],
      default: 'monthly',
    },
  },
  
  // Tax and Social Security Information
  tin: {
    type: String,
    trim: true,
  },
  etf: {
    type: String,
    trim: true,
  },
  epf: {
    type: String,
    trim: true,
  },
  
  benefits: {
    healthInsurance: {
      type: Boolean,
      default: false,
    },
    dentalInsurance: {
      type: Boolean,
      default: false,
    },
    visionInsurance: {
      type: Boolean,
      default: false,
    },
    lifeInsurance: {
      type: Boolean,
      default: false,
    },
    retirementPlan: {
      type: Boolean,
      default: false,
    },
    paidTimeOff: {
      type: Boolean,
      default: true,
    },
    disabilityInsurance: {
      type: Boolean,
      default: false,
    },
    accidentInsurance: {
      type: Boolean,
      default: false,
    },
    criticalIllnessInsurance: {
      type: Boolean,
      default: false,
    },
    maternityLeave: {
      type: Boolean,
      default: false,
    },
    paternityLeave: {
      type: Boolean,
      default: false,
    },
    sickLeave: {
      type: Boolean,
      default: false,
    },
    vacationDays: {
      type: Boolean,
      default: false,
    },
    personalDays: {
      type: Boolean,
      default: false,
    },
    bereavementLeave: {
      type: Boolean,
      default: false,
    },
    educationAssistance: {
      type: Boolean,
      default: false,
    },
    trainingPrograms: {
      type: Boolean,
      default: false,
    },
    gymMembership: {
      type: Boolean,
      default: false,
    },
    mealAllowance: {
      type: Boolean,
      default: false,
    },
    transportationAllowance: {
      type: Boolean,
      default: false,
    },
    phoneAllowance: {
      type: Boolean,
      default: false,
    },
    internetAllowance: {
      type: Boolean,
      default: false,
    },
    homeOfficeAllowance: {
      type: Boolean,
      default: false,
    },
    professionalDevelopment: {
      type: Boolean,
      default: false,
    },
    conferenceAttendance: {
      type: Boolean,
      default: false,
    },
    certificationReimbursement: {
      type: Boolean,
      default: false,
    },
    stockOptions: {
      type: Boolean,
      default: false,
    },
    performanceBonus: {
      type: Boolean,
      default: false,
    },
    profitSharing: {
      type: Boolean,
      default: false,
    },
    flexibleWorkHours: {
      type: Boolean,
      default: false,
    },
    remoteWork: {
      type: Boolean,
      default: false,
    },
    compressedWorkWeek: {
      type: Boolean,
      default: false,
    },
    jobSharing: {
      type: Boolean,
      default: false,
    },
    sabbatical: {
      type: Boolean,
      default: false,
    },
    volunteerTime: {
      type: Boolean,
      default: false,
    },
    wellnessProgram: {
      type: Boolean,
      default: false,
    },
    employeeAssistanceProgram: {
      type: Boolean,
      default: false,
    },
    childcareAssistance: {
      type: Boolean,
      default: false,
    },
    eldercareAssistance: {
      type: Boolean,
      default: false,
    },
    petInsurance: {
      type: Boolean,
      default: false,
    },
    legalAssistance: {
      type: Boolean,
      default: false,
    },
    financialPlanning: {
      type: Boolean,
      default: false,
    },
    taxPreparation: {
      type: Boolean,
      default: false,
    },
    identityTheftProtection: {
      type: Boolean,
      default: false,
    },
    travelInsurance: {
      type: Boolean,
      default: false,
    },
    internationalAssignment: {
      type: Boolean,
      default: false,
    },
    relocationAssistance: {
      type: Boolean,
      default: false,
    },
    housingAllowance: {
      type: Boolean,
      default: false,
    },
    costOfLivingAdjustment: {
      type: Boolean,
      default: false,
    },
  },
  
  // Additional Information
  skills: [{
    name: {
      type: String,
      trim: true,
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'beginner',
    },
  }],
  certifications: [{
    name: {
      type: String,
      trim: true,
    },
    issuer: {
      type: String,
      trim: true,
    },
    issueDate: {
      type: String, // Changed to String to match frontend date input
    },
    expiryDate: {
      type: String, // Changed to String to match frontend date input
    },
    credentialId: {
      type: String,
      trim: true,
    },
  }],
  
  // Languages
  languages: [{
    name: {
      type: String,
      trim: true,
    },
    proficiency: {
      type: String,
      enum: ['basic', 'conversational', 'fluent', 'native'],
      default: 'basic',
    },
  }],
  
  // Work Experience
  workExperience: [{
    company: {
      type: String,
      trim: true,
    },
    position: {
      type: String,
      trim: true,
    },
    startDate: {
      type: String,
    },
    endDate: {
      type: String,
    },
    current: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
  }],
  
  // Education
  education: [{
    institution: {
      type: String,
      trim: true,
    },
    degree: {
      type: String,
      trim: true,
    },
    fieldOfStudy: {
      type: String,
      trim: true,
    },
    startDate: {
      type: String,
    },
    endDate: {
      type: String,
    },
    current: {
      type: Boolean,
      default: false,
    },
    grade: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  }],
  
  // Additional Employee Details
  probationEndDate: {
    type: String,
  },
  contractType: {
    type: String,
    enum: ['permanent', 'contract', 'temporary', 'intern', 'consultant'],
    default: 'permanent',
  },
  workLocation: {
    type: String,
    trim: true,
  },
  shiftPattern: {
    type: String,
    enum: ['day_shift', 'evening_shift', 'night_shift', 'rotating', 'flexible'],
    default: 'day_shift',
  },
  visaStatus: {
    type: String,
    enum: ['citizen', 'permanent_resident', 'work_visa', 'student_visa', 'dependent_visa', 'refugee', 'other'],
  },
  emergencyContactSecondary: {
    name: {
      type: String,
      trim: true,
    },
    relationship: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
  },
  
  // Additional Notes
  notes: {
    type: String,
    trim: true,
  },
  
  // Documents
  documents: {
    // Onboarding Documents
    appointmentLetter: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    offerLetter: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    policeReport: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    personalDetailForm: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    bCard: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    idPhoto: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    
    // Standard Documents
    resume: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    idProof: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    addressProof: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    educationCertificates: [{
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    }],
    experienceCertificates: [{
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    }],
    medicalCertificate: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    backgroundCheck: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    contract: {
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
    },
    
    // Payroll Documents
    paySlips: [{
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      month: String,
      year: Number,
      notes: String,
    }],
    salaryZipFiles: [{
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      period: String,
      notes: String,
    }],
    
    // Onboarding/Offboarding Documents
    onboardingDocuments: [{
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
      documentType: String,
    }],
    offboardingDocuments: [{
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
      documentType: String,
    }],
    
    // Other Documents
    other: [{
      fileName: String,
      fileUrl: String,
      uploadDate: Date,
      notes: String,
      documentType: String,
    }]
  },
  
  // Work Schedule
  workSchedule: {
    startTime: {
      type: String,
      default: '09:00',
    },
    endTime: {
      type: String,
      default: '17:00',
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
    workDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      default: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    }],
  },
  
  // Performance and Reviews
  performance: {
    lastReviewDate: {
      type: Date,
    },
    nextReviewDate: {
      type: Date,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    notes: {
      type: String,
      trim: true,
    },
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

// Indexes for search functionality
employeeSchema.index({ 
  firstName: 'text', 
  lastName: 'text',
  email: 'text',
  employeeId: 'text',
  position: 'text',
  nationality: 'text',
  company: 1,
  department: 1,
  status: 1,
  maritalStatus: 1,
  gender: 1
});

// Compound index for unique employee ID within company
employeeSchema.index({ 
  employeeId: 1, 
  company: 1 
}, { 
  unique: true 
});

// Virtual for full name
employeeSchema.virtual('fullName').get(function() {
  const parts = [this.firstName];
  if (this.middleName) {
    parts.push(this.middleName);
  }
  parts.push(this.lastName);
  return parts.join(' ');
});

// Virtual for employee age
employeeSchema.virtual('age').get(function() {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Virtual for years of service
employeeSchema.virtual('yearsOfService').get(function() {
  if (!this.hireDate) return 0;
  const today = new Date();
  const hireDate = new Date(this.hireDate);
  let years = today.getFullYear() - hireDate.getFullYear();
  const monthDiff = today.getMonth() - hireDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < hireDate.getDate())) {
    years--;
  }
  
  return years;
});

// Pre-save middleware to generate employee ID if not provided
employeeSchema.pre('save', async function(next) {
  // Generate employee number if not provided
  if (!this.employeeNumber) {
    const count = await this.constructor.countDocuments();
    this.employeeNumber = `EMP${(count + 1).toString().padStart(6, '0')}`;
  }
  
  // Check if email already exists
  if (this.isModified('email')) {
    const existingEmployee = await this.constructor.findOne({ 
      email: this.email,
      _id: { $ne: this._id }
    });
    
    if (existingEmployee) {
      throw new Error('Employee with this email already exists');
    }
  }
  
  // Check if employeeId already exists (if provided)
  if (this.employeeId && this.isModified('employeeId')) {
    const existingEmployee = await this.constructor.findOne({ 
      employeeId: this.employeeId,
      _id: { $ne: this._id }
    });
    
    if (existingEmployee) {
      throw new Error('Employee with this ID already exists');
    }
  }
  
  next();
});

// Pre-remove middleware to handle related data
employeeSchema.pre('remove', async function(next) {
  // Remove employee from department
  if (this.department) {
    await this.constructor.db.collection('departments').updateOne(
      { _id: this.department },
      { $pull: { employees: this._id } }
    );
  }
  
  next();
});

// Static method to get employees by company
employeeSchema.statics.getByCompany = function(companyId, filters = {}) {
  const query = { company: companyId, ...filters };
  return this.find(query)
    .populate('company', 'name industry color')
    .populate('reportingManager', 'firstName lastName position employeeId')
    .populate('createdBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
};

// Static method to get employees by department
employeeSchema.statics.getByDepartment = function(departmentId) {
  return this.find({ department: departmentId, status: 'active' })
    .populate('company', 'name industry');
};

// Static method to get employee statistics
employeeSchema.statics.getStatistics = function(companyId = null) {
  const match = companyId ? { company: companyId } : {};
  
  return this.aggregate([
    { $match: { ...match, status: 'active' } },
    {
      $group: {
        _id: null,
        totalEmployees: { $sum: 1 },
        avgSalary: { $avg: '$salary.baseSalary' },
        totalSalary: { $sum: '$salary.baseSalary' },
        employeesByDepartment: {
          $push: {
            department: '$department',
            position: '$position',
            salary: '$salary.baseSalary'
          }
        },
        employeesByStatus: {
          $push: {
            status: '$status',
            count: 1
          }
        }
      }
    }
  ]);
};

// Instance method to update employee status
employeeSchema.methods.updateStatus = function(newStatus) {
  this.status = newStatus;
  if (newStatus === 'terminated' || newStatus === 'resigned') {
    this.terminationDate = new Date();
  }
  return this.save();
};

// Instance method to add document
employeeSchema.methods.addDocument = function(documentData) {
  this.documents.push(documentData);
  return this.save();
};

// Instance method to remove document
employeeSchema.methods.removeDocument = function(documentId) {
  this.documents = this.documents.filter(doc => doc._id.toString() !== documentId.toString());
  return this.save();
};

module.exports = mongoose.model('Employee', employeeSchema); 