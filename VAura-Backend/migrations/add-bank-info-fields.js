/**
 * Migration Script: Add Bank Information Fields
 * 
 * This script adds the new bank information fields (branchName, accountHolderName, attachment)
 * to existing employee records in the database.
 * 
 * New fields added:
 * - bankInfo.branchName
 * - bankInfo.accountHolderName
 * - bankInfo.attachment (with fileName, fileUrl, fileSize, uploadDate, notes)
 * 
 * Usage: node migrations/add-bank-info-fields.js
 */

const mongoose = require('mongoose');
const Employee = require('../models/EmployeeModel');
require('dotenv').config();

const migrateBankInfoFields = async () => {
  try {
    console.log('🚀 Starting bank information fields migration...');
    
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/vaura';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Find all employees
    const employees = await Employee.find({});
    console.log(`📊 Found ${employees.length} employees to migrate`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const employee of employees) {
      let needsUpdate = false;

      // Initialize bankInfo if it doesn't exist
      if (!employee.bankInfo) {
        employee.bankInfo = {};
        needsUpdate = true;
      }

      // Add branchName field if it doesn't exist
      if (employee.bankInfo.branchName === undefined) {
        employee.bankInfo.branchName = '';
        needsUpdate = true;
      }

      // Add accountHolderName field if it doesn't exist
      if (employee.bankInfo.accountHolderName === undefined) {
        employee.bankInfo.accountHolderName = '';
        needsUpdate = true;
      }

      // Add attachment field if it doesn't exist
      if (employee.bankInfo.attachment === undefined) {
        employee.bankInfo.attachment = {
          fileName: '',
          fileUrl: '',
          fileSize: 0,
          uploadDate: null,
          notes: ''
        };
        needsUpdate = true;
      }

      if (needsUpdate) {
        await employee.save();
        updatedCount++;
        console.log(`✅ Updated employee: ${employee.firstName} ${employee.lastName} (${employee.employeeId || employee.employeeNumber})`);
      } else {
        skippedCount++;
      }
    }

    console.log('\n📈 Migration Summary:');
    console.log(`   Total employees: ${employees.length}`);
    console.log(`   Updated: ${updatedCount}`);
    console.log(`   Skipped (already up-to-date): ${skippedCount}`);
    console.log('\n✅ Migration completed successfully!');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed');
    process.exit(0);
  }
};

// Run migration
migrateBankInfoFields();
