const mongoose = require('mongoose');
const SystemAdmin = require('../models/AdminModel');
const config = require('../config/config');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(config.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedSystemAdmins = async () => {
  try {
    console.log('🌱 Starting System Admin seeding...');

    // Check if super system admin already exists
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@vaura.com';
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!';
    
    const existingSuperSystemAdmin = await SystemAdmin.findOne({ email: superAdminEmail });
    
    if (!existingSuperSystemAdmin) {
      const superSystemAdmin = new SystemAdmin({
        firstName: process.env.SUPER_ADMIN_FIRSTNAME || 'Super',
        lastName: process.env.SUPER_ADMIN_LASTNAME || 'Admin',
        email: superAdminEmail,
        password: superAdminPassword,
        isActive: true,
        isRegistered: true,
        emailNotifications: true,
        securityAlerts: true,
        lastPasswordChange: new Date(),
        failedLoginAttempts: 0,
        passwordResetAttempts: 0
      });

      await superSystemAdmin.save();
      console.log('✅ Super System Admin created successfully!');
    } else {
      console.log('ℹ️  Super System Admin already exists');
    }

    // Check if default system admin already exists
    const existingSystemAdmin = await SystemAdmin.findOne({ email: 'systemadmin@vaura.com' });
    
    if (!existingSystemAdmin) {
      const systemAdmin = new SystemAdmin({
        firstName: 'System',
        lastName: 'Administrator',
        email: 'systemadmin@vaura.com',
        password: 'SystemAdmin123!',
        isActive: true,
        isRegistered: true,
        emailNotifications: true,
        securityAlerts: true,
        lastPasswordChange: new Date(),
        failedLoginAttempts: 0,
        passwordResetAttempts: 0
      });

      await systemAdmin.save();
      console.log('✅ Default System Admin created successfully!');
    } else {
      console.log('ℹ️  Default System Admin already exists');
    }

    // Create optional test system admins
    const testEmails = [
          'testadmin@vaura.com',
    'demoadmin@vaura.com'
    ];

    for (const email of testEmails) {
      const existingTestAdmin = await SystemAdmin.findOne({ email });
      
      if (!existingTestAdmin) {
        const testAdmin = new SystemAdmin({
          firstName: 'Test',
          lastName: 'Administrator',
          email: email,
          password: 'TestAdmin123!',
          isActive: true,
          isRegistered: true,
          emailNotifications: true,
          securityAlerts: true,
          lastPasswordChange: new Date(),
          failedLoginAttempts: 0,
          passwordResetAttempts: 0
        });

        await testAdmin.save();
        console.log(`✅ Test System Admin (${email}) created successfully!`);
      } else {
        console.log(`ℹ️  Test System Admin (${email}) already exists`);
      }
    }

    // Get all system admins for summary
    const allSystemAdmins = await SystemAdmin.find({});
    
    console.log('\n📊 System Admin Seeding Summary:');
    console.log('================================');
    console.log(`Total System Admins: ${allSystemAdmins.length}`);
    
    console.log('\n🔐 Login Credentials:');
    console.log('====================');
    console.log('1. Super Admin:');
    console.log('   Email:', process.env.SUPER_ADMIN_EMAIL || 'superadmin@vaura.com');
    console.log('   Password: [Set via SUPER_ADMIN_PASSWORD env variable]');
    console.log('');
    console.log('2. Default Admin:');
    console.log('   Email: systemadmin@vaura.com');
    console.log('   Password: SystemAdmin123!');
    console.log('');
    console.log('3. Test Admins:');
    console.log('   Email: testadmin@vaura.com');
    console.log('   Password: TestAdmin123!');
    console.log('   Email: demoadmin@vaura.com');
    console.log('   Password: TestAdmin123!');
    
    console.log('\n🛡️  Security Features Enabled:');
    console.log('==============================');
    console.log('✅ Account lockout after 5 failed attempts');
    console.log('✅ 30-minute lockout period');
    console.log('✅ Password reset functionality');
    console.log('✅ Email notifications');
    console.log('✅ Security alerts');
    console.log('✅ Two-factor authentication ready');
    console.log('✅ Audit trail logging');
    
    console.log('\n🎉 System Admin seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding system admins:', error);
    throw error;
  }
};

const clearSystemAdmins = async () => {
  try {
    await SystemAdmin.deleteMany({});
    console.log('🗑️  All system admins cleared successfully!');
  } catch (error) {
    console.error('❌ Error clearing system admins:', error);
    throw error;
  }
};

const createSystemAdmin = async (adminData) => {
  try {
    const systemAdmin = new SystemAdmin({
      ...adminData,
      isActive: true,
      isRegistered: true,
      emailNotifications: true,
      securityAlerts: true,
      lastPasswordChange: new Date(),
      failedLoginAttempts: 0,
      passwordResetAttempts: 0
    });

    await systemAdmin.save();
    console.log(`✅ Custom System Admin (${adminData.email}) created successfully!`);
    return systemAdmin;
  } catch (error) {
    console.error('❌ Error creating custom system admin:', error);
    throw error;
  }
};

// Check command line arguments
const args = process.argv.slice(2);

if (args.includes('--clear')) {
  clearSystemAdmins();
} else if (args.includes('--create')) {
  const adminData = {
    firstName: 'Custom',
    lastName: 'Admin',
            email: 'customadmin@vaura.com',
    password: 'CustomAdmin123!'
  };
  createSystemAdmin(adminData);
} else {
  seedSystemAdmins();
} 