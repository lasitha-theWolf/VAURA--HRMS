const multer = require('multer');
const s3UploadService = require('../services/S3UploadService');
const logger = require('../utils/logger');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type - more permissive for employee documents
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
    }
  },
});

class UploadController {
  /**
   * Upload company logo
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async uploadCompanyLogo(req, res) {
    try {
      // Use multer middleware to handle file upload
      upload.single('logo')(req, res, async (err) => {
        if (err) {
          logger.error('File upload error', err);
          return res.status(400).json({
            success: false,
            message: err.message || 'File upload failed',
          });
        }

        if (!req.file) {
          return res.status(400).json({
            success: false,
            message: 'No file uploaded',
          });
        }

        // Validate file
        const validation = s3UploadService.validateFile(req.file);
        if (!validation.isValid) {
          return res.status(400).json({
            success: false,
            message: 'File validation failed',
            errors: validation.errors,
          });
        }

        // Upload to S3
        const uploadResult = await s3UploadService.uploadFile(
          req.file.buffer,
          req.file.originalname,
          'company-logos',
          req.file.mimetype
        );

        res.json({
          success: true,
          message: 'Logo uploaded successfully',
          data: {
            fileName: uploadResult.fileName,
            fileUrl: uploadResult.fileUrl,
          },
        });
      });
    } catch (error) {
      logger.error('Upload company logo error', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Delete company logo
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteCompanyLogo(req, res) {
    try {
      const { fileUrl } = req.body;

      if (!fileUrl) {
        return res.status(400).json({
          success: false,
          message: 'File URL is required',
        });
      }

      // Extract file name from URL
      const fileName = s3UploadService.extractFileNameFromUrl(fileUrl);
      if (!fileName) {
        return res.status(400).json({
          success: false,
          message: 'Invalid file URL',
        });
      }

      // Delete from S3
      await s3UploadService.deleteFile(fileName);

      res.json({
        success: true,
        message: 'Logo deleted successfully',
      });
    } catch (error) {
      logger.error('Delete company logo error', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Upload employee document
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async uploadEmployeeDocument(req, res) {
    try {
      // Use multer middleware to handle file upload
      upload.single('document')(req, res, async (err) => {
        if (err) {
          logger.error('File upload error', err);
          return res.status(400).json({
            success: false,
            message: err.message || 'File upload failed',
          });
        }

        if (!req.file) {
          return res.status(400).json({
            success: false,
            message: 'No file uploaded',
          });
        }

        const { employeeId, documentType } = req.body;

        if (!employeeId || !documentType) {
          return res.status(400).json({
            success: false,
            message: 'Employee ID and document type are required',
          });
        }

        // Validate file - allow PDFs and images for employee documents
        const allowedTypes = [
          'image/jpeg', 'image/png', 'image/gif', 'image/webp',
          'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        const maxSize = 10 * 1024 * 1024; // 10MB for documents
        const validation = s3UploadService.validateFile(req.file, allowedTypes, maxSize);
        if (!validation.isValid) {
          return res.status(400).json({
            success: false,
            message: validation.errors.join(', '),
          });
        }

        // Upload to S3
        const uploadResult = await s3UploadService.uploadEmployeeDocument(
          req.file.buffer,
          req.file.originalname,
          employeeId,
          documentType,
          req.file.mimetype
        );

        res.json({
          success: true,
          message: 'Document uploaded successfully',
          data: {
            fileName: uploadResult.fileName,
            fileUrl: uploadResult.fileUrl,
            documentType,
            employeeId,
          },
        });
      });
    } catch (error) {
      logger.error('Upload employee document error', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload document',
      });
    }
  }

  /**
   * Upload bank document
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async uploadBankDocument(req, res) {
    try {
      // Use multer middleware to handle file upload
      upload.single('bankDocument')(req, res, async (err) => {
        if (err) {
          logger.error('Bank document upload error', err);
          return res.status(400).json({
            success: false,
            message: err.message || 'File upload failed',
          });
        }

        if (!req.file) {
          return res.status(400).json({
            success: false,
            message: 'No file uploaded',
          });
        }

        const { employeeId } = req.body;

        if (!employeeId) {
          return res.status(400).json({
            success: false,
            message: 'Employee ID is required',
          });
        }

        // Validate file - allow PDFs and images for bank documents
        const allowedTypes = [
          'image/jpeg', 'image/png', 'image/gif', 'image/webp',
          'application/pdf', 
          'application/msword', 
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        const maxSize = 10 * 1024 * 1024; // 10MB for documents
        const validation = s3UploadService.validateFile(req.file, allowedTypes, maxSize);
        if (!validation.isValid) {
          return res.status(400).json({
            success: false,
            message: validation.errors.join(', '),
          });
        }

        // Upload to S3 with specific folder for bank documents
        const uploadResult = await s3UploadService.uploadEmployeeDocument(
          req.file.buffer,
          req.file.originalname,
          employeeId,
          'bank-document',
          req.file.mimetype
        );

        res.json({
          success: true,
          message: 'Bank document uploaded successfully',
          data: {
            fileName: uploadResult.fileName,
            fileUrl: uploadResult.fileUrl,
            fileSize: req.file.size,
            uploadDate: new Date(),
          },
        });
      });
    } catch (error) {
      logger.error('Upload bank document error', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload bank document',
        error: error.message,
      });
    }
  }

  /**
   * Get upload configuration for frontend
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUploadConfig(req, res) {
    try {
      res.json({
        success: true,
        data: {
          maxFileSize: 5 * 1024 * 1024, // 5MB
          allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
          uploadEndpoint: '/api/upload/company-logo',
        },
      });
    } catch (error) {
      logger.error('Get upload config error', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }
}

module.exports = new UploadController(); 