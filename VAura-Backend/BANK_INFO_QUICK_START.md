# Bank Information Feature - Quick Start Guide

## 🚀 Getting Started

### Step 1: Run Migration (One-time setup)
```bash
cd VAura-Backend
node migrations/add-bank-info-fields.js
```

This will add the new bank information fields to all existing employee records.

### Step 2: Restart Backend Server
```bash
npm start
```

The backend is now ready to handle bank information with the new fields.

---

## 📝 New Fields Available

### Bank Information Fields
1. **Bank Name** - Name of the bank
2. **Branch Name** ⭐ NEW - Specific branch location
3. **Account Number** - Employee's account number
4. **Account Holder Name** ⭐ NEW - Name on the account
5. **Routing Number** - Bank routing number
6. **Account Type** - Checking or Savings
7. **Bank Document** ⭐ NEW - Upload bank statement or void check

---

## 🔧 API Usage

### Upload Bank Document
```javascript
// Endpoint
POST /api/upload/bank-document

// Headers
Authorization: Bearer <token>
Content-Type: multipart/form-data

// Body (FormData)
{
  bankDocument: File,
  employeeId: "employee_id_here"
}

// Response
{
  "success": true,
  "message": "Bank document uploaded successfully",
  "data": {
    "fileName": "bank-doc-123.pdf",
    "fileUrl": "https://s3.amazonaws.com/...",
    "fileSize": 123456,
    "uploadDate": "2025-10-05T12:00:00.000Z"
  }
}
```

### Create/Update Employee with Bank Info
```javascript
// Endpoint
POST /api/hr/employees
PUT /api/hr/employees/:id

// Body
{
  "firstName": "John",
  "lastName": "Doe",
  // ... other fields
  "bankInfo": {
    "bankName": "Chase Bank",
    "branchName": "Downtown Branch",
    "accountNumber": "1234567890",
    "accountHolderName": "John Doe",
    "routingNumber": "021000021",
    "accountType": "checking",
    "attachment": {
      "fileName": "bank-statement.pdf",
      "fileUrl": "https://s3.amazonaws.com/...",
      "fileSize": 123456,
      "uploadDate": "2025-10-05T12:00:00.000Z"
    }
  }
}
```

---

## 💻 Frontend Usage

### Add Employee
1. Navigate to **HR Dashboard → Employee Management → Add Employee**
2. Fill in employee details through the multi-step form
3. In **Step 4 (Address & Contact)**, scroll to **Bank Information** section
4. Fill in all bank details
5. Click **Upload** to attach a bank document (optional)
6. Complete the form and submit

### Edit Employee
1. Navigate to **HR Dashboard → Employee Management → All Employees**
2. Click **Edit** on any employee
3. Go to **Step 3 (Address & Contact)**
4. Update bank information as needed
5. Upload new bank document if required
6. Save changes

### View Bank Information
1. Navigate to **HR Dashboard → Employee Management → All Employees**
2. Click **View** on any employee
3. Go to **Salary** tab
4. Scroll to **Bank Information** section
5. View all bank details (account number is masked for security)
6. Click **View** button to open bank document

---

## 🔒 Security Features

### Data Protection
- ✅ Account numbers are masked (shows only last 4 digits)
- ✅ Only authenticated HR can access bank information
- ✅ Company-based access control
- ✅ Secure file storage in AWS S3

### File Upload Security
- ✅ File type validation (PDF, images, Word docs only)
- ✅ File size limit (10MB max)
- ✅ Secure transmission via HTTPS
- ✅ JWT authentication required

---

## 📋 Supported File Types

### Bank Documents
- **PDF** (.pdf) - Recommended
- **Images** (.jpg, .jpeg, .png, .gif, .webp)
- **Word Documents** (.doc, .docx)

**Maximum File Size:** 10MB

---

## ✅ Testing Checklist

### After Migration
- [ ] All existing employees have new bank info fields
- [ ] No data loss or corruption
- [ ] Backend server starts successfully

### Functionality Tests
- [ ] Can add employee with bank information
- [ ] Can edit employee bank information
- [ ] Can upload bank document
- [ ] Can view bank information in profile
- [ ] Account number is properly masked
- [ ] Bank document can be viewed/downloaded

### Security Tests
- [ ] Unauthenticated users cannot access bank info
- [ ] HR can only access their company's employee bank info
- [ ] Invalid file types are rejected
- [ ] Files over 10MB are rejected

---

## 🐛 Troubleshooting

### Migration Issues
**Problem:** Migration script fails to connect to database
```bash
# Solution: Check your .env file
MONGODB_URI=mongodb://localhost:27017/vaura
```

**Problem:** Migration shows 0 employees
```bash
# Solution: Verify database name and connection
# Check if employees exist in the database
```

### Upload Issues
**Problem:** Bank document upload fails
```bash
# Check:
1. File size < 10MB
2. File type is allowed (PDF, images, Word docs)
3. AWS S3 credentials are configured
4. Employee ID is valid
```

**Problem:** Cannot see uploaded document
```bash
# Check:
1. File was successfully uploaded (check S3 bucket)
2. fileUrl is stored in employee record
3. User has permission to access the file
```

### Display Issues
**Problem:** Bank information not showing in profile
```bash
# Check:
1. Employee record has bankInfo object
2. User has access to the employee's company
3. Frontend is using latest code
```

---

## 📞 Support

### Common Commands
```bash
# Run migration
node migrations/add-bank-info-fields.js

# Check employee bank info in MongoDB
db.employees.findOne({}, { bankInfo: 1 })

# Restart backend
npm start

# Check logs
tail -f logs/app.log
```

### Need Help?
1. Check `BANK_INFO_FEATURE.md` for detailed documentation
2. Review server logs for error messages
3. Verify AWS S3 configuration
4. Contact development team

---

## 🎉 You're All Set!

The Bank Information feature is now fully integrated into your VAura HRMS system. You can now:
- ✅ Store comprehensive bank details for employees
- ✅ Upload and manage bank documents securely
- ✅ View bank information with proper security measures
- ✅ Track payment information for payroll processing

Happy managing! 🚀
