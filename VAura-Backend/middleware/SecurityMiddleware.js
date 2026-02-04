const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

class SecurityMiddleware {
  /**
   * Set up security headers using helmet
   */
  static setupSecurityHeaders() {
    return helmet({
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          mediaSrc: ["'self'"],
          frameSrc: ["'none'"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      }
    });
  }

  /**
   * Rate limiting for authentication endpoints
   */
  static authRateLimit() {
    return rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5, // limit each IP to 5 requests per windowMs
      message: {
        success: false,
        message: 'Too many login attempts. Please try again later.'
      },
      standardHeaders: true,
      legacyHeaders: false,
      // Skip successful requests
      skipSuccessfulRequests: true,
      // Custom key generator to include user agent
      keyGenerator: (req) => {
        return `${req.ip}-${req.get('User-Agent')}`;
      }
    });
  }

  /**
   * General API rate limiting
   */
  static generalRateLimit() {
    return rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: {
        success: false,
        message: 'Too many requests. Please try again later.'
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
  }

  /**
   * Strict rate limiting for password reset and sensitive operations
   */
  static strictRateLimit() {
    return rateLimit({
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 3, // limit each IP to 3 requests per hour
      message: {
        success: false,
        message: 'Too many sensitive operation attempts. Please try again in an hour.'
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
  }

  /**
   * Input sanitization middleware
   */
  static sanitizeInput() {
    return (req, res, next) => {
      if (req.body) {
        // Remove any properties that start with $
        req.body = SecurityMiddleware.sanitizeObject(req.body);
      }
      
      if (req.query) {
        req.query = SecurityMiddleware.sanitizeObject(req.query);
      }
      
      if (req.params) {
        req.params = SecurityMiddleware.sanitizeObject(req.params);
      }
      
      next();
    };
  }

  /**
   * Recursively sanitize an object
   */
  static sanitizeObject(obj) {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => SecurityMiddleware.sanitizeObject(item));
    }

    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      // Remove keys that start with $ (MongoDB injection prevention)
      if (!key.startsWith('$') && !key.startsWith('__')) {
        sanitized[key] = SecurityMiddleware.sanitizeObject(value);
      }
    }

    return sanitized;
  }

  /**
   * Log security events
   */
  static logSecurityEvent(event, req, details = {}) {
    const securityLog = {
      timestamp: new Date().toISOString(),
      event,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: req.originalUrl,
      method: req.method,
      userId: req.user?.id || req.hr?.id || req.admin?.id || 'anonymous',
      ...details
    };

    console.warn('🚨 SECURITY EVENT:', securityLog);

    // In production, you would send this to a security monitoring service
    if (process.env.NODE_ENV === 'production') {
      // Example: sendToSecurityService(securityLog);
    }
  }

  /**
   * Detect and prevent potential attacks
   */
  static attackDetection() {
    return (req, res, next) => {
      const suspiciousPatterns = [
        /(\$where|\$ne|\$gt|\$lt|\$gte|\$lte|\$in|\$nin|\$exists|\$regex)/i,
        /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
        /javascript:/i,
        /on\w+\s*=/i,
        /(union|select|insert|update|delete|drop|create|alter)\s+/i
      ];

      const checkValue = (value) => {
        if (typeof value === 'string') {
          return suspiciousPatterns.some(pattern => pattern.test(value));
        }
        return false;
      };

      const checkObject = (obj, path = '') => {
        for (const [key, value] of Object.entries(obj)) {
          const currentPath = path ? `${path}.${key}` : key;
          
          if (checkValue(value)) {
            SecurityMiddleware.logSecurityEvent('POTENTIAL_INJECTION_ATTEMPT', req, {
              field: currentPath,
              value: value,
              severity: 'HIGH'
            });
            
            return res.status(400).json({
              success: false,
              message: 'Invalid input detected'
            });
          }
          
          if (typeof value === 'object' && value !== null) {
            const result = checkObject(value, currentPath);
            if (result) return result;
          }
        }
        return null;
      };

      // Check request body
      if (req.body && typeof req.body === 'object') {
        const result = checkObject(req.body);
        if (result) return result;
      }

      // Check query parameters
      if (req.query && typeof req.query === 'object') {
        const result = checkObject(req.query);
        if (result) return result;
      }

      next();
    };
  }
}

module.exports = SecurityMiddleware;
