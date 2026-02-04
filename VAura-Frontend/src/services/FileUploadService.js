import axios from 'axios';
import config from '../config/config.js';

const API_BASE_URL = config.API_BASE_URL;

class FileUploadService {
  /**
   * Get authentication headers including selected company
   * @returns {Object} - Headers object
   */
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    const selectedCompany = JSON.parse(localStorage.getItem('selectedCompany') || 'null');
    
    const headers = {
      'Authorization': `Bearer ${token}`
    };
    
    // Add company header if selected
    if (selectedCompany && selectedCompany._id) {
      headers['X-Selected-Company'] = selectedCompany._id;
    }
    
    return headers;
  }

  /**
   * Upload employee document
   * @param {File} file - File to upload
   * @param {string} employeeId - Employee ID
   * @param {string} documentType - Type of document
   * @returns {Promise<Object>} - Upload result
   */
  async uploadEmployeeDocument(file, employeeId, documentType) {
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('employeeId', employeeId);
      formData.append('documentType', documentType);

      const authHeaders = this.getAuthHeaders();
      const response = await axios.post(
        `${API_BASE_URL}/upload/employee-document`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...authHeaders,
          },
        }
      );

      // After successful upload, update the employee record with document info
      if (response.data.success) {
        await this.updateEmployeeDocument(employeeId, {
          documentType,
          fileName: response.data.data.fileName,
          fileUrl: response.data.data.fileUrl,
          notes: ''
        });
      }

      return response.data;
    } catch (error) {
      console.error('File upload error:', error);
      throw new Error(error.response?.data?.message || 'Failed to upload file');
    }
  }

  /**
   * Update employee document in database
   * @param {string} employeeId - Employee ID
   * @param {Object} documentData - Document data
   * @returns {Promise<Object>} - Update result
   */
  async updateEmployeeDocument(employeeId, documentData) {
    try {
      const authHeaders = this.getAuthHeaders();
      const response = await axios.put(
        `${API_BASE_URL}/hr/employees/${employeeId}/documents`,
        documentData,
        {
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Update employee document error:', error);
      throw new Error(error.response?.data?.message || 'Failed to update employee document');
    }
  }

  /**
   * Upload bank document
   * @param {File} file - File to upload
   * @param {string} employeeId - Employee ID
   * @returns {Promise<Object>} - Upload result
   */
  async uploadBankDocument(file, employeeId) {
    try {
      const formData = new FormData();
      formData.append('bankDocument', file);
      formData.append('employeeId', employeeId);

      const authHeaders = this.getAuthHeaders();
      const response = await axios.post(
        `${API_BASE_URL}/upload/bank-document`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...authHeaders,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Bank document upload error:', error);
      throw new Error(error.response?.data?.message || 'Failed to upload bank document');
    }
  }

  /**
   * Upload multiple employee documents
   * @param {Array} files - Array of files with metadata
   * @param {string} employeeId - Employee ID
   * @returns {Promise<Object>} - Upload results
   */
  async uploadMultipleDocuments(files, employeeId) {
    const uploadPromises = files.map(async (fileData) => {
      try {
        const result = await this.uploadEmployeeDocument(
          fileData.file,
          employeeId,
          fileData.documentType
        );
        return {
          success: true,
          documentType: fileData.documentType,
          fileName: result.data.fileName,
          fileUrl: result.data.fileUrl,
        };
      } catch (error) {
        return {
          success: false,
          documentType: fileData.documentType,
          error: error.message,
        };
      }
    });

    return Promise.all(uploadPromises);
  }
}

export default new FileUploadService();
