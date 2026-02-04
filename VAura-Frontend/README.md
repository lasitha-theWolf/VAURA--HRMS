# VAura Frontend

A modern and responsive admin portal for VAura built with React, Vite, and Tailwind CSS.

## Features

- 🚀 Fast development with Vite
- ⚛️ Modern React with Hooks and Context API
- 🎨 Beautiful UI with Tailwind CSS
- 📱 Fully responsive design
- 🏠 **Stunning landing page** with interactive demo
- 🔐 JWT authentication with auto-refresh
- 🔑 Secure admin registration system
- 👤 Profile management and password change
- 📊 Admin dashboard with statistics
- 🛡️ Role-based access control
- 📧 Registration link handling
- 🎯 Form validation with React Hook Form
- 📡 API integration with Axios
- 🔔 Toast notifications
- ♿ Accessible components

## Tech Stack

- **Build Tool**: Vite
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Forms**: React Hook Form
- **Routing**: React Router DOM
- **State Management**: React Context API + useReducer
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Development**: ESLint, Prettier

## Project Structure

```
HR-system-frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── AdminLayout.jsx    # Main admin layout
│   │   │   └── HRLayout.jsx       # HR layout
│   │   ├── LoadingSpinner.jsx     # Loading component
│   │   ├── ProtectedRoute.jsx     # Route protection
│   │   ├── DemoShowcase.jsx       # Interactive demo component
│   │   ├── AnalyticsCharts.jsx    # Chart components
│   │   ├── AdvancedAnalytics.jsx  # Advanced analytics
│   │   └── DataExport.jsx         # Data export functionality
│   ├── context/
│   │   ├── AdminContext.jsx       # Admin state management
│   │   ├── AuthContext.jsx        # Authentication state
│   │   ├── CompanyContext.jsx     # Company state management
│   │   ├── HRContext.jsx          # HR state management
│   │   └── ThemeContext.jsx       # Theme management
│   ├── pages/
│   │   ├── LandingPage.jsx        # **Main landing page**
│   │   ├── Admin/
│   │   │   ├── AdminDashboard.jsx     # Dashboard page
│   │   │   ├── AdminLogin.jsx         # Login page
│   │   │   ├── AdminManagement.jsx    # Admin management
│   │   │   ├── AdminProfile.jsx       # Profile management
│   │   │   ├── AdminRegistration.jsx  # Registration completion
│   │   │   ├── HRManagement.jsx       # HR management
│   │   │   └── CompanyManagement.jsx  # Company management
│   │   └── HR/
│   │       ├── HRDashboard.jsx        # HR dashboard
│   │       ├── HRLogin.jsx            # HR login
│   │       ├── HRRegistration.jsx     # HR registration
│   │       ├── HRProfile.jsx          # HR profile
│   │       ├── AddEmployee.jsx        # Add employee
│   │       └── AllEmployees.jsx       # Employee list
│   ├── services/
│   │   ├── Admin/
│   │   │   ├── AdminService.js    # Admin API calls
│   │   │   ├── AuthService.js     # Authentication API calls
│   │   │   ├── CompanyService.js  # Company API calls
│   │   │   └── HRManagementService.js # HR management API
│   │   └── HR/
│   │       ├── HRService.js        # HR API calls
│   │       └── HRDataService.js    # HR data API calls
│   ├── config/
│   │   └── config.js             # Environment configuration
│   ├── App.jsx                   # Main app component
│   ├── main.jsx                  # Entry point
│   └── index.css                 # Global styles
├── .eslintrc.js
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd HR-system-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   
   Update `src/config/config.js` with your API URL:
   ```javascript
   const development = {
     API_BASE_URL: 'http://localhost:5000/api', // Your backend URL
     // ... other config
   };
   ```

## Scripts

```bash
# Development server
npm run dev

# Development with specific mode
npm run start:dev

# Production build
npm run build

# Production build with mode
npm run build:prod

# Preview production build
npm run preview

# Linting
npm run lint

# Code formatting
npm run format
```

## Environment Configuration

### Development
- API URL: `http://localhost:5000/api`
- Hot reload enabled
- Debug mode
- Source maps

### Production
- Production API URL
- Optimized build
- Error reporting disabled

## Features Overview

### 🔐 Authentication System
- Secure JWT-based login
- Auto token refresh
- Protected routes
- Role-based access control

### 👤 Admin Management (Super Admin Only)
- Create new admin accounts
- Generate registration links
- Manage admin status (activate/deactivate)
- Search and filter admins
- Pagination support

### 📊 Dashboard
- Statistics overview
- Recent activities
- Quick actions
- System status monitoring

### 👥 Profile Management
- Update personal information
- Change password securely
- View account details
- Profile picture placeholder

### 📧 Registration System
- Token-based registration
- Secure password setup
- Email validation
- Link expiration handling

## UI Components

### Custom Components
- `LoadingSpinner` - Loading states
- `ProtectedRoute` - Route authentication
- `AdminLayout` - Main layout with sidebar

### Tailwind Utilities
- Custom button styles (`.btn-primary`, `.btn-secondary`)
- Form components (`.form-input`, `.form-label`)
- Table styles (`.table`, `.table-header`)
- Cards and layouts

## API Integration

### Authentication Endpoints
```javascript
// Login
POST /api/admin/auth/login

// Get profile
GET /api/admin/auth/profile

// Update profile
PUT /api/admin/auth/profile

// Change password
PUT /api/admin/auth/change-password
```

### Admin Management Endpoints
```javascript
// Get all admins (Super Admin only)
GET /api/admin/management/admins

// Create new admin (Super Admin only)
POST /api/admin/management/admins

// Complete registration
POST /api/admin/management/complete-registration/:token
```

## State Management

### Context Providers
- `AuthProvider` - User authentication state
- `AdminProvider` - Admin management state

### Key Features
- Automatic token refresh
- Persistent login state
- Error handling
- Loading states

## Responsive Design

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Features
- Mobile-first approach
- Touch-friendly interface
- Responsive navigation
- Adaptive layouts

## Form Validation

### Registration Form
- Password strength requirements
- Email format validation
- Confirmation matching
- Real-time error feedback

### Profile Forms
- Required field validation
- Email uniqueness check
- Password complexity rules

## Error Handling

### API Errors
- Network error handling
- Validation error display
- Authentication error redirects
- User-friendly messages

### UI Feedback
- Toast notifications
- Loading spinners
- Error boundaries
- Fallback states

## Security Features

- 🔐 JWT token storage in localStorage
- 🛡️ Automatic token expiration handling
- 🚫 Route protection
- ✅ Input sanitization
- 🔒 Password strength validation

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimizations

- ⚡ Vite for fast development
- 📦 Code splitting
- 🖼️ Image optimization
- 📱 Responsive images
- 🗜️ Build compression

## Accessibility

- ♿ ARIA labels
- ⌨️ Keyboard navigation
- 🎨 Color contrast compliance
- 📱 Screen reader support

## Development Guidelines

### Code Style
- ESLint configuration
- Prettier formatting
- Consistent naming conventions
- Component organization

### Best Practices
- React Hooks usage
- Context API patterns
- Error boundary implementation
- Performance considerations

## Deployment

### Build for Production
```bash
npm run build:prod
```

### Deploy to Static Hosting
The built files in `dist/` can be deployed to:
- Netlify
- Vercel
- AWS S3 + CloudFront
- Any static hosting service

## Contributing

1. Fork the repository
2. Create a feature branch
3. Follow the coding standards
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.