# AWS S3 File Upload Setup Guide

This guide explains how to configure AWS S3 (Simple Storage Service) for file uploads in VAura, specifically for company logos and other media files.

## Prerequisites

1. AWS Account
2. S3 Bucket created
3. AWS Access Keys with S3 permissions
4. Proper CORS configuration for the bucket

## Setup Steps

### 1. Create S3 Bucket

1. **Log into AWS Console** and navigate to S3 (Simple Storage Service)
2. **Create a new bucket**:
   - Click "Create bucket"
   - Choose a unique bucket name (e.g., `vaura-uploads`)
   - Select your preferred region
   - Keep default settings for versioning and encryption
   - **Important**: Uncheck "Block all public access" if you want public read access to uploaded files
   - Click "Create bucket"

### 2. Configure Bucket Permissions

1. **Go to your bucket** and click on the "Permissions" tab
2. **Update bucket policy** to allow public read access (required for file display):
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::your-bucket-name/*"
       }
     ]
   }
   ```
3. **Important**: Modern S3 buckets have ACLs disabled by default. The application uses bucket policies instead of ACLs for public access control.

### 3. Configure CORS

1. **In the bucket "Permissions" tab**, scroll down to "Cross-origin resource sharing (CORS)"
2. **Click "Edit"** and add the following CORS configuration:
   ```json
   [
     {
       "AllowedHeaders": [
         "*"
       ],
       "AllowedMethods": [
         "GET",
         "PUT",
         "POST",
         "DELETE",
         "HEAD"
       ],
       "AllowedOrigins": [
         "http://localhost:3000",
         "https://your-frontend-domain.com"
       ],
       "ExposeHeaders": [
         "ETag"
       ],
       "MaxAgeSeconds": 3000
     }
   ]
   ```

### 4. Create IAM User and Access Keys

1. **Go to IAM Console**
2. **Create a new user** or use existing user
3. **Attach S3 policy**:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "s3:PutObject",
           "s3:GetObject",
           "s3:DeleteObject"
         ],
         "Resource": "arn:aws:s3:::your-bucket-name/*"
       },
       {
         "Effect": "Allow",
         "Action": [
           "s3:ListBucket"
         ],
         "Resource": "arn:aws:s3:::your-bucket-name"
       }
     ]
   }
   ```
4. **Create Access Keys** for the user
5. **Note down** the Access Key ID and Secret Access Key

### 5. Environment Configuration

Add the following variables to your `.env` file:

```env
# AWS S3 Configuration
AWS_S3_REGION=eu-north-1
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_S3_BUCKET_NAME=your-bucket-name
AWS_S3_BUCKET_URL=https://your-bucket-name.s3.eu-north-1.amazonaws.com
```

### 6. Folder Structure

The S3 bucket will automatically create the following folder structure:
```
your-bucket-name/
├── company-logos/          # Company logo uploads
├── user-avatars/          # User profile pictures (future)
└── documents/             # Other document uploads (future)
```

## File Upload Features

### Supported File Types
- **Images**: JPEG, PNG, GIF, WebP
- **Maximum file size**: 5MB
- **Automatic file naming**: Timestamp + random string to prevent conflicts

### Upload Process
1. **Frontend validation**: File type and size validation
2. **Backend validation**: Additional server-side validation
3. **S3 upload**: File uploaded to appropriate folder
4. **URL generation**: Public URL generated for file access
5. **Database storage**: File URL stored in company record

### Security Features
- **File type validation**: Only allowed image types
- **File size limits**: Prevents large file uploads
- **Unique file names**: Prevents file conflicts
- **Public read access**: Files are publicly accessible for display
- **Automatic cleanup**: Old files can be deleted when companies are removed

## Testing

### Test File Upload
1. **Start the backend server**
2. **Test upload endpoint**:
   ```bash
   curl -X POST http://localhost:5000/api/upload/company-logo \
     -F "logo=@/path/to/test-image.jpg"
   ```

### Test File Deletion
1. **Test delete endpoint**:
   ```bash
   curl -X DELETE http://localhost:5000/api/upload/company-logo \
     -H "Content-Type: application/json" \
     -d '{"fileUrl": "https://your-bucket.s3.region.amazonaws.com/path/to/file.jpg"}'
   ```

## Troubleshooting

### Common Issues

1. **"Access denied" error**:
   - Verify AWS credentials
   - Check IAM permissions
   - Ensure bucket name is correct

2. **"The bucket does not allow ACLs" error**:
   - This error occurs when trying to use ACLs on buckets that have them disabled
   - The application has been updated to use bucket policies instead of ACLs
   - Ensure your bucket has the correct bucket policy for public read access

3. **"Logo failed to load" error in browser**:
   - Check if the S3 bucket region matches the URL region
   - Verify the bucket policy allows public read access
   - Ensure CORS is properly configured for browser access
   - Test the logo URLs directly in browser to verify accessibility
   - Run the S3 test script: `node test-s3-access.js`
   - Open `test-logos.html` in browser to test logo accessibility
   - No ACL permissions are needed in IAM policies

3. **"CORS error" in browser**:
   - Check CORS configuration in S3 bucket
   - Verify allowed origins include your frontend URL

4. **"File not found" error**:
   - Check bucket region configuration
   - Verify bucket URL format

5. **"Invalid file type" error**:
   - Check file extension
   - Verify MIME type detection

### Debugging

1. **Check S3 console** for uploaded files
2. **Monitor CloudWatch logs** for S3 access
3. **Test with AWS CLI**:
   ```bash
   aws s3 ls s3://your-bucket-name/company-logos/
   ```

## Production Considerations

### Security
1. **Use IAM roles** instead of access keys in production
2. **Implement file access controls** if needed
3. **Set up CloudTrail** for audit logging
4. **Configure bucket versioning** for file recovery

### Performance
1. **Use CloudFront** for global file delivery
2. **Implement image optimization** (resize, compress)
3. **Set appropriate cache headers**
4. **Monitor S3 usage and costs**

### Monitoring
1. **Set up CloudWatch alarms** for S3 errors
2. **Monitor upload success rates**
3. **Track storage usage and costs**
4. **Implement file cleanup policies**

## Cost Optimization

### S3 Storage Classes
- **Standard**: For frequently accessed files
- **IA (Infrequent Access)**: For less frequently accessed files
- **Glacier**: For long-term archival

### Lifecycle Policies
1. **Move old files** to cheaper storage classes
2. **Delete old versions** after a certain period
3. **Archive unused files** to Glacier

## Backup and Recovery

1. **Enable bucket versioning** for file recovery
2. **Set up cross-region replication** for disaster recovery
3. **Regular backup testing** of critical files
4. **Document recovery procedures**

---

**Note**: This setup provides a secure and scalable file upload solution for VAura. Make sure to follow AWS best practices and security guidelines for production deployments. 