const mongoose = require('mongoose');
const config = require('./config/config');

// Company model schema for testing
const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  color: {
    type: String,
    required: true,
    trim: true,
    default: '#3B82F6',
    validate: {
      validator: function(v) {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
      },
      message: 'Color must be a valid hex color code (e.g., #3B82F6 or #FFF)'
    }
  },
});

const TestCompany = mongoose.model('TestCompany', companySchema);

async function testColorValidation() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB for color validation test');

    // Test valid colors
    const validColors = ['#3B82F6', '#FF0000', '#00FF00', '#0000FF', '#FFF', '#000'];
    
    console.log('\n=== Testing Valid Colors ===');
    for (const color of validColors) {
      try {
        const testCompany = new TestCompany({
          name: `Test Company ${color}`,
          color: color
        });
        await testCompany.validate();
        console.log(`✅ Valid: ${color}`);
      } catch (error) {
        console.log(`❌ Invalid: ${color} - ${error.message}`);
      }
    }

    // Test invalid colors
    const invalidColors = ['red', 'blue', '#GG0000', '#12345', '#1234567', 'rgb(255,0,0)', 'hsl(0,100%,50%)', ''];
    
    console.log('\n=== Testing Invalid Colors ===');
    for (const color of invalidColors) {
      try {
        const testCompany = new TestCompany({
          name: `Test Company ${color}`,
          color: color
        });
        await testCompany.validate();
        console.log(`❌ Should have failed: ${color}`);
      } catch (error) {
        console.log(`✅ Correctly rejected: ${color} - ${error.message}`);
      }
    }

    // Test default color
    console.log('\n=== Testing Default Color ===');
    try {
      const testCompany = new TestCompany({
        name: 'Test Company Default'
        // color not specified - should use default
      });
      await testCompany.validate();
      console.log(`✅ Default color works: ${testCompany.color}`);
    } catch (error) {
      console.log(`❌ Default color failed: ${error.message}`);
    }

    console.log('\n=== Color Validation Test Complete ===');
    
  } catch (error) {
    console.error('Error during color validation test:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the test
testColorValidation(); 