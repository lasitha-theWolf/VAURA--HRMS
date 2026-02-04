# VAura Backend

A comprehensive HR management system backend for VAura built with Node.js, Express.js, MongoDB, and JWT authentication.

## Features

- 🔐 JWT-based authentication
- 👤 Admin user management
- 📧 Registration link generation and email system
- 🔒 Role-based access control (Admin/Super Admin)
- ✅ Input validation and error handling
- 🚀 Scalable architecture with MVC pattern
- 📊 MongoDB database with Mongoose ODM

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express Validator
- **Password Hashing**: bcryptjs
- **Environment**: dotenv

## Project Structure

```
HR-system-backend/
├── config/
│   └── config.js              # Environment configuration
├── controllers/
│   └── Admin/
│       ├── AdminAuthController.js      # Authentication controllers
│       └── AdminManagementController.js # Admin management controllers
├── middleware/
│   ├── AuthMiddleware.js       # JWT authentication middleware
│   └── ValidationMiddleware.js # Request validation middleware
├── models/
│   ├── AdminModel.js          # Admin user model
│   └── AdminRegistrationModel.js # Registration tracking model
├── routes/
│   └── Admin/
│       ├── AdminAuthRoutes.js  # Authentication routes
│       ├── AdminManagementRoutes.js # Admin management routes
│       └── index.js           # Combined admin routes
├── services/
│   └── Admin/
│       ├── AdminAuthService.js # Authentication business logic
│       └── AdminManagementService.js # Admin management business logic
├── seeders/
│   └── AdminSeeder.js         # Database seeder for initial admin
├── .env.example               # Environment variables example
├── package.json
├── server.js                  # Main server file
└── README.md
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd HR-system-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/vaura-dev
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=30d
   BCRYPT_SALT_ROUNDS=12

   # Frontend URL for CORS
   FRONTEND_URL=http://localhost:3000

   # Email configuration (for sending registration links)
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

   # Registration link expiry (in hours)
   REGISTRATION_LINK_EXPIRY=24
   ```

4. **Set up MongoDB**
   - Install MongoDB locally or use MongoDB Atlas
   - Make sure MongoDB is running on the specified URI

5. **Seed the database with initial super admin**
   ```bash
   npm run seed
   ```
   
   This will create a super admin with:
   - Email: `superadmin@vaura.com`
   - Password: `SuperAdmin123!`
   
   **⚠️ Important: Change the password after first login!**

## File Upload Setup

For company logo uploads, you'll need to configure AWS S3. See the [AWS S3 Setup Guide](./AWS_S3_SETUP.md) for detailed instructions.

## Scripts

```bash
# Development with auto-reload
npm run dev

# Production
npm start

# Seed database with initial super admin
npm run seed
```

## API Endpoints

### Authentication Routes (`/api/admin/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/login` | Admin login | ❌ |
| POST | `/verify-token` | Verify JWT token | ❌ |
| GET | `/profile` | Get admin profile | ✅ |
| PUT | `/profile` | Update admin profile | ✅ |
| GET | `/current` | Get current admin info | ✅ |
| PUT | `/change-password` | Change password | ✅ |
| POST | `/logout` | Logout admin | ✅ |

### Admin Management Routes (`/api/admin/management`)

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/registration-status/:token` | Get registration status | ❌ | - |
| POST | `/complete-registration/:token` | Complete registration | ❌ | - |
| GET | `/admins` | Get all admins | ✅ | Super Admin |
| GET | `/admins/:adminId` | Get admin by ID | ✅ | Super Admin |
| POST | `/admins` | Create new admin | ✅ | Super Admin |
| PUT | `/admins/:adminId` | Update admin | ✅ | Super Admin |
| PUT | `/admins/:adminId/deactivate` | Deactivate admin | ✅ | Super Admin |
| PUT | `/admins/:adminId/activate` | Activate admin | ✅ | Super Admin |
| GET | `/pending-registrations` | Get pending registrations | ✅ | Super Admin |

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Role-Based Access

- **Admin**: Basic admin privileges
- **Super Admin**: Full access including admin management

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [] // Optional validation errors
}
```

## Security Features

- 🔐 Password hashing with bcrypt
- 🛡️ JWT token-based authentication
- ✅ Input validation and sanitization
- 🚫 Role-based route protection
- ⏰ Token expiration handling
- 🔒 Secure password requirements

## Environment Configurations

### Development
- Debug mode enabled
- Detailed error messages
- MongoDB local connection
- CORS enabled for localhost:3000

### Production
- Error details hidden
- Secure headers
- Environment-specific database
- Restricted CORS

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.