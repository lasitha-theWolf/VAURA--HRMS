const { SESClient, GetSendQuotaCommand } = require('@aws-sdk/client-ses');
const config = require('./config/config');

async function testS3KeysForSES() {
  console.log('🔍 Testing S3 keys for SES...\n');
  
  // Create SES client using S3 keys
  const sesClient = new SESClient({
    region: config.AWS.SES.REGION,
    credentials: {
      accessKeyId: config.AWS.S3.ACCESS_KEY_ID, // Use S3 keys
      secretAccessKey: config.AWS.S3.SECRET_ACCESS_KEY, // Use S3 keys
    },
  });

  try {
    console.log('📋 Testing with S3 credentials:');
    console.log('  S3 Access Key:', config.AWS.S3.ACCESS_KEY_ID ? `${config.AWS.S3.ACCESS_KEY_ID.substring(0, 8)}...` : 'NOT SET');
    console.log('  SES Region:', config.AWS.SES.REGION);
    console.log('');

    // Test basic connectivity
    console.log('1️⃣ Testing SES connectivity with S3 keys...');
    const quotaCommand = new GetSendQuotaCommand({});
    const quotaResult = await sesClient.send(quotaCommand);
    
    console.log('✅ SES connectivity successful with S3 keys!');
    console.log('  Max 24 Hour Send:', quotaResult.Max24HourSend);
    console.log('  Max Send Rate:', quotaResult.MaxSendRate);
    console.log('  Sent Last 24 Hours:', quotaResult.SentLast24Hours);
    console.log('');
    
    console.log('💡 Recommendation: Use your working S3 keys for SES as well!');
    console.log('   Update your .env file to use the same keys for both services.');
    
  } catch (error) {
    console.error('❌ SES test failed with S3 keys!');
    console.error('  Error Type:', error.name);
    console.error('  Error Message:', error.message);
    
    if (error.name === 'AccessDenied') {
      console.log('\n💡 The S3 keys don\'t have SES permissions.');
      console.log('   You need to either:');
      console.log('   1. Add SES permissions to your S3 user');
      console.log('   2. Create separate SES-specific keys');
    }
  }
}

// Run the test
testS3KeysForSES(); 