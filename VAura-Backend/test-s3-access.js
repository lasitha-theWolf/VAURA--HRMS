const { S3Client, HeadObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const config = require('./config/config');

async function testS3Access() {
  console.log('Testing S3 Access...');
  console.log('Config:', {
    region: config.AWS.S3.REGION,
    bucketName: config.AWS.S3.BUCKET_NAME,
    bucketUrl: config.AWS.S3.BUCKET_URL,
    hasAccessKey: !!config.AWS.S3.ACCESS_KEY_ID,
    hasSecretKey: !!config.AWS.S3.SECRET_ACCESS_KEY
  });

  const s3Client = new S3Client({
    region: config.AWS.S3.REGION,
    credentials: {
      accessKeyId: config.AWS.S3.ACCESS_KEY_ID,
      secretAccessKey: config.AWS.S3.SECRET_ACCESS_KEY,
    },
  });

  try {
    // Test 1: List objects in the bucket
    console.log('\n1. Testing bucket access...');
    const listCommand = new ListObjectsV2Command({
      Bucket: config.AWS.S3.BUCKET_NAME,
      MaxKeys: 10
    });
    
    const listResult = await s3Client.send(listCommand);
    console.log('✅ Bucket access successful');
    console.log('Files in bucket:', listResult.Contents?.length || 0);
    
    if (listResult.Contents && listResult.Contents.length > 0) {
      console.log('Sample files:');
      listResult.Contents.slice(0, 5).forEach(file => {
        console.log(`  - ${file.Key} (${file.Size} bytes)`);
      });
    }

    // Test 2: Check specific logo files
    console.log('\n2. Testing specific logo files...');
    const logoFiles = [
      'company-logos/1755065155983-azqmfrwkmc.png',
      'company-logos/1755065155404-e04rl7adsme.jpg'
    ];

    for (const logoFile of logoFiles) {
      try {
        const headCommand = new HeadObjectCommand({
          Bucket: config.AWS.S3.BUCKET_NAME,
          Key: logoFile
        });
        
        const headResult = await s3Client.send(headCommand);
        console.log(`✅ ${logoFile} - EXISTS (${headResult.ContentLength} bytes, ${headResult.ContentType})`);
      } catch (error) {
        if (error.name === 'NotFound') {
          console.log(`❌ ${logoFile} - NOT FOUND`);
        } else {
          console.log(`❌ ${logoFile} - ERROR: ${error.message}`);
        }
      }
    }

    // Test 3: Test public URL access
    console.log('\n3. Testing public URL access...');
    const testUrls = [
      'https://vaura-file-uploads.s3.eu-north-1.amazonaws.com/company-logos/1755065155983-azqmfrwkmc.png',
      'https://vaura-file-uploads.s3.eu-north-1.amazonaws.com/company-logos/1755065155404-e04rl7adsme.jpg'
    ];

    for (const url of testUrls) {
      try {
        const response = await fetch(url, { method: 'HEAD' });
        if (response.ok) {
          console.log(`✅ ${url} - ACCESSIBLE (${response.headers.get('content-length')} bytes)`);
        } else {
          console.log(`❌ ${url} - HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (error) {
        console.log(`❌ ${url} - ERROR: ${error.message}`);
      }
    }

  } catch (error) {
    console.error('❌ S3 Access Error:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testS3Access().then(() => {
  console.log('\nTest completed');
  process.exit(0);
}).catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
}); 