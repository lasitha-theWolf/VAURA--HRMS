const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');

// Load environment variables
dotenv.config();

const app = express();

// Colors for console logging
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

// Custom Morgan format with colors
morgan.token('colored-method', (req) => {
  const method = req.method;
  switch (method) {
    case 'GET': return `${colors.green}${method}${colors.reset}`;
    case 'POST': return `${colors.blue}${method}${colors.reset}`;
    case 'PUT': return `${colors.yellow}${method}${colors.reset}`;
    case 'DELETE': return `${colors.red}${method}${colors.reset}`;
    default: return `${colors.gray}${method}${colors.reset}`;
  }
});

morgan.token('colored-status', (req, res) => {
  const status = res.statusCode;
  if (status >= 500) return `${colors.red}${status}${colors.reset}`;
  if (status >= 400) return `${colors.yellow}${status}${colors.reset}`;
  if (status >= 300) return `${colors.cyan}${status}${colors.reset}`;
  return `${colors.green}${status}${colors.reset}`;
});

// Simple API call logging middleware (only log errors and slow requests)
app.use((req, res, next) => {
  const start = Date.now();
  
  // Override res.json to capture response and log
  const originalJson = res.json;
  res.json = function(data) {
    const duration = Date.now() - start;
    const status = res.statusCode;
    
    // Only log errors or slow requests (>500ms)
    if (status >= 400 || duration > 500) {
      const statusColor = status >= 500 ? colors.red : 
                         status >= 400 ? colors.yellow : 
                         status >= 300 ? colors.cyan : colors.green;
      
      if (status >= 400) {
        console.log(`${colors.blue}API:${colors.reset} ${req.method} ${req.originalUrl} ${statusColor}${status}${colors.reset} (${duration}ms) - ${data?.message || 'Error'}`);
      } else {
        console.log(`${colors.blue}API:${colors.reset} ${req.method} ${req.originalUrl} ${statusColor}${status}${colors.reset} (${duration}ms) ${colors.yellow}(slow)${colors.reset}`);
      }
    }
    
    return originalJson.call(this, data);
  };
  
  next();
});

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://10.0.3.227:3000', 
    'http://10.0.3.227', 
    'http://10.0.3.227:80', 
    'http://10.0.3.227:443',
    'http://www.vaurahr.com',
    'https://www.vaurahr.com',
    'http://vaurahr.com',
    'https://vaurahr.com'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Selected-Company']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection with optimization
const DatabaseOptimizer = require('./utils/dbOptimization');

const connectionOptions = DatabaseOptimizer.optimizeConnection();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-system', connectionOptions)
.then(async () => {
  console.log(`${colors.green}✅ Connected to MongoDB${colors.reset}`);
  
  // Set up monitoring
  DatabaseOptimizer.setupMonitoring();
  
  // Create/verify indexes
  await DatabaseOptimizer.createIndexes();
  
  // Clean up expired data (run on startup)
  await DatabaseOptimizer.cleanupExpiredData();
  
  // Schedule periodic cleanup (every hour)
  setInterval(DatabaseOptimizer.cleanupExpiredData, 60 * 60 * 1000);
})
.catch((err) => {
  console.error(`${colors.red}❌ MongoDB connection error:${colors.reset}`, err);
  process.exit(1);
});

// Routes
const adminRoutes = require('./routes/Admin');
const hrRoutes = require('./routes/HR');
const uploadRoutes = require('./routes/UploadRoutes');

// System Admin routes (new)
app.use('/api/system-admin', adminRoutes);

// Legacy admin routes (for backward compatibility)
app.use('/api/admin', adminRoutes);

app.use('/api/hr', hrRoutes);

// Upload routes
app.use('/api/upload', uploadRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
            message: 'VAura API is running',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  
  // Secure error logging (don't log sensitive data)
  console.log(`${colors.red}ERROR:${colors.reset} ${req.method} ${req.originalUrl} ${statusCode} - ${err.message}`, {
    timestamp: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id || req.hr?.id || req.admin?.id || 'anonymous'
  });
  
  // Don't expose sensitive error details in production
  const message = process.env.NODE_ENV === 'production' 
    ? (statusCode >= 500 ? 'Internal server error occurred' : err.message)
    : err.message || 'Something went wrong!';
  
  // Send error response
  res.status(statusCode).json({ 
    success: false, 
    message: message,
    ...(process.env.NODE_ENV === 'development' && { 
      error: err.stack,
      details: err.details || null 
    })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
