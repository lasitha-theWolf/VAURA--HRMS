const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
const config = require('../config/config');
const logger = require('./logger');

class EmailService {
  constructor() {
    this.sesClient = new SESClient({
      region: config.AWS.SES.REGION,
      credentials: {
        accessKeyId: config.AWS.SES.ACCESS_KEY_ID,
        secretAccessKey: config.AWS.SES.SECRET_ACCESS_KEY,
      },
    });
  }

  /**
   * Send email using AWS SES
   * @param {Object} options - Email options
   * @param {string} options.to - Recipient email
   * @param {string} options.subject - Email subject
   * @param {string} options.htmlBody - HTML email body
   * @param {string} options.textBody - Plain text email body (optional)
   * @returns {Promise<Object>} - SES response
   */
  async sendEmail({ to, subject, htmlBody, textBody }) {
    try {
      const params = {
        Source: config.AWS.SES.FROM_EMAIL,
        Destination: {
          ToAddresses: [to],
        },
        Message: {
          Subject: {
            Data: subject,
            Charset: 'UTF-8',
          },
          Body: {
            Html: {
              Data: htmlBody,
              Charset: 'UTF-8',
            },
            ...(textBody && {
              Text: {
                Data: textBody,
                Charset: 'UTF-8',
              },
            }),
          },
        },
        ReplyToAddresses: [config.AWS.SES.REPLY_TO_EMAIL],
      };

      const command = new SendEmailCommand(params);
      const result = await this.sesClient.send(command);

      logger.info('Email sent successfully', {
        messageId: result.MessageId,
        to,
        subject,
      });

      return {
        success: true,
        messageId: result.MessageId,
      };
    } catch (error) {
      logger.error('Failed to send email', error, { to, subject });
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  /**
   * Send HR registration approval email with password setup link
   * @param {Object} hrData - HR registration data
   * @param {string} hrData.email - HR email
   * @param {string} hrData.firstName - HR first name
   * @param {string} hrData.lastName - HR last name
   * @param {string} setupToken - Password setup token
   * @returns {Promise<Object>} - Email send result
   */
  async sendHRApprovalEmail(hrData, setupToken, registrationDetails = null) {
    const setupLink = `${config.FRONTEND_URL}/hr/setup-password/${setupToken}`;
    
    const subject = '🎉 Welcome to VAura - Your HR Account is Ready!';
    
    const htmlBody = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to VAura - Complete Your HR Account Setup</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #ffffff;
            background: #0f172a;
            padding: 20px 0;
          }
          
          .email-container {
            max-width: 650px;
            margin: 0 auto;
            background-color: #1e293b;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            border: 1px solid #334155;
          }
          
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 50px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            animation: float 8s ease-in-out infinite;
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-30px) rotate(180deg); }
          }
          
          .header h1 {
            font-size: 3rem;
            font-weight: 800;
            margin-bottom: 15px;
            position: relative;
            z-index: 1;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
          }
          
          .header p {
            font-size: 1.3rem;
            opacity: 0.95;
            position: relative;
            z-index: 1;
            font-weight: 300;
          }
          
          .content {
            padding: 50px 40px;
            background: #1e293b;
          }
          
          .welcome-section {
            background: #334155;
            padding: 40px;
            border-radius: 16px;
            margin-bottom: 30px;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
            border-left: 5px solid #667eea;
          }
          
          .welcome-section h2 {
            color: #ffffff;
            font-size: 2rem;
            margin-bottom: 20px;
            font-weight: 700;
          }
          
          .welcome-section p {
            color: #cbd5e1;
            font-size: 1.1rem;
            margin-bottom: 25px;
            line-height: 1.7;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 18px 40px;
            text-decoration: none;
            border-radius: 12px;
            font-weight: 700;
            font-size: 1.1rem;
            text-align: center;
            transition: all 0.3s ease;
            box-shadow: 0 8px 25px -5px rgba(102, 126, 234, 0.4);
            margin: 25px 0;
            position: relative;
            overflow: hidden;
            border: none;
          }
          
          .cta-button::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
            transition: left 0.5s;
          }
          
          .cta-button:hover::before {
            left: 100%;
          }
          
          .cta-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 15px 35px -5px rgba(102, 126, 234, 0.6);
          }
          
          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 25px;
            margin: 35px 0;
          }
          
          .info-card {
            background: #334155;
            padding: 25px;
            border-radius: 12px;
            box-shadow: 0 4px 15px -3px rgba(0, 0, 0, 0.3);
            border-top: 4px solid #667eea;
            transition: transform 0.3s ease;
          }
          
          .info-card:hover {
            transform: translateY(-5px);
          }
          
          .info-card h3 {
            color: #ffffff;
            font-size: 1.2rem;
            margin-bottom: 15px;
            font-weight: 700;
            display: flex;
            align-items: center;
          }
          
          .info-card h3::before {
            content: '🎯';
            margin-right: 10px;
            font-size: 1.4rem;
          }
          
          .info-card p {
            color: #cbd5e1;
            font-size: 1rem;
            line-height: 1.6;
          }
          
          .warning-box {
            background: linear-gradient(135deg, #451a03 0%, #7c2d12 100%);
            border: 2px solid #f59e0b;
            padding: 25px;
            border-radius: 12px;
            margin: 35px 0;
            position: relative;
            box-shadow: 0 4px 15px -3px rgba(245, 158, 11, 0.3);
          }
          
          .warning-box::before {
            content: '⏰';
            position: absolute;
            top: -15px;
            left: 25px;
            background: #1e293b;
            padding: 8px 15px;
            border-radius: 25px;
            font-size: 1.5rem;
            box-shadow: 0 4px 15px -3px rgba(0, 0, 0, 0.3);
            border: 1px solid #334155;
          }
          
          .warning-box h3 {
            color: #fbbf24;
            font-size: 1.3rem;
            margin-bottom: 15px;
            font-weight: 700;
          }
          
          .warning-box p {
            color: #fde68a;
            font-size: 1rem;
            line-height: 1.6;
          }
          
          .features-section {
            background: #334155;
            padding: 40px;
            border-radius: 16px;
            margin: 35px 0;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
          }
          
          .features-section h3 {
            color: #ffffff;
            font-size: 1.8rem;
            margin-bottom: 30px;
            font-weight: 700;
            text-align: center;
          }
          
          .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
          }
          
          .feature-item {
            display: flex;
            align-items: center;
            padding: 20px;
            background: #475569;
            border-radius: 12px;
            border-left: 4px solid #667eea;
            transition: all 0.3s ease;
          }
          
          .feature-item:hover {
            transform: translateX(5px);
            box-shadow: 0 4px 15px -3px rgba(0, 0, 0, 0.3);
            background: #526480;
          }
          
          .feature-item .icon {
            font-size: 2rem;
            margin-right: 15px;
            color: #667eea;
          }
          
          .feature-item span {
            color: #e2e8f0;
            font-weight: 600;
            font-size: 1rem;
          }
          
          .registration-details {
            background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
            border: 2px solid #3b82f6;
            padding: 30px;
            border-radius: 12px;
            margin: 35px 0;
          }
          
          .registration-details h3 {
            color: #93c5fd;
            font-size: 1.5rem;
            margin-bottom: 20px;
            font-weight: 700;
            display: flex;
            align-items: center;
          }
          
          .registration-details h3::before {
            content: '📋';
            margin-right: 10px;
            font-size: 1.8rem;
          }
          
          .details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
          }
          
          .detail-item {
            background: #1e293b;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 2px 8px -1px rgba(0, 0, 0, 0.3);
            border: 1px solid #334155;
          }
          
          .detail-item strong {
            color: #93c5fd;
            font-weight: 600;
          }
          
          .detail-item span {
            color: #e2e8f0;
            margin-left: 8px;
          }
          
          .footer {
            background: #0f172a;
            color: white;
            padding: 40px;
            text-align: center;
            border-top: 1px solid #334155;
          }
          
          .footer p {
            margin-bottom: 15px;
            font-size: 1rem;
            opacity: 0.9;
            color: #cbd5e1;
          }
          
          .footer a {
            color: #667eea;
            text-decoration: none;
            font-weight: 600;
          }
          
          .footer a:hover {
            text-decoration: underline;
            color: #818cf8;
          }
          
          .social-links {
            margin-top: 25px;
          }
          
          .social-links a {
            display: inline-block;
            margin: 0 10px;
            padding: 10px 15px;
            background: rgba(102, 126, 234, 0.2);
            border-radius: 8px;
            transition: all 0.3s ease;
            border: 1px solid #334155;
          }
          
          .social-links a:hover {
            background: rgba(102, 126, 234, 0.3);
            transform: translateY(-2px);
            border-color: #667eea;
          }
          
          /* Dark mode specific improvements */
          @media (prefers-color-scheme: dark) {
            body {
              background: #0f172a;
            }
            
            .email-container {
              background-color: #1e293b;
              border-color: #334155;
            }
            
            .welcome-section,
            .info-card,
            .features-section {
              background: #334155;
            }
            
            .feature-item {
              background: #475569;
            }
            
            .feature-item:hover {
              background: #526480;
            }
            
            .detail-item {
              background: #1e293b;
              border-color: #334155;
            }
          }
          
          @media (max-width: 600px) {
            .email-container {
              margin: 10px;
              border-radius: 16px;
            }
            
            .header {
              padding: 40px 25px;
            }
            
            .header h1 {
              font-size: 2.5rem;
            }
            
            .content {
              padding: 40px 25px;
            }
            
            .info-grid {
              grid-template-columns: 1fr;
            }
            
            .features-grid {
              grid-template-columns: 1fr;
            }
            
            .details-grid {
              grid-template-columns: 1fr;
            }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <h1>🎉 Welcome to VAura!</h1>
            <p>Your HR Account is Ready for Setup</p>
          </div>
          
          <div class="content">
            <div class="welcome-section">
            <h2>Hello ${hrData.firstName} ${hrData.lastName},</h2>
            
              <p>Congratulations! 🎊 Your VAura HR registration has been <strong>approved</strong> by our administrator. You're now ready to complete your account setup and start managing your HR operations with our premium platform.</p>
            
            <div style="text-align: center;">
                <a href="${setupLink}" class="cta-button">🚀 Complete Account Setup</a>
            </div>
            
              <p style="text-align: center; color: #cbd5e1; font-size: 0.9rem; margin-top: 15px;">
                <em>This secure link will take you directly to your account setup page</em>
              </p>
            </div>
            
            ${registrationDetails ? `
            <div class="registration-details">
              <h3>Your Registration Details</h3>
              <div class="details-grid">
                <div class="detail-item">
                  <strong>Full Name:</strong><span>${hrData.firstName} ${hrData.lastName}</span>
                </div>
                <div class="detail-item">
                  <strong>Email:</strong><span>${hrData.email}</span>
                </div>
                <div class="detail-item">
                  <strong>Phone:</strong><span>${registrationDetails.phone || 'Not provided'}</span>
                </div>
                <div class="detail-item">
                  <strong>Registration Date:</strong><span>${new Date(registrationDetails.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                ${registrationDetails.companies && registrationDetails.companies.length > 0 ? `
                <div class="detail-item" style="grid-column: 1 / -1;">
                  <strong>Companies Requested:</strong><span>${registrationDetails.companies.length} company(ies)</span>
                </div>
                ` : ''}
                ${registrationDetails.assignedCompanies && registrationDetails.assignedCompanies.length > 0 ? `
                <div class="detail-item" style="grid-column: 1 / -1;">
                  <strong>Pre-Assigned Companies:</strong><span>${registrationDetails.assignedCompanies.length} company(ies) ready for management</span>
                </div>
                ` : ''}
              </div>
            </div>
            ` : ''}
            
            <div class="warning-box">
              <h3>⏰ Important Security Notice</h3>
              <p>This setup link will expire in <strong>24 hours</strong> for security reasons. Please complete your account setup as soon as possible. If the link expires, contact your administrator for a new invitation.</p>
            </div>
            
            <div class="features-section">
              <h3>🎯 What You'll Be Able To Do</h3>
              <div class="features-grid">
                <div class="feature-item">
                  <span class="icon">👥</span>
                  <span>Manage Employee Records</span>
                </div>
                <div class="feature-item">
                  <span class="icon">📊</span>
                  <span>HR Analytics & Reports</span>
                </div>
                <div class="feature-item">
                  <span class="icon">📅</span>
                  <span>Leave Management</span>
                </div>
                <div class="feature-item">
                  <span class="icon">💰</span>
                  <span>Payroll Integration</span>
                </div>
                <div class="feature-item">
                  <span class="icon">📈</span>
                  <span>Performance Tracking</span>
                </div>
                <div class="feature-item">
                  <span class="icon">🔐</span>
                  <span>Secure Data Management</span>
                </div>
                <div class="feature-item">
                  <span class="icon">📱</span>
                  <span>Mobile Access</span>
                </div>
                <div class="feature-item">
                  <span class="icon">🎨</span>
                  <span>Custom Branding</span>
                </div>
              </div>
            </div>
            
            <div class="info-grid">
              <div class="info-card">
                <h3>Next Steps</h3>
                <p>1. Click the setup button above to access your account creation page<br>
                2. Create a strong, secure password for your HR account<br>
                3. Review and update your profile information<br>
                4. Access your HR dashboard and start managing operations</p>
              </div>
              <div class="info-card">
            <h3>Need Help?</h3>
                <p>Our support team is here to help you get started. Contact us at <a href="mailto:${config.AWS.SES.REPLY_TO_EMAIL}" style="color: #667eea;">${config.AWS.SES.REPLY_TO_EMAIL}</a> for any questions or assistance.</p>
              </div>
            </div>
          </div>
          
          <div class="footer">
            <p><strong>Welcome to the VAura family! 🚀</strong></p>
            <p>This email was sent from the VAura HR Management System</p>
            <p>If you didn't expect this invitation, please contact your administrator immediately</p>
            <p>Need help? Contact support at <a href="mailto:${config.AWS.SES.REPLY_TO_EMAIL}">${config.AWS.SES.REPLY_TO_EMAIL}</a></p>
            <div class="social-links">
              <a href="#" style="color: #667eea;">📧 Support</a>
              <a href="#" style="color: #667eea;">📖 Documentation</a>
              <a href="#" style="color: #667eea;">🎥 Tutorials</a>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const textBody = `
🎉 Welcome to VAura - Your HR Account is Ready!

Hello ${hrData.firstName} ${hrData.lastName},

Congratulations! Your VAura HR registration has been APPROVED by our administrator. You're now ready to complete your account setup and start managing your HR operations with our premium platform.

COMPLETE YOUR ACCOUNT SETUP:
${setupLink}

YOUR REGISTRATION DETAILS:
- Full Name: ${hrData.firstName} ${hrData.lastName}
- Email: ${hrData.email}
${registrationDetails ? `
- Phone: ${registrationDetails.phone || 'Not provided'}
- Registration Date: ${new Date(registrationDetails.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
${registrationDetails.companies && registrationDetails.companies.length > 0 ? `- Companies Requested: ${registrationDetails.companies.length} company(ies)` : ''}
${registrationDetails.assignedCompanies && registrationDetails.assignedCompanies.length > 0 ? `- Pre-Assigned Companies: ${registrationDetails.assignedCompanies.length} company(ies) ready for management` : ''}
` : ''}

IMPORTANT SECURITY NOTICE:
This setup link will expire in 24 hours for security reasons. Please complete your account setup as soon as possible. If the link expires, contact your administrator for a new invitation.

WHAT YOU'LL BE ABLE TO DO:
- Manage Employee Records
- HR Analytics & Reports
- Leave Management
- Payroll Integration
- Performance Tracking
- Secure Data Management
- Mobile Access
- Custom Branding

NEXT STEPS:
1. Click the setup link above to access your account creation page
2. Create a strong, secure password for your HR account
3. Review and update your profile information
4. Access your HR dashboard and start managing operations

NEED HELP?
Our support team is here to help you get started. Contact us at ${config.AWS.SES.REPLY_TO_EMAIL} for any questions or assistance.

Welcome to the VAura family! 🚀

This email was sent from the VAura HR Management System.
If you didn't expect this invitation, please contact your administrator immediately.

Need help? Contact support at ${config.AWS.SES.REPLY_TO_EMAIL}
    `;

    return this.sendEmail({
      to: hrData.email,
      subject,
      htmlBody,
      textBody,
    });
  }

  /**
   * Send HR registration rejection email
   * @param {Object} hrData - HR registration data
   * @param {string} hrData.email - HR email
   * @param {string} hrData.firstName - HR first name
   * @param {string} hrData.lastName - HR last name
   * @param {string} rejectionReason - Reason for rejection
   * @returns {Promise<Object>} - Email send result
   */
  async sendHRRejectionEmail(hrData, rejectionReason) {
    const subject = 'VAura Registration Update';
    
    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Registration Update</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8d7da; color: #721c24; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; border: 1px solid #f5c6cb; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Registration Update</h1>
            <p>Your VAura registration has been reviewed</p>
          </div>
          
          <div class="content">
            <h2>Hello ${hrData.firstName} ${hrData.lastName},</h2>
            
            <p>Thank you for your interest in VAura. After careful review of your registration, we regret to inform you that your application has not been approved at this time.</p>
            
            <h3>Reason for Rejection:</h3>
            <p>${rejectionReason || 'Your application did not meet our current requirements.'}</p>
            
            <h3>What You Can Do:</h3>
            <ul>
              <li>Review the feedback provided above</li>
              <li>Address any issues mentioned</li>
              <li>Contact our support team if you have questions</li>
              <li>Consider reapplying in the future</li>
            </ul>
            
            <h3>Need Help?</h3>
            <p>If you have any questions about this decision or would like to discuss your application further, please contact our support team at <a href="mailto:${config.AWS.SES.REPLY_TO_EMAIL}">${config.AWS.SES.REPLY_TO_EMAIL}</a></p>
            
            <p>Thank you for your understanding.</p>
          </div>
          
          <div class="footer">
            <p>This email was sent from VAura. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textBody = `
Registration Update

Hello ${hrData.firstName} ${hrData.lastName},

Thank you for your interest in VAura. After careful review of your registration, we regret to inform you that your application has not been approved at this time.

Reason for Rejection:
${rejectionReason || 'Your application did not meet our current requirements.'}

What You Can Do:
- Review the feedback provided above
- Address any issues mentioned
- Contact our support team if you have questions
- Consider reapplying in the future

Need Help?
If you have any questions about this decision or would like to discuss your application further, please contact our support team at ${config.AWS.SES.REPLY_TO_EMAIL}

Thank you for your understanding.

This email was sent from VAura. Please do not reply to this email.
    `;

    return this.sendEmail({
      to: hrData.email,
      subject,
      htmlBody,
      textBody,
    });
  }

  /**
   * Send free trial registration confirmation email
   * @param {Object} registrationData - Registration data
   * @param {string} registrationData.email - User email
   * @param {string} registrationData.firstName - User first name
   * @param {string} registrationData.lastName - User last name
   * @param {Array} registrationData.companies - Array of company data
   * @returns {Promise<Object>} - Email send result
   */
  async sendFreeTrialConfirmationEmail(registrationData) {
    const subject = 'Free Trial Registration Received - VAura HR System';
    
    // Create company list for email
    const companyList = registrationData.companies.map((company, index) => 
      `${index + 1}. ${company.name} (${company.industry}) - ${company.employees} employees`
    ).join('\n');
    
    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Free Trial Registration Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .company-list { background: #fff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .company-list h3 { margin-top: 0; color: #667eea; }
          .company-list ul { margin: 0; padding-left: 20px; }
          .company-list li { margin-bottom: 8px; }
          .info-box { background: #e3f2fd; border: 1px solid #bbdefb; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .next-steps { background: #f3e5f5; border: 1px solid #e1bee7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Registration Received!</h1>
            <p>Your free trial registration has been submitted successfully</p>
          </div>
          
          <div class="content">
            <h2>Hello ${registrationData.firstName} ${registrationData.lastName},</h2>
            
            <p>Thank you for registering for a free trial of VAura HR Management System! We're excited to have you on board.</p>
            
            <div class="info-box">
              <h3>📋 Registration Summary</h3>
              <p><strong>Email:</strong> ${registrationData.email}</p>
              <p><strong>Phone:</strong> ${registrationData.phone}</p>
              <p><strong>Companies Registered:</strong> ${registrationData.companies.length}</p>
            </div>
            
            <div class="company-list">
              <h3>🏢 Your Companies</h3>
              <ul>
                ${registrationData.companies.map((company, index) => 
                  `<li><strong>${company.name}</strong><br>
                   Industry: ${company.industry}<br>
                   Location: ${company.location}<br>
                   Employees: ${company.employees}${company.foundedYear ? `<br>Founded: ${company.foundedYear}` : ''}</li>`
                ).join('')}
              </ul>
            </div>
            
            <div class="next-steps">
              <h3>⏳ What Happens Next?</h3>
              <ol>
                <li><strong>Review Process:</strong> Our team will review your application within 24-48 hours</li>
                <li><strong>Approval Notification:</strong> You'll receive an email once your application is approved</li>
                <li><strong>Account Setup:</strong> After approval, you'll get a secure link to complete your account setup</li>
                <li><strong>Access Granted:</strong> You'll have full access to the VAura HR platform</li>
              </ol>
            </div>
            
            <h3>📞 Need Immediate Assistance?</h3>
            <p>If you have any questions about your registration or need to make changes, please contact our support team at <a href="mailto:${config.AWS.SES.REPLY_TO_EMAIL}">${config.AWS.SES.REPLY_TO_EMAIL}</a></p>
            
            <h3>🚀 Why Choose VAura?</h3>
            <ul>
              <li>Comprehensive HR management tools</li>
              <li>Multi-company support</li>
              <li>Advanced analytics and reporting</li>
              <li>24/7 customer support</li>
              <li>Secure and compliant platform</li>
            </ul>
          </div>
          
          <div class="footer">
            <p>This email was sent from VAura HR Management System.</p>
            <p>If you didn't submit this registration, please contact us immediately.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textBody = `
Free Trial Registration Confirmation - VAura HR System

Hello ${registrationData.firstName} ${registrationData.lastName},

Thank you for registering for a free trial of VAura HR Management System! We're excited to have you on board.

REGISTRATION SUMMARY:
Email: ${registrationData.email}
Phone: ${registrationData.phone}
Companies Registered: ${registrationData.companies.length}

YOUR COMPANIES:
${registrationData.companies.map((company, index) => 
  `${index + 1}. ${company.name}
   Industry: ${company.industry}
   Location: ${company.location}
   Employees: ${company.employees}${company.foundedYear ? `
   Founded: ${company.foundedYear}` : ''}`
).join('\n\n')}

WHAT HAPPENS NEXT?
1. Review Process: Our team will review your application within 24-48 hours
2. Approval Notification: You'll receive an email once your application is approved
3. Account Setup: After approval, you'll get a secure link to complete your account setup
4. Access Granted: You'll have full access to the VAura HR platform

NEED IMMEDIATE ASSISTANCE?
If you have any questions about your registration or need to make changes, please contact our support team at ${config.AWS.SES.REPLY_TO_EMAIL}

WHY CHOOSE VAURA?
- Comprehensive HR management tools
- Multi-company support
- Advanced analytics and reporting
- 24/7 customer support
- Secure and compliant platform

This email was sent from VAura HR Management System.
If you didn't submit this registration, please contact us immediately.
    `;

    return this.sendEmail({
      to: registrationData.email,
      subject,
      htmlBody,
      textBody,
    });
  }

  /**
   * Send admin registration invitation email
   * @param {Object} adminData - Admin registration data
   * @param {string} adminData.email - Admin email
   * @param {string} adminData.firstName - Admin first name
   * @param {string} adminData.lastName - Admin last name
   * @param {string} adminData.role - Admin role
   * @param {string} registrationLink - Registration link
   * @param {string} createdBy - Name of admin who created this invitation
   * @returns {Promise<Object>} - Email send result
   */
  async sendAdminRegistrationEmail(adminData, registrationLink, createdBy) {
    const subject = 'Welcome to VAura - Complete Your Admin Account Setup';
    
    const htmlBody = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to VAura Admin Portal</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f8fafc;
          }
          
          .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          }
          
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            animation: float 6s ease-in-out infinite;
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
          }
          
          .header h1 {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 10px;
            position: relative;
            z-index: 1;
          }
          
          .header p {
            font-size: 1.1rem;
            opacity: 0.9;
            position: relative;
            z-index: 1;
          }
          
          .content {
            padding: 40px 30px;
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          }
          
          .welcome-section {
            background: white;
            padding: 30px;
            border-radius: 12px;
            margin-bottom: 30px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            border-left: 4px solid #667eea;
          }
          
          .welcome-section h2 {
            color: #1e293b;
            font-size: 1.5rem;
            margin-bottom: 15px;
            font-weight: 600;
          }
          
          .welcome-section p {
            color: #64748b;
            font-size: 1rem;
            margin-bottom: 20px;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 1rem;
            text-align: center;
            transition: all 0.3s ease;
            box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.4);
            margin: 20px 0;
          }
          
          .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 15px -3px rgba(102, 126, 234, 0.5);
          }
          
          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin: 30px 0;
          }
          
          .info-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.1);
            border-top: 3px solid #667eea;
          }
          
          .info-card h3 {
            color: #1e293b;
            font-size: 1rem;
            margin-bottom: 10px;
            font-weight: 600;
          }
          
          .info-card p {
            color: #64748b;
            font-size: 0.9rem;
          }
          
          .warning-box {
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            border: 1px solid #f59e0b;
            padding: 20px;
            border-radius: 8px;
            margin: 30px 0;
            position: relative;
          }
          
          .warning-box::before {
            content: '⚠️';
            position: absolute;
            top: -10px;
            left: 20px;
            background: white;
            padding: 5px 10px;
            border-radius: 20px;
            font-size: 1.2rem;
          }
          
          .warning-box h3 {
            color: #92400e;
            font-size: 1.1rem;
            margin-bottom: 10px;
            font-weight: 600;
          }
          
          .warning-box p {
            color: #78350f;
            font-size: 0.9rem;
          }
          
          .features-section {
            background: white;
            padding: 30px;
            border-radius: 12px;
            margin: 30px 0;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          }
          
          .features-section h3 {
            color: #1e293b;
            font-size: 1.3rem;
            margin-bottom: 20px;
            font-weight: 600;
            text-align: center;
          }
          
          .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
          }
          
          .feature-item {
            display: flex;
            align-items: center;
            padding: 15px;
            background: #f8fafc;
            border-radius: 8px;
            border-left: 3px solid #667eea;
          }
          
          .feature-item .icon {
            font-size: 1.5rem;
            margin-right: 12px;
            color: #667eea;
          }
          
          .feature-item span {
            color: #374151;
            font-weight: 500;
          }
          
          .footer {
            background: #1e293b;
            color: white;
            padding: 30px;
            text-align: center;
          }
          
          .footer p {
            margin-bottom: 10px;
            font-size: 0.9rem;
            opacity: 0.8;
          }
          
          .footer a {
            color: #667eea;
            text-decoration: none;
          }
          
          .footer a:hover {
            text-decoration: underline;
          }
          
          @media (max-width: 600px) {
            .email-container {
              margin: 10px;
              border-radius: 12px;
            }
            
            .header {
              padding: 30px 20px;
            }
            
            .header h1 {
              font-size: 2rem;
            }
            
            .content {
              padding: 30px 20px;
            }
            
            .info-grid {
              grid-template-columns: 1fr;
            }
            
            .features-grid {
              grid-template-columns: 1fr;
            }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <h1>🚀 Welcome to VAura</h1>
            <p>Complete Your Admin Account Setup</p>
          </div>
          
          <div class="content">
            <div class="welcome-section">
              <h2>Hello ${adminData.firstName} ${adminData.lastName},</h2>
              <p>You've been invited to join the VAura Admin Portal as a <strong>${adminData.role === 'super_admin' ? 'Super Admin' : 'Admin'}</strong>. We're excited to have you on our team!</p>
              
              <div style="text-align: center;">
                <a href="${registrationLink}" class="cta-button">
                  🎯 Complete Account Setup
                </a>
              </div>
              
              <p style="text-align: center; font-size: 0.9rem; color: #64748b; margin-top: 15px;">
                This secure link will take you directly to your account setup page
              </p>
            </div>
            
            <div class="info-grid">
              <div class="info-card">
                <h3>👤 Your Details</h3>
                <p><strong>Name:</strong> ${adminData.firstName} ${adminData.lastName}</p>
                <p><strong>Email:</strong> ${adminData.email}</p>
                <p><strong>Role:</strong> ${adminData.role === 'super_admin' ? 'Super Admin' : 'Admin'}</p>
              </div>
              
              <div class="info-card">
                <h3>👨‍💼 Invited By</h3>
                <p><strong>Admin:</strong> ${createdBy}</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${new Date().toLocaleTimeString()}</p>
              </div>
            </div>
            
            <div class="warning-box">
              <h3>⏰ Important Security Notice</h3>
              <p>This registration link will expire in <strong>24 hours</strong> for security reasons. Please complete your account setup as soon as possible. If the link expires, contact your administrator for a new invitation.</p>
            </div>
            
            <div class="features-section">
              <h3>🎯 What You'll Be Able To Do</h3>
              <div class="features-grid">
                <div class="feature-item">
                  <span class="icon">👥</span>
                  <span>Manage HR Users</span>
                </div>
                <div class="feature-item">
                  <span class="icon">🏢</span>
                  <span>Oversee Companies</span>
                </div>
                <div class="feature-item">
                  <span class="icon">📊</span>
                  <span>View Analytics</span>
                </div>
                <div class="feature-item">
                  <span class="icon">⚙️</span>
                  <span>System Settings</span>
                </div>
                <div class="feature-item">
                  <span class="icon">🔐</span>
                  <span>Security Controls</span>
                </div>
                <div class="feature-item">
                  <span class="icon">📈</span>
                  <span>Performance Reports</span>
                </div>
              </div>
            </div>
            
            <div class="welcome-section">
              <h3>🔄 Next Steps</h3>
              <ol style="color: #64748b; padding-left: 20px;">
                <li><strong>Click the setup button above</strong> to access your registration page</li>
                <li><strong>Create a strong password</strong> for your admin account</li>
                <li><strong>Review your profile information</strong> and make any necessary updates</li>
                <li><strong>Access your admin dashboard</strong> and start managing the system</li>
              </ol>
            </div>
          </div>
          
          <div class="footer">
            <p>This email was sent from the VAura Admin Portal</p>
            <p>If you didn't expect this invitation, please contact your administrator immediately</p>
            <p>Need help? Contact support at <a href="mailto:${config.AWS.SES.REPLY_TO_EMAIL}">${config.AWS.SES.REPLY_TO_EMAIL}</a></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textBody = `
Welcome to VAura - Complete Your Admin Account Setup

Hello ${adminData.firstName} ${adminData.lastName},

You've been invited to join the VAura Admin Portal as a ${adminData.role === 'super_admin' ? 'Super Admin' : 'Admin'}. We're excited to have you on our team!

COMPLETE YOUR ACCOUNT SETUP:
${registrationLink}

YOUR DETAILS:
- Name: ${adminData.firstName} ${adminData.lastName}
- Email: ${adminData.email}
- Role: ${adminData.role === 'super_admin' ? 'Super Admin' : 'Admin'}
- Invited By: ${createdBy}
- Date: ${new Date().toLocaleDateString()}
- Time: ${new Date().toLocaleTimeString()}

IMPORTANT SECURITY NOTICE:
This registration link will expire in 24 hours for security reasons. Please complete your account setup as soon as possible. If the link expires, contact your administrator for a new invitation.

WHAT YOU'LL BE ABLE TO DO:
- Manage HR Users
- Oversee Companies
- View Analytics
- System Settings
- Security Controls
- Performance Reports

NEXT STEPS:
1. Click the setup link above to access your registration page
2. Create a strong password for your admin account
3. Review your profile information and make any necessary updates
4. Access your admin dashboard and start managing the system

Need help? Contact support at ${config.AWS.SES.REPLY_TO_EMAIL}

This email was sent from the VAura Admin Portal.
If you didn't expect this invitation, please contact your administrator immediately.
    `;

    return this.sendEmail({
      to: adminData.email,
      subject,
      htmlBody,
      textBody,
    });
  }

  /**
   * Send password reset email for HR users
   * @param {Object} hrData - HR user data
   * @param {string} hrData.email - HR email
   * @param {string} hrData.firstName - HR first name
   * @param {string} hrData.lastName - HR last name
   * @param {string} resetToken - Password reset token
   * @returns {Promise<Object>} - Email send result
   */
  async sendHRPasswordResetEmail(hrData, resetToken) {
    const resetLink = `${config.FRONTEND_URL}/hr/reset-password/${resetToken}`;
    
    const subject = '🔐 Password Reset Request - VAura HR Portal';
    
    const htmlBody = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset Request</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #ffffff;
            background: #0f172a;
            padding: 20px 0;
          }
          
          .email-container {
            max-width: 650px;
            margin: 0 auto;
            background-color: #1e293b;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            border: 1px solid #334155;
          }
          
          .header {
            background: linear-gradient(135deg, #dc2626 0%, #ea580c 100%);
            color: white;
            padding: 50px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            animation: float 8s ease-in-out infinite;
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-30px) rotate(180deg); }
          }
          
          .header h1 {
            font-size: 2.5rem;
            font-weight: 800;
            margin-bottom: 15px;
            position: relative;
            z-index: 1;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
          }
          
          .header p {
            font-size: 1.2rem;
            opacity: 0.95;
            position: relative;
            z-index: 1;
            font-weight: 300;
          }
          
          .content {
            padding: 50px 40px;
            background: #1e293b;
          }
          
          .welcome-section {
            background: #334155;
            padding: 40px;
            border-radius: 16px;
            margin-bottom: 30px;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
            border-left: 5px solid #dc2626;
          }
          
          .welcome-section h2 {
            color: #ffffff;
            font-size: 1.8rem;
            margin-bottom: 20px;
            font-weight: 700;
          }
          
          .welcome-section p {
            color: #cbd5e1;
            font-size: 1.1rem;
            margin-bottom: 25px;
            line-height: 1.7;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #dc2626 0%, #ea580c 100%);
            color: white;
            padding: 18px 40px;
            text-decoration: none;
            border-radius: 12px;
            font-weight: 700;
            font-size: 1.1rem;
            text-align: center;
            transition: all 0.3s ease;
            box-shadow: 0 8px 25px -5px rgba(220, 38, 38, 0.4);
            margin: 25px 0;
            position: relative;
            overflow: hidden;
            border: none;
          }
          
          .cta-button::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
            transition: left 0.5s;
          }
          
          .cta-button:hover::before {
            left: 100%;
          }
          
          .cta-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 15px 35px -5px rgba(220, 38, 38, 0.6);
          }
          
          .warning-box {
            background: linear-gradient(135deg, #451a03 0%, #7c2d12 100%);
            border: 2px solid #f59e0b;
            padding: 25px;
            border-radius: 12px;
            margin: 35px 0;
            position: relative;
            box-shadow: 0 4px 15px -3px rgba(245, 158, 11, 0.3);
          }
          
          .warning-box::before {
            content: '⚠️';
            position: absolute;
            top: -15px;
            left: 25px;
            background: #1e293b;
            padding: 8px 15px;
            border-radius: 25px;
            font-size: 1.5rem;
            box-shadow: 0 4px 15px -3px rgba(0, 0, 0, 0.3);
            border: 1px solid #334155;
          }
          
          .warning-box h3 {
            color: #fbbf24;
            font-size: 1.3rem;
            margin-bottom: 15px;
            font-weight: 700;
          }
          
          .warning-box p {
            color: #fde68a;
            font-size: 1rem;
            line-height: 1.6;
          }
          
          .security-notice {
            background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
            border: 2px solid #60a5fa;
            padding: 30px;
            border-radius: 12px;
            margin: 35px 0;
          }
          
          .security-notice h3 {
            color: #dbeafe;
            font-size: 1.5rem;
            margin-bottom: 20px;
            font-weight: 700;
            display: flex;
            align-items: center;
          }
          
          .security-notice h3::before {
            content: '🔐';
            margin-right: 10px;
            font-size: 1.8rem;
          }
          
          .security-notice ul {
            list-style: none;
            padding: 0;
          }
          
          .security-notice li {
            color: #bfdbfe;
            margin-bottom: 12px;
            padding-left: 30px;
            position: relative;
          }
          
          .security-notice li::before {
            content: '✓';
            position: absolute;
            left: 0;
            color: #60a5fa;
            font-weight: bold;
            font-size: 1.2rem;
          }
          
          .info-box {
            background: #334155;
            padding: 30px;
            border-radius: 12px;
            margin: 35px 0;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
          }
          
          .info-box h3 {
            color: #ffffff;
            font-size: 1.3rem;
            margin-bottom: 15px;
            font-weight: 700;
          }
          
          .info-box p {
            color: #cbd5e1;
            font-size: 1rem;
            line-height: 1.6;
            margin-bottom: 10px;
          }
          
          .footer {
            background: #0f172a;
            color: white;
            padding: 40px;
            text-align: center;
            border-top: 1px solid #334155;
          }
          
          .footer p {
            margin-bottom: 15px;
            font-size: 1rem;
            opacity: 0.9;
            color: #cbd5e1;
          }
          
          .footer a {
            color: #dc2626;
            text-decoration: none;
            font-weight: 600;
          }
          
          .footer a:hover {
            text-decoration: underline;
            color: #ef4444;
          }
          
          @media (max-width: 600px) {
            .email-container {
              margin: 10px;
              border-radius: 16px;
            }
            
            .header {
              padding: 40px 25px;
            }
            
            .header h1 {
              font-size: 2rem;
            }
            
            .content {
              padding: 40px 25px;
            }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <h1>🔐 Password Reset</h1>
            <p>Secure Password Reset Request</p>
          </div>
          
          <div class="content">
            <div class="welcome-section">
              <h2>Hello ${hrData.firstName} ${hrData.lastName},</h2>
              
              <p>We received a request to reset the password for your VAura HR account associated with <strong>${hrData.email}</strong>.</p>
              
              <p>If you made this request, click the button below to reset your password:</p>
              
              <div style="text-align: center;">
                <a href="${resetLink}" class="cta-button">🔑 Reset My Password</a>
              </div>
              
              <p style="text-align: center; color: #cbd5e1; font-size: 0.9rem; margin-top: 15px;">
                <em>This secure link will take you to the password reset page</em>
              </p>
            </div>
            
            <div class="warning-box">
              <h3>⏰ Time-Sensitive Security Notice</h3>
              <p>This password reset link will expire in <strong>1 hour</strong> for security reasons. If you don't reset your password within this time, you'll need to request a new reset link.</p>
            </div>
            
            <div class="security-notice">
              <h3>Security Best Practices</h3>
              <ul>
                <li>Choose a strong password with at least 8 characters</li>
                <li>Include uppercase and lowercase letters</li>
                <li>Add numbers and special characters (@$!%*?&)</li>
                <li>Don't reuse passwords from other accounts</li>
                <li>Never share your password with anyone</li>
              </ul>
            </div>
            
            <div class="info-box">
              <h3>🚫 Didn't Request This?</h3>
              <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged, and your account is secure.</p>
              <p>However, if you're concerned about the security of your account, please contact our support team immediately at <a href="mailto:${config.AWS.SES.REPLY_TO_EMAIL}" style="color: #60a5fa;">${config.AWS.SES.REPLY_TO_EMAIL}</a></p>
            </div>
            
            <div class="info-box">
              <h3>📧 Alternative Reset Link</h3>
              <p>If the button above doesn't work, copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #60a5fa; font-size: 0.9rem;">${resetLink}</p>
            </div>
          </div>
          
          <div class="footer">
            <p><strong>VAura HR Management System</strong></p>
            <p>This is an automated security email. Please do not reply to this message.</p>
            <p>If you need assistance, contact support at <a href="mailto:${config.AWS.SES.REPLY_TO_EMAIL}">${config.AWS.SES.REPLY_TO_EMAIL}</a></p>
            <p style="margin-top: 20px; font-size: 0.85rem; opacity: 0.7;">
              © ${new Date().getFullYear()} VAura. All rights reserved.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textBody = `
🔐 Password Reset Request - VAura HR Portal

Hello ${hrData.firstName} ${hrData.lastName},

We received a request to reset the password for your VAura HR account associated with ${hrData.email}.

If you made this request, click the link below to reset your password:
${resetLink}

TIME-SENSITIVE SECURITY NOTICE:
This password reset link will expire in 1 hour for security reasons. If you don't reset your password within this time, you'll need to request a new reset link.

SECURITY BEST PRACTICES:
- Choose a strong password with at least 8 characters
- Include uppercase and lowercase letters
- Add numbers and special characters (@$!%*?&)
- Don't reuse passwords from other accounts
- Never share your password with anyone

DIDN'T REQUEST THIS?
If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged, and your account is secure.

However, if you're concerned about the security of your account, please contact our support team immediately at ${config.AWS.SES.REPLY_TO_EMAIL}

---

VAura HR Management System
This is an automated security email. Please do not reply to this message.
If you need assistance, contact support at ${config.AWS.SES.REPLY_TO_EMAIL}

© ${new Date().getFullYear()} VAura. All rights reserved.
    `;

    return this.sendEmail({
      to: hrData.email,
      subject,
      htmlBody,
      textBody,
    });
  }

  /**
   * Send HR account setup email (created by Super Admin HR)
   * @param {Object} hrData - HR user data
   * @param {string} setupToken - Password setup token
   * @param {Object} context - Additional context (company, creator)
   * @returns {Promise<Object>} - SES response
   */
  async sendHRAccountSetupEmail(hrData, setupToken, context = {}) {
    const subject = `🎉 Welcome to VAura - Complete Your HR Account Setup`;
    const setupLink = `${config.FRONTEND_URL}/hr/setup-password/${setupToken}`;

    const htmlBody = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to VAura HR Portal</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f8fafc;
          }
          
          .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          }
          
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            animation: float 6s ease-in-out infinite;
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
          }
          
          .header h1 {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 10px;
            position: relative;
            z-index: 1;
          }
          
          .header p {
            font-size: 1.1rem;
            opacity: 0.9;
            position: relative;
            z-index: 1;
          }
          
          .content {
            padding: 40px 30px;
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          }
          
          .welcome-section {
            background: white;
            padding: 30px;
            border-radius: 12px;
            margin-bottom: 30px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            border-left: 4px solid #667eea;
          }
          
          .welcome-section h2 {
            color: #1e293b;
            font-size: 1.5rem;
            margin-bottom: 15px;
            font-weight: 600;
          }
          
          .welcome-section p {
            color: #64748b;
            font-size: 1rem;
            margin-bottom: 20px;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 1rem;
            text-align: center;
            transition: all 0.3s ease;
            box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.4);
            margin: 20px 0;
          }
          
          .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 15px -3px rgba(102, 126, 234, 0.5);
          }
          
          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin: 30px 0;
          }
          
          .info-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.1);
            border-top: 3px solid #667eea;
          }
          
          .info-card h3 {
            color: #1e293b;
            font-size: 1rem;
            margin-bottom: 10px;
            font-weight: 600;
          }
          
          .info-card p {
            color: #64748b;
            font-size: 0.9rem;
          }
          
          .warning-box {
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            border: 1px solid #f59e0b;
            padding: 20px;
            border-radius: 8px;
            margin: 30px 0;
            position: relative;
          }
          
          .warning-box::before {
            content: '⚠️';
            position: absolute;
            top: -10px;
            left: 20px;
            background: white;
            padding: 5px 10px;
            border-radius: 20px;
            font-size: 1.2rem;
          }
          
          .warning-box h3 {
            color: #92400e;
            font-size: 1.1rem;
            margin-bottom: 10px;
            font-weight: 600;
          }
          
          .warning-box p {
            color: #78350f;
            font-size: 0.9rem;
          }
          
          .features-section {
            background: white;
            padding: 30px;
            border-radius: 12px;
            margin: 30px 0;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          }
          
          .features-section h3 {
            color: #1e293b;
            font-size: 1.3rem;
            margin-bottom: 20px;
            font-weight: 600;
            text-align: center;
          }
          
          .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
          }
          
          .feature-item {
            display: flex;
            align-items: center;
            padding: 15px;
            background: #f8fafc;
            border-radius: 8px;
            border-left: 3px solid #667eea;
          }
          
          .feature-item .icon {
            font-size: 1.5rem;
            margin-right: 12px;
            color: #667eea;
          }
          
          .feature-item span {
            color: #374151;
            font-weight: 500;
          }
          
          .footer {
            background: #1e293b;
            color: white;
            padding: 30px;
            text-align: center;
          }
          
          .footer p {
            margin-bottom: 10px;
            font-size: 0.9rem;
            opacity: 0.8;
          }
          
          .footer a {
            color: #667eea;
            text-decoration: none;
          }
          
          .footer a:hover {
            text-decoration: underline;
          }
          
          .social-links {
            margin-top: 20px;
          }
          
          .social-links a {
            margin: 0 10px;
            color: #667eea;
            text-decoration: none;
            font-size: 0.9rem;
          }
          
          @media (max-width: 600px) {
            .email-container {
              margin: 10px;
              border-radius: 12px;
            }
            
            .header {
              padding: 30px 20px;
            }
            
            .header h1 {
              font-size: 2rem;
            }
            
            .content {
              padding: 30px 20px;
            }
            
            .info-grid {
              grid-template-columns: 1fr;
            }
            
            .features-grid {
              grid-template-columns: 1fr;
            }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <h1>🎉 Welcome to VAura</h1>
            <p>Complete Your HR Account Setup</p>
          </div>
          
          <div class="content">
            <div class="welcome-section">
              <h2>Hello ${hrData.firstName} ${hrData.lastName}! 👋</h2>
              <p>You've been invited to join the VAura HR Portal${context.companyName ? ` for <strong>${context.companyName}</strong>` : ''}. ${context.createdBy ? `This invitation was sent by <strong>${context.createdBy}</strong>, your HR team lead.` : ''}</p>
              <p>We're excited to have you on our HR team! Complete your account setup to start managing HR operations with our comprehensive platform.</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${setupLink}" class="cta-button">🚀 Complete Account Setup</a>
              </div>
            </div>
            
            <div class="info-grid">
              <div class="info-card">
                <h3>👤 Your Details</h3>
                <p><strong>Name:</strong> ${hrData.firstName} ${hrData.lastName}</p>
                <p><strong>Email:</strong> ${hrData.email}</p>
                ${context.companyName ? `<p><strong>Company:</strong> ${context.companyName}</p>` : ''}
                <p><strong>Role:</strong> HR Personnel</p>
              </div>
              <div class="info-card">
                <h3>📅 Setup Details</h3>
                ${context.createdBy ? `<p><strong>Invited By:</strong> ${context.createdBy}</p>` : ''}
                <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p><strong>Time:</strong> ${new Date().toLocaleTimeString()}</p>
              </div>
            </div>
            
            <div class="warning-box">
              <h3>⏰ Important Security Notice</h3>
              <p>This setup link will expire in <strong>24 hours</strong> for security reasons. Please complete your account setup as soon as possible. If the link expires, contact your HR administrator for a new invitation.</p>
            </div>
            
            <div class="features-section">
              <h3>🎯 What You'll Be Able To Do</h3>
              <div class="features-grid">
                <div class="feature-item">
                  <span class="icon">👥</span>
                  <span>Manage Employee Records</span>
                </div>
                <div class="feature-item">
                  <span class="icon">📊</span>
                  <span>HR Analytics & Reports</span>
                </div>
                <div class="feature-item">
                  <span class="icon">🗓️</span>
                  <span>Leave Management</span>
                </div>
                <div class="feature-item">
                  <span class="icon">💰</span>
                  <span>Payroll Integration</span>
                </div>
                <div class="feature-item">
                  <span class="icon">⭐</span>
                  <span>Performance Tracking</span>
                </div>
                <div class="feature-item">
                  <span class="icon">🔐</span>
                  <span>Secure Data Management</span>
                </div>
              </div>
            </div>
            
            <div class="welcome-section">
              <h3>🔄 Next Steps</h3>
              <ol style="color: #64748b; padding-left: 20px;">
                <li><strong>Click the setup button above</strong> to access your account creation page</li>
                <li><strong>Create a strong, secure password</strong> for your HR account</li>
                <li><strong>Review and update your profile information</strong></li>
                <li><strong>Access your HR dashboard</strong> and start managing operations</li>
              </ol>
            </div>
          </div>
          
          <div class="footer">
            <p>This email was sent from the VAura HR Management System</p>
            <p>If you didn't expect this invitation, please contact your HR administrator immediately</p>
            <p>Need help? Contact support at <a href="mailto:${config.AWS.SES.REPLY_TO_EMAIL}">${config.AWS.SES.REPLY_TO_EMAIL}</a></p>
            <div class="social-links">
              <a href="#">📧 Support</a>
              <a href="#">📖 Documentation</a>
              <a href="#">🎥 Tutorials</a>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const textBody = `
🎉 Welcome to VAura - Complete Your HR Account Setup

Hello ${hrData.firstName} ${hrData.lastName},

You've been invited to join the VAura HR Portal${context.companyName ? ` for ${context.companyName}` : ''}. ${context.createdBy ? `This invitation was sent by ${context.createdBy}, your HR team lead.` : ''}

We're excited to have you on our HR team! Complete your account setup to start managing HR operations with our comprehensive platform.

COMPLETE YOUR ACCOUNT SETUP:
${setupLink}

YOUR DETAILS:
- Name: ${hrData.firstName} ${hrData.lastName}
- Email: ${hrData.email}
${context.companyName ? `- Company: ${context.companyName}` : ''}
- Role: HR Personnel
${context.createdBy ? `- Invited By: ${context.createdBy}` : ''}
- Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
- Time: ${new Date().toLocaleTimeString()}

IMPORTANT SECURITY NOTICE:
This setup link will expire in 24 hours for security reasons. Please complete your account setup as soon as possible. If the link expires, contact your HR administrator for a new invitation.

WHAT YOU'LL BE ABLE TO DO:
- Manage Employee Records
- HR Analytics & Reports
- Leave Management
- Payroll Integration
- Performance Tracking
- Secure Data Management
- Mobile Access
- Custom Reporting

NEXT STEPS:
1. Click the setup link above to access your account creation page
2. Create a strong, secure password for your HR account
3. Review and update your profile information
4. Access your HR dashboard and start managing operations

NEED HELP?
Our support team is here to help you get started. Contact us at ${config.AWS.SES.REPLY_TO_EMAIL} for any questions or assistance.

Welcome to the VAura family! 🚀

This email was sent from the VAura HR Management System.
If you didn't expect this invitation, please contact your HR administrator immediately.

Need help? Contact support at ${config.AWS.SES.REPLY_TO_EMAIL}
    `;

    return this.sendEmail({
      to: hrData.email,
      subject,
      htmlBody,
      textBody,
    });
  }
}

module.exports = new EmailService(); 