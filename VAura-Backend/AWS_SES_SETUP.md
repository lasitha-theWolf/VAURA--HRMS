# AWS SES Email Setup Guide

This guide explains how to configure AWS SES (Simple Email Service) for sending emails in VAura.

## Prerequisites

1. AWS Account
2. Verified domain or email address in AWS SES
3. AWS Access Keys with SES permissions

## Setup Steps

### 1. AWS SES Configuration

1. **Log into AWS Console** and navigate to SES (Simple Email Service)
2. **Verify your domain or email address**:
   - Go to "Verified identities"
   - Click "Create identity"
   - Choose "Domain" or "Email address"
   - Follow the verification process

3. **Get out of sandbox mode** (if needed):
   - By default, SES is in sandbox mode
   - You can only send to verified email addresses
   - Request production access if needed for production use

### 2. Create AWS Access Keys

1. **Go to IAM Console**
2. **Create a new user** or use existing user
3. **Attach SES policy**:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "ses:SendEmail",
           "ses:SendRawEmail"
         ],
         "Resource": "*"
       }
     ]
   }
   ```
4. **Create Access Keys** for the user
5. **Note down** the Access Key ID and Secret Access Key

### 3. Environment Configuration

Add the following variables to your `.env` file:

```env
# AWS SES Configuration
AWS_SES_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_SES_FROM_EMAIL=noreply@yourdomain.com
AWS_SES_REPLY_TO_EMAIL=support@yourdomain.com
```

### 4. Email Templates

The system includes two email templates:

1. **HR Approval Email**: Sent when an HR registration is approved
2. **HR Rejection Email**: Sent when an HR registration is rejected

Both emails include:
- Professional HTML formatting
- Plain text fallback
- Company branding
- Clear call-to-action buttons
- Security warnings

### 5. Testing

1. **Test with a verified email address** first
2. **Check SES console** for sending statistics
3. **Monitor email delivery** and bounce rates

## Email Flow

### HR Registration Approval

1. Admin approves HR registration
2. System creates HR account with `isRegistered: false`
3. System generates password setup token
4. System sends approval email with setup link
5. HR clicks link and sets up password
6. System marks account as `isRegistered: true`

### HR Registration Rejection

1. Admin rejects HR registration
2. System sends rejection email with reason
3. Registration is marked as rejected

## Troubleshooting

### Common Issues

1. **"Email not verified" error**:
   - Ensure the FROM email is verified in SES
   - Check if you're still in sandbox mode

2. **"Access denied" error**:
   - Verify AWS credentials
   - Check IAM permissions

3. **Emails not sending**:
   - Check SES console for sending limits
   - Verify domain/email verification status

### Debugging

1. **Check logs** in the application console
2. **Monitor SES console** for sending statistics
3. **Test with AWS CLI**:
   ```bash
   aws ses send-email \
     --from "noreply@yourdomain.com" \
     --destination "ToAddresses=test@example.com" \
     --message "Subject={Data=Test},Body={Text={Data=Test message}}"
   ```

## Security Considerations

1. **Never commit AWS credentials** to version control
2. **Use IAM roles** in production (EC2, Lambda, etc.)
3. **Rotate access keys** regularly
4. **Monitor SES usage** for unusual activity
5. **Set up CloudWatch alarms** for bounce/complaint rates

## Production Checklist

- [ ] Domain verified in SES
- [ ] Out of sandbox mode (if needed)
- [ ] IAM permissions configured
- [ ] Environment variables set
- [ ] Email templates tested
- [ ] Monitoring configured
- [ ] Backup email service (optional) 