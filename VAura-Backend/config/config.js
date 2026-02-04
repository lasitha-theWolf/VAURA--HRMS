const dotenv = require('dotenv');

// Load main .env file first
dotenv.config();

// Then load environment-specific files if they exist
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development';
dotenv.config({ path: envFile });

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/vaura-dev',
  JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-for-development',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '30d',
  BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12,
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
  EMAIL: {
    HOST: process.env.EMAIL_HOST || 'smtp.gmail.com',
    PORT: process.env.EMAIL_PORT || 587,
    USER: process.env.EMAIL_USER || 'your-email@gmail.com',
    PASS: process.env.EMAIL_PASS || 'your-app-password',
    FROM: process.env.EMAIL_FROM || 'vaura@company.com'
  },
  AWS: {
    SES: {
      REGION: process.env.AWS_SES_REGION || 'us-east-1',
      ACCESS_KEY_ID: process.env.ACCESS_KEY_ID,
      SECRET_ACCESS_KEY: process.env.SECRET_ACCESS_KEY,
      FROM_EMAIL: process.env.AWS_SES_FROM_EMAIL || 'noreply@vaurahr.com',
      REPLY_TO_EMAIL: process.env.AWS_SES_REPLY_TO_EMAIL || 'support@vaurahr.com'
    },
    S3: {
      REGION: process.env.AWS_S3_REGION || 'ap-south-1',
      ACCESS_KEY_ID: process.env.ACCESS_KEY_ID,
      SECRET_ACCESS_KEY: process.env.SECRET_ACCESS_KEY,
      BUCKET_NAME: process.env.AWS_S3_BUCKET_NAME || 'vaura-file-uploads',
      BUCKET_URL: process.env.AWS_S3_BUCKET_URL || 'https://vaura-file-uploads.s3.ap-south-1.amazonaws.com'
    }
  },
  REGISTRATION_LINK_EXPIRY: parseInt(process.env.REGISTRATION_LINK_EXPIRY) || 720 // 30 days (24 hours * 30 days)
}; 