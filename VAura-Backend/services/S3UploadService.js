const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const config = require('../config/config');
const logger = require('../utils/logger');

class S3UploadService {
  constructor() {
    this.s3Client = new S3Client({
      region: config.AWS.S3.REGION,
      credentials: {
        accessKeyId: config.AWS.S3.ACCESS_KEY_ID,
        secretAccessKey: config.AWS.S3.SECRET_ACCESS_KEY,
      },
    });
    this.bucketName = config.AWS.S3.BUCKET_NAME;
    this.bucketUrl = config.AWS.S3.BUCKET_URL;
  }

  /**
   * Upload a file to S3
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original file name
   * @param {string} folder - Folder path in S3 (e.g., 'company-logos', 'user-avatars')
   * @param {string} contentType - MIME type of the file
   * @returns {Promise<Object>} - Upload result with URL
   */
  async uploadFile(fileBuffer, fileName, folder = 'uploads', contentType = 'application/octet-stream') {
    try {
      // Generate unique filename to prevent conflicts
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const fileExtension = fileName.split('.').pop();
      const uniqueFileName = `${folder}/${timestamp}-${randomString}.${fileExtension}`;

      const uploadParams = {
        Bucket: this.bucketName,
        Key: uniqueFileName,
        Body: fileBuffer,
        ContentType: contentType,
        CacheControl: 'max-age=31536000', // Cache for 1 year
      };

      const command = new PutObjectCommand(uploadParams);
      const result = await this.s3Client.send(command);

      const fileUrl = `${this.bucketUrl}/${uniqueFileName}`;

      logger.info('File uploaded successfully to S3', {
        fileName: uniqueFileName,
        fileUrl,
        bucket: this.bucketName,
        etag: result.ETag,
      });

      return {
        success: true,
        fileName: uniqueFileName,
        fileUrl,
        etag: result.ETag,
      };
    } catch (error) {
      logger.error('Failed to upload file to S3', error, { fileName, folder });
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  /**
   * Delete a file from S3
   * @param {string} fileName - File name in S3 (with folder path)
   * @returns {Promise<Object>} - Delete result
   */
  async deleteFile(fileName) {
    try {
      const deleteParams = {
        Bucket: this.bucketName,
        Key: fileName,
      };

      const command = new DeleteObjectCommand(deleteParams);
      const result = await this.s3Client.send(command);

      logger.info('File deleted successfully from S3', {
        fileName,
        bucket: this.bucketName,
      });

      return {
        success: true,
        fileName,
      };
    } catch (error) {
      logger.error('Failed to delete file from S3', error, { fileName });
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  /**
   * Extract file name from S3 URL
   * @param {string} fileUrl - Full S3 URL
   * @returns {string} - File name with folder path
   */
  extractFileNameFromUrl(fileUrl) {
    if (!fileUrl || !fileUrl.includes(this.bucketUrl)) {
      return null;
    }
    return fileUrl.replace(`${this.bucketUrl}/`, '');
  }

  /**
   * Validate file type and size
   * @param {Object} file - File object from multer
   * @param {Array} allowedTypes - Array of allowed MIME types
   * @param {number} maxSize - Maximum file size in bytes
   * @returns {Object} - Validation result
   */
  validateFile(file, allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'], maxSize = 5 * 1024 * 1024) {
    const errors = [];

    // Check file type
    if (!allowedTypes.includes(file.mimetype)) {
      errors.push(`File type ${file.mimetype} is not allowed. Allowed types: ${allowedTypes.join(', ')}`);
    }

    // Check file size
    if (file.size > maxSize) {
      const maxSizeMB = maxSize / (1024 * 1024);
      errors.push(`File size ${(file.size / (1024 * 1024)).toFixed(2)}MB exceeds maximum allowed size of ${maxSizeMB}MB`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Upload employee document
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original file name
   * @param {string} employeeId - Employee ID
   * @param {string} documentType - Type of document
   * @param {string} contentType - MIME type of the file
   * @returns {Promise<Object>} - Upload result with URL
   */
  async uploadEmployeeDocument(fileBuffer, fileName, employeeId, documentType, contentType) {
    const folder = `employees/${employeeId}/documents/${documentType}`;
    return this.uploadFile(fileBuffer, fileName, folder, contentType);
  }

  /**
   * Upload employee photo
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original file name
   * @param {string} employeeId - Employee ID
   * @param {string} contentType - MIME type of the file
   * @returns {Promise<Object>} - Upload result with URL
   */
  async uploadEmployeePhoto(fileBuffer, fileName, employeeId, contentType) {
    const folder = `employees/${employeeId}/photos`;
    return this.uploadFile(fileBuffer, fileName, folder, contentType);
  }

  /**
   * Upload warning letter
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original file name
   * @param {string} employeeId - Employee ID
   * @param {string} warningId - Warning ID
   * @param {string} contentType - MIME type of the file
   * @returns {Promise<Object>} - Upload result with URL
   */
  async uploadWarningDocument(fileBuffer, fileName, employeeId, warningId, contentType) {
    const folder = `employees/${employeeId}/warnings/${warningId}`;
    return this.uploadFile(fileBuffer, fileName, folder, contentType);
  }

  /**
   * Upload promotion document
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original file name
   * @param {string} employeeId - Employee ID
   * @param {string} promotionId - Promotion ID
   * @param {string} contentType - MIME type of the file
   * @returns {Promise<Object>} - Upload result with URL
   */
  async uploadPromotionDocument(fileBuffer, fileName, employeeId, promotionId, contentType) {
    const folder = `employees/${employeeId}/promotions/${promotionId}`;
    return this.uploadFile(fileBuffer, fileName, folder, contentType);
  }

  /**
   * Upload transfer document
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original file name
   * @param {string} employeeId - Employee ID
   * @param {string} transferId - Transfer ID
   * @param {string} contentType - MIME type of the file
   * @returns {Promise<Object>} - Upload result with URL
   */
  async uploadTransferDocument(fileBuffer, fileName, employeeId, transferId, contentType) {
    const folder = `employees/${employeeId}/transfers/${transferId}`;
    return this.uploadFile(fileBuffer, fileName, folder, contentType);
  }

  /**
   * Upload salary revision document
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original file name
   * @param {string} employeeId - Employee ID
   * @param {string} revisionId - Salary revision ID
   * @param {string} contentType - MIME type of the file
   * @returns {Promise<Object>} - Upload result with URL
   */
  async uploadSalaryRevisionDocument(fileBuffer, fileName, employeeId, revisionId, contentType) {
    const folder = `employees/${employeeId}/salary-revisions/${revisionId}`;
    return this.uploadFile(fileBuffer, fileName, folder, contentType);
  }

  /**
   * Upload resignation document
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original file name
   * @param {string} employeeId - Employee ID
   * @param {string} resignationId - Resignation ID
   * @param {string} contentType - MIME type of the file
   * @returns {Promise<Object>} - Upload result with URL
   */
  async uploadResignationDocument(fileBuffer, fileName, employeeId, resignationId, contentType) {
    const folder = `employees/${employeeId}/resignation/${resignationId}`;
    return this.uploadFile(fileBuffer, fileName, folder, contentType);
  }

  /**
   * Get allowed document types and their configurations
   * @returns {Object} - Document type configurations
   */
  getDocumentTypeConfig() {
    return {
      'appointment-letter': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Appointment Letter'
      },
      'offer-letter': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Offer Letter'
      },
      'police-report': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Police Report'
      },
      'personal-detail-form': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Personal Detail Form'
      },
      'b-card': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 5 * 1024 * 1024, // 5MB
        description: 'B Card'
      },
      'id-photo': {
        allowedTypes: ['image/jpeg', 'image/png'],
        maxSize: 2 * 1024 * 1024, // 2MB
        description: 'ID Photo'
      },
      'resume': {
        allowedTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Resume/CV'
      },
      'id-proof': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 5 * 1024 * 1024, // 5MB
        description: 'ID Proof'
      },
      'address-proof': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 5 * 1024 * 1024, // 5MB
        description: 'Address Proof'
      },
      'education-certificate': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Education Certificate'
      },
      'experience-certificate': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Experience Certificate'
      },
      'medical-certificate': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Medical Certificate'
      },
      'background-check': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Background Check'
      },
      'contract': {
        allowedTypes: ['application/pdf'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Employment Contract'
      },
      'pay-slip': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 5 * 1024 * 1024, // 5MB
        description: 'Pay Slip'
      },
      'salary-zip': {
        allowedTypes: ['application/zip', 'application/x-zip-compressed'],
        maxSize: 50 * 1024 * 1024, // 50MB
        description: 'Salary Documents ZIP'
      },
      'warning-letter': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Warning Letter'
      },
      'promotion-letter': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Promotion Letter'
      },
      'transfer-letter': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Transfer Letter'
      },
      'salary-revision-letter': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Salary Revision Letter'
      },
      'resignation-letter': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        maxSize: 10 * 1024 * 1024, // 10MB
        description: 'Resignation Letter'
      },
      'onboarding-document': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        maxSize: 15 * 1024 * 1024, // 15MB
        description: 'Onboarding Document'
      },
      'offboarding-document': {
        allowedTypes: ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        maxSize: 15 * 1024 * 1024, // 15MB
        description: 'Offboarding Document'
      }
    };
  }
}

module.exports = new S3UploadService(); 