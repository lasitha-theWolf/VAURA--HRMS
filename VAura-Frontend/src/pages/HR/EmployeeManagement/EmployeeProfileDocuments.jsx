import React from 'react';
import { FileText, Download, File, Calendar, Eye } from 'lucide-react';

const EmployeeProfileDocuments = ({ employee, isDark }) => {
  // Helper function to format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Helper function to format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Helper function to get file extension
  const getFileExtension = (fileName) => {
    if (!fileName) return '';
    return fileName.split('.').pop().toUpperCase();
  };

  // Helper function to handle document download
  const handleDownload = (fileUrl, fileName) => {
    if (!fileUrl) {
      console.error('No file URL available');
      return;
    }
    
    // Create a temporary link element to trigger download
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName || 'document';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper function to handle document preview
  const handlePreview = (fileUrl) => {
    if (!fileUrl) {
      console.error('No file URL available');
      return;
    }
    window.open(fileUrl, '_blank');
  };

  // Document card component
  const DocumentCard = ({ document, title, category, iconColor = 'blue' }) => {
    if (!document || !document.fileName) return null;

    const colorClasses = {
      blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
      green: 'text-green-600 bg-green-50 dark:bg-green-900/20',
      yellow: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20',
      orange: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20'
    };

    return (
      <div className={`p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow duration-200 ${
        isDark ? 'bg-gray-800/50' : 'bg-white'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <div className={`p-2 rounded-lg ${colorClasses[iconColor]}`}>
              <FileText className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                {title}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                {document.fileName}
              </p>
              <div className="flex items-center space-x-4 mt-1">
                <span className="text-xs text-gray-500 dark:text-gray-500">
                  {getFileExtension(document.fileName)}
                </span>
                {document.uploadDate && (
                  <span className="text-xs text-gray-500 dark:text-gray-500 flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(document.uploadDate)}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2 ml-3">
            <button
              onClick={() => handlePreview(document.fileUrl)}
              className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
              title="Preview"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleDownload(document.fileUrl, document.fileName)}
              className={`p-2 ${colorClasses[iconColor]} hover:opacity-80 rounded-lg transition-opacity`}
              title="Download"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Check if there are any documents
  const hasDocuments = employee.documents && Object.keys(employee.documents).some(key => {
    const doc = employee.documents[key];
    return doc && (doc.fileName || (Array.isArray(doc) && doc.length > 0));
  });

  if (!hasDocuments) {
    return (
      <div className="text-center py-12">
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
          isDark ? 'bg-gray-800' : 'bg-gray-100'
        }`}>
          <File className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className={`text-lg font-semibold mb-2 ${
          isDark ? 'text-gray-300' : 'text-gray-600'
        }`}>
          No Documents Available
        </h3>
        <p className={`text-sm ${
          isDark ? 'text-gray-500' : 'text-gray-400'
        }`}>
          Documents will appear here once uploaded
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Onboarding Documents */}
      <div>
        <div className="flex items-center mb-4">
          <div className="w-1 h-6 bg-blue-600 rounded-full mr-3"></div>
          <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400">
            Onboarding Documents
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DocumentCard 
            document={employee.documents?.appointmentLetter} 
            title="Appointment Letter" 
            category="onboarding"
            iconColor="blue"
          />
          <DocumentCard 
            document={employee.documents?.offerLetter} 
            title="Offer Letter" 
            category="onboarding"
            iconColor="blue"
          />
          <DocumentCard 
            document={employee.documents?.policeReport} 
            title="Police Report" 
            category="onboarding"
            iconColor="blue"
          />
          <DocumentCard 
            document={employee.documents?.personalDetailForm} 
            title="Personal Detail Form" 
            category="onboarding"
            iconColor="blue"
          />
          <DocumentCard 
            document={employee.documents?.bCard} 
            title="B Card" 
            category="onboarding"
            iconColor="blue"
          />
          <DocumentCard 
            document={employee.documents?.idPhoto} 
            title="ID Photo" 
            category="onboarding"
            iconColor="blue"
          />
        </div>
      </div>

      {/* Standard Documents */}
      <div>
        <div className="flex items-center mb-4">
          <div className="w-1 h-6 bg-green-600 rounded-full mr-3"></div>
          <h3 className="text-lg font-semibold text-green-600 dark:text-green-400">
            Standard Documents
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DocumentCard 
            document={employee.documents?.resume} 
            title="Resume" 
            category="standard"
            iconColor="green"
          />
          <DocumentCard 
            document={employee.documents?.idProof} 
            title="ID Proof" 
            category="standard"
            iconColor="green"
          />
          <DocumentCard 
            document={employee.documents?.addressProof} 
            title="Address Proof" 
            category="standard"
            iconColor="green"
          />
          <DocumentCard 
            document={employee.documents?.contract} 
            title="Contract" 
            category="standard"
            iconColor="green"
          />
          <DocumentCard 
            document={employee.documents?.medicalCertificate} 
            title="Medical Certificate" 
            category="standard"
            iconColor="green"
          />
          <DocumentCard 
            document={employee.documents?.backgroundCheck} 
            title="Background Check" 
            category="standard"
            iconColor="green"
          />
        </div>
      </div>

      {/* Payroll Documents */}
      <div>
        <div className="flex items-center mb-4">
          <div className="w-1 h-6 bg-yellow-600 rounded-full mr-3"></div>
          <h3 className="text-lg font-semibold text-yellow-600 dark:text-yellow-400">
            Payroll Documents
          </h3>
        </div>
        <div className="space-y-4">
          {/* Pay Slips */}
          {employee.documents?.paySlips && employee.documents.paySlips.length > 0 && (
            <div>
              <h4 className="font-medium mb-3 text-gray-700 dark:text-gray-300">Pay Slips</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {employee.documents.paySlips.map((payslip, index) => (
                  <div key={index} className={`p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow duration-200 ${
                    isDark ? 'bg-gray-800/50' : 'bg-white'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                            {payslip.fileName}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {payslip.month} {payslip.year}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-3">
                        <button
                          onClick={() => handlePreview(payslip.fileUrl)}
                          className="p-1 text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded transition-colors"
                          title="Preview"
                        >
                          <Eye className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDownload(payslip.fileUrl, payslip.fileName)}
                          className="p-1 text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 hover:opacity-80 rounded transition-opacity"
                          title="Download"
                        >
                          <Download className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Salary Zip Files */}
          {employee.documents?.salaryZipFiles && employee.documents.salaryZipFiles.length > 0 && (
            <div>
              <h4 className="font-medium mb-3 text-gray-700 dark:text-gray-300">Salary Zip Files</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {employee.documents.salaryZipFiles.map((zipFile, index) => (
                  <div key={index} className={`p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow duration-200 ${
                    isDark ? 'bg-gray-800/50' : 'bg-white'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                            {zipFile.fileName}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {zipFile.period}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-3">
                        <button
                          onClick={() => handlePreview(zipFile.fileUrl)}
                          className="p-1 text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded transition-colors"
                          title="Preview"
                        >
                          <Eye className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDownload(zipFile.fileUrl, zipFile.fileName)}
                          className="p-1 text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 hover:opacity-80 rounded transition-opacity"
                          title="Download"
                        >
                          <Download className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfileDocuments;
