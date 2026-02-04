# VAURA - Human Resource Management System

<div align="center">

![VAURA HRMS](https://img.shields.io/badge/VAURA-HRMS-blue?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-ISC-orange?style=for-the-badge)

**A comprehensive, modern HR management solution for businesses of all sizes**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Installation](#-installation) • [Documentation](#-documentation) • [API](#-api-endpoints)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [API Endpoints](#-api-endpoints)
- [Project Structure](#-project-structure)
- [Security](#-security)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

**VAURA** is a full-stack Human Resource Management System designed to streamline HR operations for modern businesses. Built with scalability, security, and user experience in mind, VAURA provides comprehensive tools for managing employees, attendance, payroll, performance reviews, recruitment, and more.

### Why VAURA?

- **Multi-tenant Architecture**: Support multiple companies with isolated data
- **Role-Based Access Control**: System Admin, HR, and Employee roles with granular permissions
- **Modern & Responsive**: Beautiful UI that works seamlessly across all devices
- **Secure & Compliant**: Industry-standard security with JWT authentication and encrypted data
- **Feature-Rich**: Complete HR lifecycle management from recruitment to offboarding
- **Cloud-Ready**: AWS S3 integration for document storage and AWS SES for email notifications

---

## ✨ Features

### 🔐 Multi-Level Authentication System
- **System Admin Portal**: Complete system control and multi-company management
- **HR Portal**: Company-specific HR operations and employee management
- **JWT-based Authentication**: Secure token-based authentication with auto-refresh
- **Registration System**: Token-based registration with email verification
- **Password Management**: Secure password reset and change functionality

### 👥 Employee Management
- **Complete Employee Lifecycle**: From onboarding to offboarding
- **Employee Directory**: Searchable, filterable employee database
- **Employee Profiles**: Comprehensive employee information management
- **Document Management**: Secure storage for employee documents (AWS S3)
  - Appointment letters, offer letters, ID documents
  - Education and experience certificates
  - Medical certificates, background checks
  - Payslips and salary documents
- **Employee History Tracking**:
  - Promotion history with salary increments
  - Transfer history across departments/locations
  - Salary revision tracking
  - Warning and disciplinary action records
  - Resignation and exit management

### 🏢 Company Management
- **Multi-Company Support**: Manage multiple companies from a single system
- **Company Profiles**: Custom branding with logo upload
- **Department Management**: Organize employees by departments
- **Company-Based Data Isolation**: Secure data segregation per company

### 📊 HR Operations
- **Attendance Management**: Track employee attendance and working hours
- **Leave Management**: Leave requests, approvals, and balance tracking
- **Payroll Processing**: Salary management and payroll processing
- **Performance Management**: Performance reviews, goals, KPIs, and 360° feedback
- **Recruitment**: Job postings, candidate tracking, interview scheduling, and onboarding

### 📈 Analytics & Reporting
- **Dashboard Analytics**: Real-time insights and statistics
- **Advanced Charts**: Interactive data visualizations with Recharts and Chart.js
- **Custom Reports**: Generate reports for various HR metrics
- **Data Export**: Export data in multiple formats (PDF, Excel)

### 🎨 User Experience
- **Modern Landing Page**: Interactive demo showcase
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Dark Mode Support**: Theme customization for user preference
- **Interactive UI**: Smooth animations with Framer Motion
- **Toast Notifications**: Real-time feedback for user actions
- **SEO Optimized**: Meta tags, Open Graph, structured data, and sitemap

### 🔒 Security Features
- Password hashing with bcryptjs (12 salt rounds)
- JWT token authentication with expiration
- Role-based route protection
- Input validation and sanitization
- CORS configuration
- Secure file upload with type and size validation
- Activity logging and audit trails

---

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 4.18
- **Database**: MongoDB with Mongoose ODM 7.6
- **Authentication**: JSON Web Tokens (JWT) 9.0
- **Password Hashing**: bcryptjs 2.4
- **Validation**: Express Validator 7.0
- **File Upload**: Multer 2.0
- **Email Service**: Nodemailer 6.9 + AWS SES
- **Cloud Storage**: AWS S3 SDK 3.864
- **Logging**: Morgan
- **Environment**: dotenv

### Frontend
- **Build Tool**: Vite 4.4
- **Framework**: React 18.2
- **Styling**: Tailwind CSS 3.3
- **HTTP Client**: Axios 1.5
- **Routing**: React Router DOM 6.16
- **State Management**: React Context API + useReducer
- **Forms**: React Hook Form 7.47
- **Data Fetching**: React Query 3.39
- **Charts**: Recharts 3.1, Chart.js 4.5, React-Chartjs-2 5.3
- **UI Components**: Tremor React 3.18
- **Icons**: Lucide React 0.288
- **Notifications**: React Hot Toast 2.4
- **PDF Generation**: jsPDF 2.5, @react-pdf/renderer 4.3
- **Animations**: Framer Motion 12.23
- **Utilities**: date-fns 4.1, clsx 2.0
- **Development**: ESLint, Prettier, Autoprefixer

---

## 🏗 Architecture

VAURA follows a modern **MVC (Model-View-Controller)** architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    VAURA HRMS System                         │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────┐         ┌──────────────────┐           │
│  │  React Frontend │◄───────►│  Express Backend │           │
│  │   (Vite + UI)   │   JWT   │   (Node.js API)  │           │
│  └─────────────────┘         └──────────────────┘           │
│                                       │                       │
│                                       ▼                       │
│                              ┌─────────────────┐             │
│                              │    MongoDB      │             │
│                              │   (Database)    │             │
│                              └─────────────────┘             │
│                                       │                       │
│                    ┌──────────────────┴───────────────┐     │
│                    ▼                                   ▼     │
│           ┌────────────────┐                  ┌─────────────┐│
│           │    AWS S3      │                  │   AWS SES   ││
│           │ (File Storage) │                  │   (Email)   ││
│           └────────────────┘                  └─────────────┘│
└─────────────────────────────────────────────────────────────┘
```

### Three-Tier Architecture
1. **Presentation Layer**: React frontend with Tailwind CSS
2. **Application Layer**: Express.js REST API with JWT authentication
3. **Data Layer**: MongoDB database with Mongoose ODM

### Key Design Patterns
- **MVC Pattern**: Models, Views (React components), Controllers
- **Service Layer**: Business logic separated from controllers
- **Middleware Pattern**: Authentication, validation, and error handling
- **Context API**: State management for React components
- **Protected Routes**: Role-based access control

---

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn package manager
- AWS Account (for S3 and SES features)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/VAURA--HRMS.git
   cd VAURA--HRMS
   ```

2. **Backend Setup**
   ```bash
   cd VAura-Backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd ../VAura-Frontend
   npm install
   ```

4. **Configure Environment Variables** (see [Configuration](#-configuration) section)

5. **Seed Initial Data**
   ```bash
   cd VAura-Backend
   npm run seed
   npm run seed-companies
   ```

6. **Start Development Servers**
   
   Backend (Terminal 1):
   ```bash
   cd VAura-Backend
   npm run dev
   ```
   
   Frontend (Terminal 2):
   ```bash
   cd VAura-Frontend
   npm run dev
   ```

7. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/api/health

### Initial Credentials

After seeding, use these credentials to log in:

**Super Admin:**
- Email: `superadmin@vaura.com`
- Password: `SuperAdmin123!`

⚠️ **Important**: Change the default password immediately after first login!

---

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in `VAura-Backend/`:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/vaura-dev

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d
BCRYPT_SALT_ROUNDS=12

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000

# Email Configuration (AWS SES or SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=vaura@company.com

# AWS S3 Configuration (for file uploads)
AWS_S3_REGION=eu-north-1
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_S3_BUCKET_NAME=your-bucket-name
AWS_S3_BUCKET_URL=https://your-bucket-name.s3.eu-north-1.amazonaws.com

# Registration Link Expiry (in hours)
REGISTRATION_LINK_EXPIRY=24
```

### Frontend Configuration

Update `VAura-Frontend/src/config/config.js`:

```javascript
const development = {
  API_BASE_URL: 'http://localhost:5000/api',
};

const production = {
  API_BASE_URL: 'https://your-production-api.com/api',
};
```

### AWS Setup

For detailed AWS configuration instructions:
- **S3 Setup**: See [AWS_S3_SETUP.md](VAura-Backend/AWS_S3_SETUP.md)
- **SES Setup**: See [AWS_SES_SETUP.md](VAura-Backend/AWS_SES_SETUP.md)

---

## 🚀 Usage

### Backend Scripts

```bash
# Development server with auto-reload
npm run dev

# Production server
npm start

# Seed database with initial super admin
npm run seed

# Seed sample companies
npm run seed-companies

# Test email configuration
npm run test-email

# Test HR creation
npm run test-hr
```

### Frontend Scripts

```bash
# Development server (default)
npm run dev

# Development with specific mode
npm run start:dev

# Production build
npm run build
npm run build:prod

# Preview production build
npm run preview

# Code quality
npm run lint
npm run format
```

---

## 🔌 API Endpoints

### System Admin Endpoints

#### Authentication (`/api/admin/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/login` | System admin login | ❌ |
| POST | `/verify-token` | Verify JWT token | ❌ |
| GET | `/profile` | Get admin profile | ✅ |
| PUT | `/profile` | Update admin profile | ✅ |
| GET | `/current` | Get current admin info | ✅ |
| PUT | `/change-password` | Change password | ✅ |
| POST | `/logout` | Logout admin | ✅ |

#### Admin Management (`/api/admin/management`)

| Method | Endpoint | Description | Role Required |
|--------|----------|-------------|---------------|
| GET | `/registration-status/:token` | Get registration status | Public |
| POST | `/complete-registration/:token` | Complete registration | Public |
| GET | `/admins` | Get all admins | Super Admin |
| GET | `/admins/:adminId` | Get admin by ID | Super Admin |
| POST | `/admins` | Create new admin | Super Admin |
| PUT | `/admins/:adminId` | Update admin | Super Admin |
| PUT | `/admins/:adminId/activate` | Activate admin | Super Admin |
| PUT | `/admins/:adminId/deactivate` | Deactivate admin | Super Admin |
| GET | `/pending-registrations` | Get pending registrations | Super Admin |

#### Company Management (`/api/admin/companies`)

| Method | Endpoint | Description | Role Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all companies | Super Admin |
| GET | `/:companyId` | Get company by ID | Super Admin |
| POST | `/` | Create new company | Super Admin |
| PUT | `/:companyId` | Update company | Super Admin |
| DELETE | `/:companyId` | Delete company | Super Admin |

#### HR Management (`/api/admin/hr`)

| Method | Endpoint | Description | Role Required |
|--------|----------|-------------|---------------|
| GET | `/all` | Get all HR users | Super Admin |
| POST | `/create` | Create HR user | Super Admin |
| GET | `/:hrId` | Get HR by ID | Super Admin |
| PUT | `/:hrId` | Update HR | Super Admin |
| PUT | `/:hrId/status` | Update HR status | Super Admin |
| PUT | `/:hrId/assign-company` | Assign company to HR | Super Admin |

### HR Endpoints

#### HR Authentication (`/api/hr/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/login` | HR login | ❌ |
| POST | `/register/:token` | Complete HR registration | ❌ |
| POST | `/forgot-password` | Request password reset | ❌ |
| POST | `/reset-password/:token` | Reset password | ❌ |
| GET | `/profile` | Get HR profile | ✅ |
| PUT | `/profile` | Update HR profile | ✅ |
| PUT | `/change-password` | Change password | ✅ |
| POST | `/logout` | Logout HR | ✅ |

#### Employee Management (`/api/hr/employees`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all employees (company-filtered) | ✅ |
| GET | `/:id` | Get employee by ID | ✅ |
| POST | `/` | Create new employee | ✅ |
| PUT | `/:id` | Update employee | ✅ |
| DELETE | `/:id` | Delete employee | ✅ |
| GET | `/:id/history` | Get employee history | ✅ |
| POST | `/:id/promotion` | Record promotion | ✅ |
| POST | `/:id/transfer` | Record transfer | ✅ |
| POST | `/:id/warning` | Record warning | ✅ |
| POST | `/:id/resignation` | Record resignation | ✅ |
| POST | `/:id/salary-revision` | Record salary revision | ✅ |

#### Department Management (`/api/hr/departments`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all departments | ✅ |
| POST | `/` | Create department | ✅ |
| PUT | `/:id` | Update department | ✅ |
| DELETE | `/:id` | Delete department | ✅ |

#### Attendance Management (`/api/hr/attendance`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get attendance records | ✅ |
| POST | `/` | Create attendance record | ✅ |
| PUT | `/:id` | Update attendance | ✅ |
| GET | `/reports` | Get attendance reports | ✅ |

#### Leave Management (`/api/hr/leave`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get leave requests | ✅ |
| POST | `/` | Create leave request | ✅ |
| PUT | `/:id` | Update leave request | ✅ |
| PUT | `/:id/approve` | Approve leave | ✅ |
| PUT | `/:id/reject` | Reject leave | ✅ |

#### Payroll Management (`/api/hr/payroll`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get payroll records | ✅ |
| POST | `/process` | Process payroll | ✅ |
| GET | `/reports` | Get payroll reports | ✅ |

#### Performance Management (`/api/hr/performance`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/reviews` | Get performance reviews | ✅ |
| POST | `/reviews` | Create review | ✅ |
| GET | `/goals` | Get goals | ✅ |
| POST | `/goals` | Create goal | ✅ |

#### Recruitment (`/api/hr/recruitment`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/jobs` | Get job postings | ✅ |
| POST | `/jobs` | Create job posting | ✅ |
| GET | `/candidates` | Get candidates | ✅ |
| POST | `/candidates` | Add candidate | ✅ |

### File Upload Endpoints (`/api/upload`)

| Method | Endpoint | Description | File Types |
|--------|----------|-------------|------------|
| POST | `/company-logo` | Upload company logo | Images (JPEG, PNG, GIF, WebP) |
| POST | `/bank-document` | Upload bank document | PDF, Images, DOC, DOCX |
| POST | `/employee-document` | Upload employee document | Various document types |

---

## 📂 Project Structure

### Backend Structure

```
VAura-Backend/
├── config/
│   └── config.js                      # Environment configuration
├── controllers/
│   ├── Admin/
│   │   ├── AdminAuthController.js     # System admin authentication
│   │   ├── AdminManagementController.js # Admin management
│   │   ├── CompanyController.js       # Company operations
│   │   └── HRManagementController.js  # HR management by admin
│   ├── HR/
│   │   ├── HRAuthController.js        # HR authentication
│   │   ├── AttendanceController.js    # Attendance management
│   │   ├── CompanyController.js       # Company info for HR
│   │   ├── DepartmentController.js    # Department management
│   │   ├── EmployeeController.js      # Employee CRUD operations
│   │   ├── EmployeeHistoryController.js # Employee history tracking
│   │   ├── LeaveController.js         # Leave management
│   │   ├── PayrollController.js       # Payroll processing
│   │   ├── PerformanceController.js   # Performance reviews
│   │   ├── RecruitmentController.js   # Recruitment & hiring
│   │   └── ReportsController.js       # Reporting & analytics
│   └── UploadController.js            # File upload handling
├── middleware/
│   ├── AuthMiddleware.js              # JWT authentication
│   ├── HRAuthMiddleware.js            # HR-specific auth
│   ├── ValidationMiddleware.js        # Input validation
│   ├── HRValidationMiddleware.js      # HR input validation
│   ├── CompanyFilterMiddleware.js     # Company data filtering
│   └── SecurityMiddleware.js          # Security headers & rate limiting
├── models/
│   ├── AdminModel.js                  # System admin schema
│   ├── AdminRegistrationModel.js      # Admin registration tracking
│   ├── HRModel.js                     # HR user schema
│   ├── HRRegistrationModel.js         # HR registration tracking
│   ├── CompanyModel.js                # Company schema
│   ├── DepartmentModel.js             # Department schema
│   ├── EmployeeModel.js               # Employee schema with bank info
│   ├── PromotionHistoryModel.js       # Promotion tracking
│   ├── TransferHistoryModel.js        # Transfer tracking
│   ├── SalaryRevisionHistoryModel.js  # Salary change tracking
│   ├── WarningHistoryModel.js         # Warning/disciplinary records
│   └── ResignationModel.js            # Resignation & exit records
├── routes/
│   ├── Admin/
│   │   ├── AdminAuthRoutes.js         # Admin auth routes
│   │   ├── AdminManagementRoutes.js   # Admin management routes
│   │   ├── CompanyRoutes.js           # Company routes
│   │   ├── HRManagementRoutes.js      # HR management routes
│   │   └── index.js                   # Admin routes aggregator
│   ├── HR/
│   │   ├── HRAuthRoutes.js            # HR auth routes
│   │   ├── HRDataRoutes.js            # HR data routes
│   │   ├── HRManagementRoutes.js      # HR management routes
│   │   └── index.js                   # HR routes aggregator
│   └── UploadRoutes.js                # Upload routes
├── services/
│   ├── Admin/
│   │   ├── AdminAuthService.js        # Admin auth business logic
│   │   ├── AdminManagementService.js  # Admin management logic
│   │   ├── CompanyService.js          # Company service
│   │   └── HRManagementService.js     # HR management logic
│   ├── HR/
│   │   ├── HRAuthService.js           # HR auth business logic
│   │   └── HRManagementService.js     # HR management logic
│   └── S3UploadService.js             # AWS S3 integration
├── utils/
│   ├── dbOptimization.js              # Database optimization & indexing
│   ├── emailService.js                # Email sending service
│   └── logger.js                      # Logging utility
├── seeders/
│   ├── AdminSeeder.js                 # Seed initial admin
│   └── CompanySeeder.js               # Seed sample companies
├── migrations/
│   ├── add-bank-info-fields.js        # Bank info migration
│   └── update-admin-to-system-admin.js # Admin role migration
├── scripts/
│   └── [various maintenance scripts]
└── server.js                           # Main server file
```

### Frontend Structure

```
VAura-Frontend/
├── public/
│   ├── site.webmanifest               # PWA manifest
│   ├── robots.txt                     # SEO crawler directives
│   ├── sitemap.xml                    # Site structure
│   └── browserconfig.xml              # Windows tile config
├── src/
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── AdminLayout.jsx        # System admin layout
│   │   │   └── HRLayout.jsx           # HR portal layout
│   │   ├── AdvancedAnalytics.jsx      # Analytics dashboard
│   │   ├── AnalyticsCharts.jsx        # Chart components
│   │   ├── ColorSelector.jsx          # Color picker for branding
│   │   ├── CompanySelection.jsx       # Company selector
│   │   ├── DataExport.jsx             # Data export functionality
│   │   ├── DemoShowcase.jsx           # Interactive demo
│   │   ├── EmployeeProfilePDF.jsx     # PDF generation
│   │   ├── ErrorBoundary.jsx          # Error handling
│   │   ├── GlobalLoadingProvider.jsx  # Loading states
│   │   ├── LoadingSpinner.jsx         # Spinner component
│   │   ├── LogoUpload.jsx             # Logo upload component
│   │   ├── PageTitle.jsx              # Dynamic page titles
│   │   └── ProtectedRoute.jsx         # Route protection
│   ├── context/
│   │   ├── AuthContext.jsx            # Authentication state
│   │   ├── AdminContext.jsx           # Admin state management
│   │   ├── CompanyContext.jsx         # Company state
│   │   ├── HRContext.jsx              # HR state management
│   │   └── ThemeContext.jsx           # Theme management
│   ├── pages/
│   │   ├── LandingPage.jsx            # Main landing page
│   │   ├── Admin/                     # System admin pages
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── AdminManagement.jsx
│   │   │   ├── AdminProfile.jsx
│   │   │   ├── AdminRegistration.jsx
│   │   │   ├── CompanyManagement.jsx
│   │   │   ├── HRCompanyAssignment.jsx
│   │   │   ├── HRManagement.jsx
│   │   │   └── PendingRegistrations.jsx
│   │   └── HR/                        # HR portal pages
│   │       ├── Authentication/
│   │       │   ├── HRLogin.jsx
│   │       │   ├── HRRegistration.jsx
│   │       │   ├── HRFreeTrialRegistration.jsx
│   │       │   ├── HRPasswordSetup.jsx
│   │       │   ├── HRForgotPassword.jsx
│   │       │   └── HRResetPassword.jsx
│   │       ├── Dashboard/
│   │       │   ├── HRDashboard.jsx
│   │       │   └── HRManagement.jsx
│   │       ├── EmployeeManagement/
│   │       │   ├── AddEmployeeEnhanced.jsx
│   │       │   ├── AllEmployees.jsx
│   │       │   ├── EditEmployee.jsx
│   │       │   ├── EmployeeDirectory.jsx
│   │       │   ├── EmployeeHistory.jsx
│   │       │   ├── EmployeeProfile.jsx
│   │       │   └── EmployeeProfileDocuments.jsx
│   │       └── Profile/
│   │           └── HRProfile.jsx
│   ├── services/
│   │   ├── Admin/
│   │   │   ├── AdminService.js        # Admin API calls
│   │   │   ├── AuthService.js         # Auth API calls
│   │   │   ├── CompanyService.js      # Company API calls
│   │   │   └── HRManagementService.js # HR management API
│   │   └── HR/
│   │       ├── HRService.js           # HR API calls
│   │       └── HRDataService.js       # HR data operations
│   ├── hooks/
│   │   ├── useHRData.js               # HR data hook
│   │   └── useSEO.js                  # SEO management hook
│   ├── utils/
│   │   └── seoUtils.js                # SEO utility functions
│   ├── config/
│   │   └── config.js                  # Environment configuration
│   ├── App.jsx                        # Main app component
│   ├── main.jsx                       # Entry point
│   └── index.css                      # Global styles
├── index.html                          # HTML template with SEO meta tags
├── vite.config.js                     # Vite configuration
├── tailwind.config.js                 # Tailwind CSS configuration
└── postcss.config.js                  # PostCSS configuration
```

---

## 🔒 Security

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication with 30-day expiration
- **Password Security**: bcryptjs hashing with 12 salt rounds
- **Role-Based Access Control (RBAC)**: Three-tier access (System Admin, HR, Employee)
- **Token Refresh**: Automatic token refresh mechanism
- **Secure Password Reset**: Token-based password recovery with expiration

### Data Security
- **Input Validation**: Express Validator for all API inputs
- **SQL Injection Prevention**: Mongoose ORM with parameterized queries
- **XSS Protection**: Input sanitization and output encoding
- **CORS Configuration**: Restricted cross-origin access
- **Rate Limiting**: Protection against brute force attacks
- **Secure Headers**: Security middleware for HTTP headers

### File Upload Security
- **File Type Validation**: Whitelist-based file type checking
- **File Size Limits**: Maximum 10MB per file
- **AWS S3 Integration**: Secure cloud storage with access control
- **Virus Scanning**: Ready for integration with antivirus services

### Database Security
- **Connection Encryption**: Secure MongoDB connections
- **Index Optimization**: Efficient queries with proper indexing
- **Data Isolation**: Company-based data segregation
- **Automatic Cleanup**: Expired token and data cleanup

---

## 📊 Data Models

### Core Models

1. **Admin Model**: System administrators with super admin capabilities
2. **HR Model**: HR users linked to specific companies
3. **Company Model**: Multi-tenant company information with branding
4. **Department Model**: Organizational structure within companies
5. **Employee Model**: Comprehensive employee data including:
   - Personal information
   - Contact details
   - Employment information
   - Bank details with document attachments
   - Address and emergency contacts
   - Document management

### History Tracking Models

1. **PromotionHistoryModel**: Track employee promotions and salary increases
2. **TransferHistoryModel**: Track department/location transfers
3. **SalaryRevisionHistoryModel**: Track salary changes over time
4. **WarningHistoryModel**: Disciplinary actions and warnings
5. **ResignationModel**: Exit management and offboarding

### Registration Models

1. **AdminRegistrationModel**: Track admin registration tokens
2. **HRRegistrationModel**: Track HR registration tokens

---

## 🎨 Frontend Features

### Landing Page
- Modern, responsive design with interactive demo
- Feature showcase with animations
- Call-to-action for free trial
- SEO optimized with meta tags and structured data

### Admin Portal
- **Dashboard**: System-wide statistics and analytics
- **Admin Management**: Create and manage system administrators
- **Company Management**: Multi-company setup with branding
- **HR Management**: Create and assign HR users to companies
- **Registration Management**: Track pending registrations

### HR Portal
- **Dashboard**: Company-specific HR analytics
- **Employee Management**: Complete employee lifecycle
- **Employee Directory**: Searchable employee database
- **Document Management**: Secure document upload and storage
- **History Tracking**: View employee history (promotions, transfers, warnings)
- **Profile Management**: Update HR profile and settings

### UI/UX Features
- **Responsive Design**: Mobile-first approach, works on all devices
- **Dark Mode**: Theme switching capability
- **Loading States**: Elegant loading indicators
- **Error Handling**: User-friendly error messages with toast notifications
- **Form Validation**: Real-time validation with helpful error messages
- **Accessibility**: ARIA labels and keyboard navigation support

---

## 🌐 Deployment

### Backend Deployment

#### Production Build
```bash
cd VAura-Backend
npm install --production
```

#### Environment Setup
- Set `NODE_ENV=production`
- Configure production MongoDB URI
- Use strong JWT secret (32+ characters)
- Configure production CORS origins
- Set up AWS S3 and SES with production credentials

#### Deployment Platforms
- **VPS/Cloud**: AWS EC2, DigitalOcean, Linode
- **Containers**: Docker, Kubernetes
- **PaaS**: Heroku, Railway, Render

#### Process Management
Use PM2 for production:
```bash
npm install -g pm2
pm2 start server.js --name vaura-backend
pm2 save
pm2 startup
```

### Frontend Deployment

#### Production Build
```bash
cd VAura-Frontend
npm run build:prod
```

#### Deployment Platforms
- **Vercel**: Optimal for Vite/React apps
- **Netlify**: Easy deployment with CI/CD
- **AWS S3 + CloudFront**: Scalable static hosting
- **Firebase Hosting**: Fast global CDN

#### Environment Configuration
Update API base URL in `src/config/config.js` to point to production backend.

### Database Deployment

#### MongoDB Atlas (Recommended)
1. Create MongoDB Atlas cluster
2. Configure IP whitelist
3. Create database user
4. Update MONGODB_URI in environment

#### Self-Hosted MongoDB
- Configure replica sets for high availability
- Set up automatic backups
- Enable authentication and SSL

---

## 📖 Documentation

### Additional Documentation Files

- **[AWS S3 Setup](VAura-Backend/AWS_S3_SETUP.md)**: Complete guide for AWS S3 configuration
- **[AWS SES Setup](VAura-Backend/AWS_SES_SETUP.md)**: Email service configuration
- **[Bank Info Feature](VAura-Backend/BANK_INFO_FEATURE.md)**: Bank information management guide
- **[Bank Info Quick Start](VAura-Backend/BANK_INFO_QUICK_START.md)**: Quick setup for bank features
- **[Security Dependencies](VAura-Backend/SECURITY_DEPENDENCIES.md)**: Security-related dependencies
- **[SEO Implementation](VAura-Frontend/SEO_IMPLEMENTATION.md)**: SEO optimization guide
- **[Employee Management Enhancements](VAura-Frontend/EMPLOYEE_MANAGEMENT_ENHANCEMENTS.md)**: Employee features documentation
- **[Scripts README](VAura-Backend/scripts/README.md)**: Maintenance scripts documentation

---

## 🧪 Testing

### Backend Testing
```bash
cd VAura-Backend

# Test email configuration
npm run test-email

# Test HR creation
npm run test-hr

# Test S3 access
node test-s3-access.js

# Test SES connection
node test-ses-connection.js

# Verify credentials
node check-credentials.js
```

### Frontend Testing
```bash
cd VAura-Frontend

# Lint code
npm run lint

# Format code
npm run format

# Preview production build
npm run preview
```

---

## 🔧 Database Optimization

VAURA includes built-in database optimization features:

### Features
- **Auto-Indexing**: Automatic index creation for frequently queried fields
- **Connection Pooling**: Optimized MongoDB connection management
- **Query Optimization**: Efficient queries with proper indexing
- **Cleanup Jobs**: Automatic cleanup of expired tokens and data
- **Performance Monitoring**: Connection and query monitoring

### Maintenance Scripts

Located in `VAura-Backend/scripts/`:
- `cleanup-null-registration-tokens.js`: Clean up invalid tokens
- `fix-registration-token-index.js`: Fix index issues
- `migrate-security-fields.js`: Migrate security-related fields
- `update-super-admin-permissions.js`: Update admin permissions
- `remove-all-indexes.js`: Reset all indexes

---

## 🤝 Contributing

We welcome contributions to VAURA! Please follow these guidelines:

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
   - Follow the existing code style
   - Add comments for complex logic
   - Update documentation as needed
4. **Test your changes**
   - Ensure all existing tests pass
   - Add new tests for new features
5. **Submit a pull request**
   - Provide a clear description of changes
   - Reference any related issues

### Code Style Guidelines

#### Backend
- Use ESLint and follow Node.js best practices
- Use async/await for asynchronous operations
- Implement proper error handling
- Add JSDoc comments for functions
- Follow MVC pattern strictly

#### Frontend
- Use ESLint and Prettier for formatting
- Follow React best practices and hooks patterns
- Use Tailwind CSS utility classes
- Implement proper prop-types or TypeScript
- Keep components small and focused

---

## 🐛 Troubleshooting

### Common Issues

#### Backend
1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGODB_URI in .env file
   - Verify network access to MongoDB

2. **Email Not Sending**
   - Verify EMAIL credentials in .env
   - Check AWS SES configuration
   - Review email service logs

3. **S3 Upload Failing**
   - Verify AWS credentials
   - Check S3 bucket permissions
   - Ensure CORS is configured on S3 bucket

#### Frontend
1. **API Connection Issues**
   - Check API_BASE_URL in config.js
   - Ensure backend server is running
   - Verify CORS configuration

2. **Build Errors**
   - Clear node_modules and reinstall
   - Check for dependency conflicts
   - Verify Node.js version

---

## 📝 License

This project is licensed under the **ISC License**. See the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Development Team

### Project Roles
- **System Administrator**: Full system access and company management
- **HR Manager**: Company-specific HR operations
- **Developers**: Backend and frontend development teams

---

## 🗺 Roadmap

### Current Features (v1.0.0)
✅ Multi-tenant system architecture  
✅ Employee management with document storage  
✅ Employee history tracking (promotions, transfers, warnings)  
✅ Company and department management  
✅ JWT authentication and role-based access  
✅ AWS S3 integration for file storage  
✅ Email notifications with AWS SES  
✅ Responsive UI with dark mode  
✅ SEO optimization  

### Upcoming Features (v1.1.0)
🔜 Complete attendance management system  
🔜 Advanced leave management with calendar  
🔜 Payroll processing and tax management  
🔜 Performance review workflows  
🔜 Recruitment and applicant tracking system (ATS)  
🔜 Advanced reporting and analytics  
🔜 Mobile application (React Native)  
🔜 API integrations (Slack, Microsoft Teams)  

### Future Enhancements (v2.0.0)
💡 AI-powered resume screening  
💡 Predictive analytics for employee retention  
💡 Automated compliance reporting  
💡 Multi-language support  
💡 Advanced workflow automation  
💡 Employee self-service portal  
💡 Time tracking and project management  

---

## 📞 Support

For support, questions, or feedback:

- **Issues**: Create an issue in the GitHub repository
- **Email**: support@vaurahr.com
- **Documentation**: Check the `/docs` folder for detailed guides

---

## 🙏 Acknowledgments

Special thanks to:
- The open-source community for amazing tools and libraries
- AWS for reliable cloud infrastructure
- MongoDB for the flexible database solution
- React and Express.js teams for excellent frameworks

---

## 📚 Additional Resources

### Tutorials
- [Getting Started with VAURA](VAura-Backend/README.md)
- [Frontend Development Guide](VAura-Frontend/README.md)
- [AWS S3 Configuration](VAura-Backend/AWS_S3_SETUP.md)
- [AWS SES Configuration](VAura-Backend/AWS_SES_SETUP.md)

### Best Practices
- Follow RESTful API conventions
- Implement proper error handling
- Use environment variables for sensitive data
- Regular database backups
- Monitor application performance
- Keep dependencies updated

---

<div align="center">

**Built with ❤️ for modern HR teams**

⭐ Star this repository if you find it helpful!

[Report Bug](https://github.com/yourusername/VAURA--HRMS/issues) • [Request Feature](https://github.com/yourusername/VAURA--HRMS/issues)

</div>
