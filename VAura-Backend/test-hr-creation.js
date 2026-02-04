const mongoose = require('mongoose');
const HR = require('./models/HRModel');
require('dotenv').config();

async function testHRCreation() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vaura-dev');
    console.log('Connected to MongoDB');

    // Test creating an HR account without password (should work)
    console.log('Testing HR creation without password (isRegistered: false)...');
    
    const testHR = new HR({
      firstName: 'Test',
      lastName: 'HR',
      email: 'testhr@example.com',
      phone: '+1234567890',
      companies: [], // Empty array for now
      isActive: true,
      isRegistered: false, // This should make password optional
      createdBy: new mongoose.Types.ObjectId(), // Dummy admin ID
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await testHR.save();
    console.log('✅ HR created successfully without password');

    // Test creating an HR account with password (should work)
    console.log('Testing HR creation with password (isRegistered: true)...');
    
    const testHRWithPassword = new HR({
      firstName: 'Test',
      lastName: 'HR2',
      email: 'testhr2@example.com',
      phone: '+1234567891',
      password: 'TestPassword123!',
      department: 'Human Resources',
      position: 'HR Manager',
      employeeId: 'HR123456',
      companies: [], // Empty array for now
      isActive: true,
      isRegistered: true, // This should require password
      createdBy: new mongoose.Types.ObjectId(), // Dummy admin ID
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await testHRWithPassword.save();
    console.log('✅ HR created successfully with password');

    // Test creating an HR account with isRegistered: true but no password (should fail)
    console.log('Testing HR creation with isRegistered: true but no password (should fail)...');
    
    try {
      const testHRInvalid = new HR({
        firstName: 'Test',
        lastName: 'HR3',
        email: 'testhr3@example.com',
        phone: '+1234567892',
        companies: [], // Empty array for now
        isActive: true,
        isRegistered: true, // This should require password
        createdBy: new mongoose.Types.ObjectId(), // Dummy admin ID
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await testHRInvalid.save();
      console.log('❌ This should have failed but didn\'t');
    } catch (error) {
      console.log('✅ Correctly failed validation:', error.message);
    }

    console.log('All tests completed successfully!');

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Only run if this file is executed directly
if (require.main === module) {
  testHRCreation();
}

module.exports = { testHRCreation }; 