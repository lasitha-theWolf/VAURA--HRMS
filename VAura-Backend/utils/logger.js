// Colors for console logging
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
  white: '\x1b[37m'
};

class Logger {
  static getTimestamp() {
    return new Date().toISOString();
  }

  static info(message, data = null) {
    console.log(`${colors.blue}ℹ️  [INFO] ${this.getTimestamp()}${colors.reset} - ${message}`);
    if (data) {
      console.log(`   📋 Data:`, JSON.stringify(data, null, 2));
    }
  }

  static success(message, data = null) {
    console.log(`${colors.green}✅ [SUCCESS] ${this.getTimestamp()}${colors.reset} - ${message}`);
    if (data) {
      console.log(`   📋 Data:`, JSON.stringify(data, null, 2));
    }
  }

  static warning(message, data = null) {
    console.log(`${colors.yellow}⚠️  [WARNING] ${this.getTimestamp()}${colors.reset} - ${message}`);
    if (data) {
      console.log(`   📋 Data:`, JSON.stringify(data, null, 2));
    }
  }

  static error(message, error = null, additionalData = null) {
    console.log(`${colors.red}❌ [ERROR] ${this.getTimestamp()}${colors.reset} - ${message}`);
    
    if (error) {
      console.log(`   💥 Error Message: ${error.message || error}`);
      
      if (error.stack && process.env.NODE_ENV === 'development') {
        console.log(`   📚 Stack Trace:`);
        console.log(error.stack);
      }
    }
    
    if (additionalData) {
      console.log(`   📋 Additional Data:`, JSON.stringify(additionalData, null, 2));
    }
  }

  static debug(message, data = null) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`${colors.gray}🔍 [DEBUG] ${this.getTimestamp()}${colors.reset} - ${message}`);
      if (data) {
        console.log(`   📋 Data:`, JSON.stringify(data, null, 2));
      }
    }
  }

  static database(operation, collection, data = null) {
    console.log(`${colors.magenta}🗄️  [DATABASE] ${this.getTimestamp()}${colors.reset} - ${operation} on ${collection}`);
    if (data) {
      console.log(`   📋 Data:`, JSON.stringify(data, null, 2));
    }
  }

  static auth(message, user = null) {
    console.log(`${colors.cyan}🔐 [AUTH] ${this.getTimestamp()}${colors.reset} - ${message}`);
    if (user) {
      console.log(`   👤 User: ${user.id || user._id} (${user.email})`);
    }
  }

  static api(method, endpoint, statusCode, duration, user = null) {
    const statusColor = statusCode >= 500 ? colors.red : 
                       statusCode >= 400 ? colors.yellow : 
                       statusCode >= 300 ? colors.cyan : colors.green;
    
    console.log(`${colors.blue}🌐 [API] ${this.getTimestamp()}${colors.reset} - ${method} ${endpoint} ${statusColor}${statusCode}${colors.reset} (${duration}ms)`);
    if (user) {
      console.log(`   👤 User: ${user.id || user._id} (${user.email})`);
    }
  }
}

module.exports = Logger; 