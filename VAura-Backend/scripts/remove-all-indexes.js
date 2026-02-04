const mongoose = require('mongoose');
const config = require('../config/config');

async function removeAllIndexes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');
    console.log(`📊 Database: ${mongoose.connection.name}\n`);

    const db = mongoose.connection.db;

    // List of collections to clean
    const collections = [
      'hrs',
      'systemadmins',
      'hrregistrations',
      'employees',
      'companies',
      'departments'
    ];

    for (const collectionName of collections) {
      try {
        // Check if collection exists
        const collectionsList = await db.listCollections({ name: collectionName }).toArray();
        if (collectionsList.length === 0) {
          console.log(`⚠️  Collection '${collectionName}' does not exist, skipping...\n`);
          continue;
        }

        const collection = db.collection(collectionName);
        
        console.log(`\n📦 Collection: ${collectionName}`);
        console.log('─'.repeat(50));

        // Get all existing indexes
        const existingIndexes = await collection.indexes();
        console.log('Current indexes:');
        existingIndexes.forEach(idx => {
          console.log(`  - ${idx.name}:`, idx.key);
        });

        console.log('\n🗑️  Removing custom indexes...');

        // Drop all indexes except _id_
        let droppedCount = 0;
        for (const index of existingIndexes) {
          if (index.name !== '_id_') {
            try {
              await collection.dropIndex(index.name);
              console.log(`  ✓ Dropped: ${index.name}`);
              droppedCount++;
            } catch (error) {
              console.log(`  ✗ Could not drop ${index.name}:`, error.message);
            }
          }
        }

        if (droppedCount === 0) {
          console.log('  → No custom indexes to remove');
        } else {
          console.log(`  → Removed ${droppedCount} index(es)`);
        }

      } catch (error) {
        console.log(`❌ Error processing collection '${collectionName}':`, error.message);
      }
    }

    console.log('\n' + '═'.repeat(50));
    console.log('✅ All custom indexes removed successfully!');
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
removeAllIndexes();

