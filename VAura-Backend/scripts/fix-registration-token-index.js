const mongoose = require('mongoose');
const config = require('../config/config');

async function fixRegistrationTokenIndex() {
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

    // Drop the existing registrationToken index if it exists
    try {
      await collection.dropIndex('registrationToken_1');
      console.log('Dropped existing registrationToken index');
    } catch (error) {
      console.log('No existing registrationToken index to drop');
    }

    // Create the new sparse unique index
    await collection.createIndex(
      { registrationToken: 1 },
      { 
        unique: true, 
        sparse: true,
        name: 'registrationToken_1'
      }
    );

    console.log('Created new sparse unique index on registrationToken');

    // Verify the index
    const indexes = await collection.indexes();
    const registrationTokenIndex = indexes.find(index => 
      index.name === 'registrationToken_1' || 
      (index.key && index.key.registrationToken)
    );

    if (registrationTokenIndex) {
      console.log('Index verification successful:', {
        name: registrationTokenIndex.name,
        unique: registrationTokenIndex.unique,
        sparse: registrationTokenIndex.sparse
      });
    }

    console.log('Registration token index fix completed successfully');
  } catch (error) {
    console.error('Error fixing registration token index:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the script
fixRegistrationTokenIndex(); 