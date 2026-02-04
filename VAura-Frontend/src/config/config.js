// Development configuration
const development = {
  API_BASE_URL: 'http://localhost:5000/api',
  APP_NAME: 'VAura',
  VERSION: '1.0.0',
  ENVIRONMENT: 'development',
  API_TIMEOUT: 10000,
  ENABLE_LOGS: true,
};

// Production configuration
const production = {
  API_BASE_URL: 'https://api.vaurahr.com/api',
  APP_NAME: 'VAura',
  VERSION: '1.0.0',
  ENVIRONMENT: 'production',
  API_TIMEOUT: 100000,
  ENABLE_LOGS: false,
};

// Get configuration based on environment
const config = import.meta.env.MODE === 'production' ? production : development;

export default config; 