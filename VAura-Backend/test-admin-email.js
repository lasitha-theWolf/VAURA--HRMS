const emailService = require('./utils/emailService');
const config = require('./config/config');

async function testAdminEmail() {
  try {
    console.log('🧪 Testing Admin Registration Email...');
    
    const testAdminData = {
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'admin'
    };
    
    const testRegistrationLink = `${config.FRONTEND_URL}/admin/register/test-token-123`;
    const testCreatedBy = 'Test Administrator';
    
    console.log('📧 Sending test email...');
    
    const result = await emailService.sendAdminRegistrationEmail(
      testAdminData,
      testRegistrationLink,
      testCreatedBy
    );
    
    console.log('✅ Email sent successfully!');
    console.log('📋 Result:', result);
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.error('🔍 Full error:', error);
  }
}

// Run the test
testAdminEmail();
