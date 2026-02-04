const mongoose = require('mongoose');
const config = require('../config/config');

async function migrateSecurityFields() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('📊 Connected to MongoDB for migration');

    // Get the database instance
    const db = mongoose.connection.db;
    const hrCollection = db.collection('hrs');

    // Add security fields to existing HR documents that don't have them
    const updateResult = await hrCollection.updateMany(
      {
        $or: [
          { failedLoginAttempts: { $exists: false } },
          { accountLockoutUntil: { $exists: false } },
          { lastLoginAttempt: { $exists: false } }
        ]
      },
      {
        $set: {
          failedLoginAttempts: 0,
          lastLoginAttempt: null
        },
        $unset: {
          accountLockoutUntil: 1
        }
      }
    );

    console.log(`✅ Updated ${updateResult.modifiedCount} HR documents with security fields`);

    // Verify the migration
    const totalHRs = await hrCollection.countDocuments();
    const hrsWithSecurityFields = await hrCollection.countDocuments({
      failedLoginAttempts: { $exists: true },
      lastLoginAttempt: { $exists: true }
    });

    console.log(`📊 Migration Summary:`);
    console.log(`  - Total HR documents: ${totalHRs}`);
    console.log(`  - HRs with security fields: ${hrsWithSecurityFields}`);
    console.log(`  - Migration complete: ${totalHRs === hrsWithSecurityFields ? '✅' : '❌'}`);

    // Also migrate any Admin documents if needed
    const adminCollection = db.collection('systemadmins');
    const adminCount = await adminCollection.countDocuments();
    
    if (adminCount > 0) {
      const adminUpdateResult = await adminCollection.updateMany(
        {
          $or: [
            { failedLoginAttempts: { $exists: false } },
            { accountLockoutUntil: { $exists: false } },
            { lastLoginAttempt: { $exists: false } }
          ]
        },
        {
          $set: {
            failedLoginAttempts: 0,
            lastLoginAttempt: null
          },
          $unset: {
            accountLockoutUntil: 1
          }
        }
      );

      console.log(`✅ Updated ${adminUpdateResult.modifiedCount} Admin documents with security fields`);
    }

    console.log('🎉 Migration completed successfully');

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the migration
console.log('🚀 Starting security fields migration...');
migrateSecurityFields();
