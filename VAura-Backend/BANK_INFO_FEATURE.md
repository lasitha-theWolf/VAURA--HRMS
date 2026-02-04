# Bank Information Feature Documentation

## Overview
This document describes the Bank Information feature added to the VAura HRMS system. This feature allows HR personnel to store and manage employee banking details securely, including bank documents.

## Features Added

### 1. Database Schema Updates
**File:** `models/EmployeeModel.js`

Added the following fields to the `bankInfo` object in the Employee schema:

```javascript
bankInfo: {
  bankName: String,           // Existing
  branchName: String,         // NEW
  accountNumber: String,      // Existing
  accountHolderName: String,  // NEW
  routingNumber: String,      // Existing
  accountType: String,        // Existing (enum: 'checking', 'savings')
  attachment: {               // NEW
    fileName: String,
    fileUrl: String,
    fileSize: Number,
    uploadDate: Date,
    notes: String
  }
}
```

### 2. File Upload Support
**File:** `controllers/UploadController.js`

Added a new method `uploadBankDocument` to handle bank document uploads:

- **Endpoint:** `POST /api/upload/bank-document`
- **Authentication:** Required (HR token)
- **File Types Allowed:** 
  - PDF (.pdf)
  - Images (JPEG, PNG, GIF, WebP)
  - Word Documents (.doc, .docx)
- **Max File Size:** 10MB
- **Storage:** AWS S3 (in `employee-documents/bank-document/` folder)

**Request Format:**
```javascript
FormData {
  bankDocument: File,
  employeeId: String
}
```

**Response Format:**
```json
{
  "success": true,
  "message": "Bank document uploaded successfully",
  "data": {
    "fileName": "bank-document-1234567890.pdf",
    "fileUrl": "https://s3.amazonaws.com/bucket/path/to/file.pdf",
    "fileSize": 123456,
    "uploadDate": "2025-10-05T12:00:00.000Z"
  }
}
```

### 3. API Routes
**File:** `routes/UploadRoutes.js`

Added new route:
```javascript
router.post('/bank-document', protect, uploadController.uploadBankDocument);
```

### 4. Migration Script
**File:** `migrations/add-bank-info-fields.js`

Created a migration script to add the new bank information fields to existing employee records.

**Usage:**
```bash
node migrations/add-bank-info-fields.js
```

**What it does:**
- Adds `branchName` field to all existing employees
- Adds `accountHolderName` field to all existing employees
- Adds `attachment` object to all existing employees
- Initializes fields with empty/default values
- Provides detailed migration summary

## Frontend Integration

### 1. Add Employee Form
**File:** `VAura-Frontend/src/pages/HR/EmployeeManagement/AddEmployeeEnhanced.jsx`

Added bank information fields in Step 4 (Address & Contact):
- Bank Name
- Branch Name (NEW)
- Account Number
- Account Holder Name (NEW)
- Routing Number
- Account Type
- Bank Document Upload (NEW)

### 2. Edit Employee Form
**File:** `VAura-Frontend/src/pages/HR/EmployeeManagement/EditEmployee.jsx`

Added the same bank information fields with pre-populated data from the employee record.

### 3. Employee Profile View
**File:** `VAura-Frontend/src/pages/HR/EmployeeManagement/EmployeeProfile.jsx`

Added a Bank Information section in the Salary tab displaying:
- Bank Name
- Branch Name
- Account Number (masked for security: ****1234)
- Account Holder Name
- Bank Document with "View" button

## Security Considerations

### 1. Data Protection
- **Account Number Masking:** Account numbers are masked in the UI, showing only the last 4 digits
- **Access Control:** Only authenticated HR personnel can access bank information
- **Company Filtering:** HR can only view/edit bank info for employees in their selected company

### 2. File Upload Security
- **File Type Validation:** Only allowed file types can be uploaded
- **File Size Limits:** Maximum 10MB per file
- **Secure Storage:** Files are stored in AWS S3 with proper access controls
- **Virus Scanning:** Consider implementing virus scanning for uploaded files (future enhancement)

### 3. Data Transmission
- All API calls use HTTPS
- JWT authentication required for all endpoints
- File uploads use multipart/form-data with proper validation

## API Endpoints Summary

### Employee Management
- `POST /api/hr/employees` - Create employee (includes bankInfo)
- `PUT /api/hr/employees/:id` - Update employee (includes bankInfo)
- `GET /api/hr/employees/:id` - Get employee (includes bankInfo)

### File Upload
- `POST /api/upload/bank-document` - Upload bank document
- `POST /api/upload/employee-document` - Upload general employee document (can also be used for bank docs)

## Usage Examples

### 1. Creating an Employee with Bank Info

```javascript
const employeeData = {
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  // ... other fields
  bankInfo: {
    bankName: "Chase Bank",
    branchName: "Downtown Branch",
    accountNumber: "1234567890",
    accountHolderName: "John Doe",
    routingNumber: "021000021",
    accountType: "checking",
    attachment: {
      fileName: "bank-statement.pdf",
      fileUrl: "https://s3.amazonaws.com/...",
      fileSize: 123456,
      uploadDate: new Date()
    }
  }
};

const response = await fetch('/api/hr/employees', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(employeeData)
});
```

### 2. Uploading a Bank Document

```javascript
const formData = new FormData();
formData.append('bankDocument', file);
formData.append('employeeId', employeeId);

const response = await fetch('/api/upload/bank-document', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const result = await response.json();
// Use result.data to update employee's bankInfo.attachment
```

### 3. Updating Employee Bank Info

```javascript
const updateData = {
  bankInfo: {
    bankName: "Updated Bank",
    branchName: "New Branch",
    accountNumber: "9876543210",
    accountHolderName: "John Doe",
    routingNumber: "021000021",
    accountType: "savings",
    attachment: {
      fileName: "new-bank-doc.pdf",
      fileUrl: "https://s3.amazonaws.com/...",
      fileSize: 234567,
      uploadDate: new Date()
    }
  }
};

const response = await fetch(`/api/hr/employees/${employeeId}`, {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(updateData)
});
```

## Testing

### Manual Testing Checklist

#### Backend
- [ ] Create employee with bank information
- [ ] Update employee bank information
- [ ] Upload bank document
- [ ] Retrieve employee with bank information
- [ ] Verify file storage in S3
- [ ] Test file type validation
- [ ] Test file size limits
- [ ] Test authentication requirements

#### Frontend
- [ ] Add employee with bank information
- [ ] Edit employee bank information
- [ ] Upload bank document
- [ ] View bank information in profile
- [ ] Verify account number masking
- [ ] Test file upload UI
- [ ] Test form validation
- [ ] Test error handling

#### Migration
- [ ] Run migration script on test database
- [ ] Verify all employees have new fields
- [ ] Check data integrity
- [ ] Test with empty database
- [ ] Test with existing bank data

## Future Enhancements

1. **Encryption:** Implement field-level encryption for sensitive bank data
2. **Audit Logging:** Track all changes to bank information
3. **Multi-Currency Support:** Add currency field for international accounts
4. **Bank Verification:** Integrate with bank verification APIs
5. **Document Expiry:** Add expiry date tracking for bank documents
6. **Bulk Upload:** Support bulk bank information updates via CSV
7. **Payment Integration:** Connect with payroll systems for direct deposits
8. **Document Versioning:** Keep history of bank document updates

## Troubleshooting

### Common Issues

**Issue:** Bank document upload fails
- **Solution:** Check file size (max 10MB) and file type (PDF, images, Word docs only)

**Issue:** Cannot see bank information
- **Solution:** Verify HR has access to the employee's company and proper permissions

**Issue:** Migration script fails
- **Solution:** Check MongoDB connection string and ensure database is accessible

**Issue:** Account number not displaying
- **Solution:** Verify the account number is stored correctly and has at least 4 digits

## Support

For issues or questions regarding the Bank Information feature:
1. Check this documentation
2. Review the migration script output
3. Check server logs for errors
4. Contact the development team

## Version History

- **v1.0.0** (2025-10-05): Initial release
  - Added branchName field
  - Added accountHolderName field
  - Added attachment support
  - Created migration script
  - Updated frontend forms and views
