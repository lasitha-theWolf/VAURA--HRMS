const emailService = require('./utils/emailService');
require('dotenv').config();

async function testEmailService() {
  try {
    console.log('Testing email service...');
    
    // Test HR approval email
    const hrData = {
      email: 'test@example.com', // Replace with a verified email
      firstName: 'John',
      lastName: 'Doe'
    };
    
    const setupToken = 'test-token-123';
    
    console.log('Sending HR approval email...');
    const result = await emailService.sendHRApprovalEmail(hrData, setupToken);
    console.log('Email sent successfully:', result);
    
  } catch (error) {
    console.error('Error testing email service:', error);
  }
}

async function testFreeTrialEmail() {
  try {
    console.log('Testing free trial confirmation email...');
    
    const testData = {
      email: 'test@example.com', // Replace with your test email
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1234567890',
      companies: [
        {
          name: 'Test Company 1',
          industry: 'Technology',
          location: 'San Francisco, CA',
          employees: 50,
          foundedYear: 2020,
          description: 'A test company for email verification'
        },
        {
          name: 'Test Company 2',
          industry: 'Healthcare',
          location: 'New York, NY',
          employees: 25,
          description: 'Another test company'
        }
      ]
    };

    const result = await emailService.sendFreeTrialConfirmationEmail(testData);
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', result.messageId);
    
  } catch (error) {
    console.error('❌ Failed to send email:', error.message);
    console.error('Full error:', error);
  }
}

// Only run if this file is executed directly
if (require.main === module) {
  testEmailService();
  testFreeTrialEmail();
}

module.exports = { testEmailService }; 