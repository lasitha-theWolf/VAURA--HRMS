const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vaura', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Import the SystemAdmin model
const SystemAdmin = require('../models/AdminModel');

async function migrateAdminToSystemAdmin() {
  try {
    console.log('🔄 Starting migration: Admin to SystemAdmin...');

    // Find all existing admin documents
    const admins = await SystemAdmin.find({});
    console.log(`📊 Found ${admins.length} admin records to migrate`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const admin of admins) {
      try {
        // Check if already migrated
        if (admin.role === 'system_admin' || admin.role === 'super_system_admin') {
          console.log(`⏭️  Skipping ${admin.email} - already migrated`);
          skippedCount++;
          continue;
        }

        // Update role mapping
        let newRole = admin.role;
        if (admin.role === 'admin') {
          newRole = 'system_admin';
        } else if (admin.role === 'super_admin') {
          newRole = 'super_system_admin';
        }

        // Update the admin document
        await SystemAdmin.findByIdAndUpdate(admin._id, {
          role: newRole,
          // Add new fields with default values
          passwordResetToken: null,
          passwordResetTokenExpiry: null,
          passwordResetAttempts: 0,
          passwordResetLockoutUntil: null,
          failedLoginAttempts: 0,
          accountLockoutUntil: null,
          lastPasswordChange: admin.lastPasswordChange || admin.createdAt,
          twoFactorEnabled: false,
          twoFactorSecret: null,
          emailNotifications: true,
          securityAlerts: true,
          updatedAt: new Date()
        });

        console.log(`✅ Migrated ${admin.email} from ${admin.role} to ${newRole}`);
        updatedCount++;

      } catch (error) {
        console.error(`❌ Error migrating ${admin.email}:`, error.message);
      }
    }

    console.log('\n📈 Migration Summary:');
    console.log(`✅ Successfully migrated: ${updatedCount} records`);
    console.log(`⏭️  Skipped (already migrated): ${skippedCount} records`);
    console.log(`📊 Total processed: ${admins.length} records`);

    // Verify migration
    const systemAdmins = await SystemAdmin.find({
      role: { $in: ['system_admin', 'super_system_admin'] }
    });
    console.log(`🔍 Verification: Found ${systemAdmins.length} system admin records`);

    console.log('🎉 Migration completed successfully!');

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    // Close the database connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the migration
migrateAdminToSystemAdmin(); 