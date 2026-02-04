const config = require('./config/config');

console.log('🔍 Checking AWS Credentials...\n');

console.log('📋 S3 Configuration:');
console.log('  Region:', config.AWS.S3.REGION);
console.log('  Access Key ID:', config.AWS.S3.ACCESS_KEY_ID ? `${config.AWS.S3.ACCESS_KEY_ID.substring(0, 8)}...` : 'NOT SET');
console.log('  Secret Access Key:', config.AWS.S3.SECRET_ACCESS_KEY ? 'SET (hidden)' : 'NOT SET');
console.log('  Bucket Name:', config.AWS.S3.BUCKET_NAME);
console.log('');

console.log('📧 SES Configuration:');
console.log('  Region:', config.AWS.SES.REGION);
console.log('  Access Key ID:', config.AWS.SES.ACCESS_KEY_ID ? `${config.AWS.SES.ACCESS_KEY_ID.substring(0, 8)}...` : 'NOT SET');
console.log('  Secret Access Key:', config.AWS.SES.SECRET_ACCESS_KEY ? 'SET (hidden)' : 'NOT SET');
console.log('  From Email:', config.AWS.SES.FROM_EMAIL);
console.log('  Reply To Email:', config.AWS.SES.REPLY_TO_EMAIL);
console.log('');

// Check if they're the same keys
if (config.AWS.S3.ACCESS_KEY_ID === config.AWS.SES.ACCESS_KEY_ID) {
  console.log('✅ S3 and SES are using the same access key');
} else {
  console.log('⚠️  S3 and SES are using different access keys');
  console.log('   This might be intentional if you have separate keys for each service');
}

console.log('\n💡 Next Steps:');
console.log('1. If credentials are missing, add them to your .env file');
console.log('2. If credentials are wrong, update them in your .env file');
console.log('3. Make sure your SES access keys have SES:SendEmail permission');
console.log('4. Verify your FROM email is verified in AWS SES console'); 