const mongoose = require('mongoose');
const config = require('../config/config');

async function cleanupNullRegistrationTokens() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Get the database instance
    const db = mongoose.connection.db;
    const collection = db.collection('hrregistrations');

    // Find all documents with null registrationToken
    const nullTokenDocs = await collection.find({ 
      registrationToken: null 
    }).toArray();

    console.log(`Found ${nullTokenDocs.length} documents with null registrationToken`);

    if (nullTokenDocs.length > 0) {
      console.log('Sample documents with null registrationToken:');
      nullTokenDocs.slice(0, 3).forEach((doc, index) => {
        console.log(`${index + 1}. ID: ${doc._id}, Email: ${doc.email}, Status: ${doc.status}`);
      });

      // Check if there are multiple documents with null registrationToken
      if (nullTokenDocs.length > 1) {
        console.log('\nMultiple documents with null registrationToken found. This is causing the duplicate key error.');
        console.log('Options:');
        console.log('1. Delete duplicate documents (keeping only the most recent one)');
        console.log('2. Generate unique tokens for each document');
        console.log('3. Manually review and fix');
        
        // For now, let's keep only the most recent document with null registrationToken
        const sortedDocs = nullTokenDocs.sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        
        const docsToDelete = sortedDocs.slice(1); // Keep the most recent one
        
        if (docsToDelete.length > 0) {
          console.log(`\nDeleting ${docsToDelete.length} duplicate documents...`);
          
          for (const doc of docsToDelete) {
            await collection.deleteOne({ _id: doc._id });
            console.log(`Deleted document with ID: ${doc._id}`);
          }
          
          console.log('Duplicate documents cleaned up successfully');
        }
      }
    }

    // Verify the fix
    const remainingNullTokenDocs = await collection.find({ 
      registrationToken: null 
    }).toArray();
    
    console.log(`\nRemaining documents with null registrationToken: ${remainingNullTokenDocs.length}`);

    if (remainingNullTokenDocs.length <= 1) {
      console.log('✅ Duplicate key error should be resolved');
    } else {
      console.log('⚠️  Still have multiple documents with null registrationToken');
    }

  } catch (error) {
    console.error('Error cleaning up null registration tokens:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the script
cleanupNullRegistrationTokens(); 