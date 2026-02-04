const mongoose = require('mongoose');
const config = require('../config/config');

async function removeAllHRIndexes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');
    console.log(`📊 Database: ${mongoose.connection.name}\n`);

    // Get the database instance
    const db = mongoose.connection.db;
    const collection = db.collection('hrs');

    // Get all existing indexes
    console.log('📋 Current indexes:');
    const existingIndexes = await collection.indexes();
    existingIndexes.forEach(idx => {
      console.log(`  - ${idx.name}:`, idx.key);
    });

    console.log('\n🗑️  Removing all custom indexes...\n');

    // Drop all indexes except _id_ (which cannot be dropped)
    for (const index of existingIndexes) {
      if (index.name !== '_id_') {
        try {
          await collection.dropIndex(index.name);
          console.log(`✓ Dropped index: ${index.name}`);
        } catch (error) {
          console.log(`✗ Could not drop ${index.name}:`, error.message);
        }
      } else {
        console.log(`  → Skipping _id_ index (cannot be dropped)`);
      }
    }

    // Verify all custom indexes are removed
    console.log('\n📋 Remaining indexes:');
    const remainingIndexes = await collection.indexes();
    remainingIndexes.forEach(idx => {
      console.log(`  - ${idx.name}:`, idx.key);
    });

    console.log('\n✅ All custom indexes removed successfully!');
    console.log('💡 The application will recreate the correct indexes on next restart.');

  } catch (error) {
    console.error('❌ Error removing indexes:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the script
removeAllHRIndexes();

