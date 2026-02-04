const { SESClient, SendEmailCommand, GetSendQuotaCommand } = require('@aws-sdk/client-ses');
const config = require('./config/config');

async function testSESConnection() {
  console.log('🔍 Testing AWS SES Connection...\n');
  
  // Display configuration
  console.log('📋 Configuration:');
  console.log('  Region:', config.AWS.SES.REGION);
  console.log('  From Email:', config.AWS.SES.FROM_EMAIL);
  console.log('  Reply To Email:', config.AWS.SES.REPLY_TO_EMAIL);
  console.log('  Has Access Key:', !!config.AWS.SES.ACCESS_KEY_ID);
  console.log('  Has Secret Key:', !!config.AWS.SES.SECRET_ACCESS_KEY);
  console.log('');

  if (!config.AWS.SES.ACCESS_KEY_ID || !config.AWS.SES.SECRET_ACCESS_KEY) {
    console.error('❌ Missing AWS credentials!');
    console.log('Please set these environment variables:');
    console.log('  AWS_ACCESS_KEY_ID=your_ses_access_key_id');
    console.log('  AWS_SECRET_ACCESS_KEY=your_ses_secret_access_key');
    return;
  }

  const sesClient = new SESClient({
    region: config.AWS.SES.REGION,
    credentials: {
      accessKeyId: config.AWS.SES.ACCESS_KEY_ID,
      secretAccessKey: config.AWS.SES.SECRET_ACCESS_KEY,
    },
    // Add timeout and retry configuration
    maxAttempts: 3,
    requestHandler: {
      httpOptions: {
        timeout: 10000, // 10 seconds
        connectTimeout: 5000 // 5 seconds
      }
    }
  });

  try {
    // Test 1: Get send quota (this tests basic connectivity)
    console.log('1️⃣ Testing basic SES connectivity...');
    const quotaCommand = new GetSendQuotaCommand({});
    const quotaResult = await sesClient.send(quotaCommand);
    
    console.log('✅ SES connectivity successful!');
    console.log('  Max 24 Hour Send:', quotaResult.Max24HourSend);
    console.log('  Max Send Rate:', quotaResult.MaxSendRate);
    console.log('  Sent Last 24 Hours:', quotaResult.SentLast24Hours);
    console.log('');

    // Test 2: Try to send a test email
    console.log('2️⃣ Testing email sending...');
    const testEmailParams = {
      Source: config.AWS.SES.FROM_EMAIL,
      Destination: {
        ToAddresses: ['test@example.com'], // This will fail if not verified, but we can see the error
      },
      Message: {
        Subject: {
          Data: 'SES Connection Test',
          Charset: 'UTF-8',
        },
        Body: {
          Text: {
            Data: 'This is a test email to verify SES connectivity.',
            Charset: 'UTF-8',
          },
        },
      },
    };

    const sendCommand = new SendEmailCommand(testEmailParams);
    const sendResult = await sesClient.send(sendCommand);
    
    console.log('✅ Email sending test successful!');
    console.log('  Message ID:', sendResult.MessageId);
    
  } catch (error) {
    console.error('❌ SES test failed!');
    console.error('  Error Type:', error.name);
    console.error('  Error Message:', error.message);
    console.error('  Error Code:', error.$metadata?.httpStatusCode);
    
    // Provide specific troubleshooting advice based on error type
    if (error.name === 'MessageRejected') {
      console.log('\n💡 Troubleshooting: MessageRejected');
      console.log('  - The FROM email address is not verified in SES');
      console.log('  - The TO email address is not verified (if in sandbox mode)');
      console.log('  - You may be in SES sandbox mode');
    } else if (error.name === 'InvalidParameterValue') {
      console.log('\n💡 Troubleshooting: InvalidParameterValue');
      console.log('  - Check your FROM email format');
      console.log('  - Verify email addresses are properly formatted');
    } else if (error.name === 'AccessDenied') {
      console.log('\n💡 Troubleshooting: AccessDenied');
      console.log('  - Check your AWS credentials');
      console.log('  - Verify IAM permissions for SES');
      console.log('  - Ensure the access keys have SES:SendEmail permission');
    } else if (error.name === 'NetworkingError' || error.message.includes('ECONNRESET')) {
      console.log('\n💡 Troubleshooting: Network Error');
      console.log('  - Check your internet connection');
      console.log('  - Verify the SES region is correct');
      console.log('  - Try a different region if available');
      console.log('  - Check if AWS SES is available in your region');
      console.log('  - Verify no firewall/proxy is blocking the connection');
    }
    
    console.log('\n🔧 Common Solutions:');
    console.log('  1. Verify your FROM email in AWS SES console');
    console.log('  2. Check if you\'re in sandbox mode (verify recipient emails)');
    console.log('  3. Verify AWS credentials and permissions');
    console.log('  4. Try a different SES region');
    console.log('  5. Check network connectivity to AWS');
  }
}

// Run the test
testSESConnection(); 