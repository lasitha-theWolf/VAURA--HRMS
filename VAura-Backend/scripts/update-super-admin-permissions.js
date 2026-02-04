const mongoose = require('mongoose');
const config = require('../config/config');
const HR = require('../models/HRModel');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-system', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function updateSuperAdminPermissions() {
  try {
    console.log('🔄 Starting Super Admin HR permissions update...');
    
    // Find all Super Admin HR users
    const superAdminHRs = await HR.find({ hrRole: 'super_admin_hr' });
    
    if (superAdminHRs.length === 0) {
      console.log('ℹ️  No Super Admin HR users found.');
      return;
    }
    
    console.log(`📋 Found ${superAdminHRs.length} Super Admin HR user(s) to update.`);
    
    // Define all permissions that Super Admin HR should have
    const allPermissions = {
      canViewAllEmployees: true,
      canManageEmployees: true,
      canViewReports: true,
      canManageAttendance: true,
      canManageLeave: true,
      canManagePayroll: true,
      canViewPayroll: true,
      canManagePerformance: true,
      canViewPerformance: true,
      canManageRecruitment: true,
      canViewRecruitment: true
    };
    
    let updatedCount = 0;
    
    // Update each Super Admin HR user
    for (const hr of superAdminHRs) {
      console.log(`👤 Updating permissions for: ${hr.firstName} ${hr.lastName} (${hr.email})`);
      
      // Update permissions to include all available permissions
      const updatedPermissions = {
        ...hr.permissions,
        ...allPermissions
      };
      
      await HR.findByIdAndUpdate(hr._id, {
        permissions: updatedPermissions,
        updatedAt: new Date()
      });
      
      updatedCount++;
      console.log(`✅ Updated permissions for ${hr.firstName} ${hr.lastName}`);
    }
    
    console.log(`🎉 Successfully updated ${updatedCount} Super Admin HR user(s) with all permissions.`);
    
    // Verify the updates
    console.log('\n🔍 Verifying updates...');
    const updatedHRs = await HR.find({ hrRole: 'super_admin_hr' });
    
    for (const hr of updatedHRs) {
      const hasAllPermissions = Object.values(allPermissions).every(permission => 
        hr.permissions[Object.keys(allPermissions).find(key => allPermissions[key] === permission)]
      );
      
      console.log(`${hasAllPermissions ? '✅' : '❌'} ${hr.firstName} ${hr.lastName}: ${hasAllPermissions ? 'All permissions granted' : 'Missing some permissions'}`);
    }
    
  } catch (error) {
    console.error('❌ Error updating Super Admin HR permissions:', error);
  } finally {
    // Close the database connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed.');
  }
}

// Run the migration
updateSuperAdminPermissions();
