const mongoose = require('mongoose');
const Company = require('../models/CompanyModel');
const AdminModel = require('../models/AdminModel');
const config = require('../config/config');

const sampleCompanies = [
  {
    name: 'TechCorp Solutions',
    registrationNumber: 'TC001',
    email: 'info@techcorp.com',
    phone: '+1-555-0101',
    website: 'https://techcorp.com',
    address: {
      street: '123 Tech Street',
      city: 'San Francisco',
      state: 'California',
      postalCode: '94105',
      country: 'USA'
    },
    industry: 'Technology',
    companySize: '201-500',
    description: 'Leading technology solutions provider focusing on enterprise software and cloud services.',
    color: '#3B82F6' // Blue
  },
  {
    name: 'Global Manufacturing Inc',
    registrationNumber: 'GMI002',
    email: 'contact@globalmanufacturing.com',
    phone: '+1-555-0102',
    website: 'https://globalmanufacturing.com',
    address: {
      street: '456 Industrial Ave',
      city: 'Detroit',
      state: 'Michigan',
      postalCode: '48201',
      country: 'USA'
    },
    industry: 'Manufacturing',
    companySize: '1000+',
    description: 'International manufacturing company specializing in automotive parts and industrial equipment.',
    color: '#EF4444' // Red
  },
  {
    name: 'FinServ Innovations',
    registrationNumber: 'FSI003',
    email: 'hello@finserv.com',
    phone: '+1-555-0103',
    website: 'https://finserv.com',
    address: {
      street: '789 Financial Plaza',
      city: 'New York',
      state: 'New York',
      postalCode: '10005',
      country: 'USA'
    },
    industry: 'Financial Services',
    companySize: '51-200',
    description: 'Innovative financial services company providing digital banking and investment solutions.',
    color: '#10B981' // Green
  },
  {
    name: 'HealthCare Plus',
    registrationNumber: 'HCP004',
    email: 'info@healthcareplus.com',
    phone: '+1-555-0104',
    website: 'https://healthcareplus.com',
    address: {
      street: '321 Medical Center Dr',
      city: 'Boston',
      state: 'Massachusetts',
      postalCode: '02101',
      country: 'USA'
    },
    industry: 'Healthcare',
    companySize: '11-50',
    description: 'Healthcare technology company providing telemedicine and patient management solutions.',
    color: '#8B5CF6' // Purple
  },
  {
    name: 'EduTech Academy',
    registrationNumber: 'ETA005',
    email: 'contact@edutech.com',
    phone: '+1-555-0105',
    website: 'https://edutech.com',
    address: {
      street: '654 Education Blvd',
      city: 'Austin',
      state: 'Texas',
      postalCode: '73301',
      country: 'USA'
    },
    industry: 'Education',
    companySize: '201-500',
    description: 'Educational technology company developing online learning platforms and digital curriculum.',
    color: '#F59E0B' // Yellow
  }
];

async function seedCompanies() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB');

    // Check if companies already exist
    const existingCompanies = await Company.countDocuments();
    if (existingCompanies > 0) {
      console.log(`${existingCompanies} companies already exist in the database.`);
      console.log('Skipping company seeding...');
      return;
    }

    // Find a default admin user to assign as creator
    let defaultAdmin = await AdminModel.findOne();
    if (!defaultAdmin) {
      console.log('No admin user found. Creating a default admin for company seeding...');
      defaultAdmin = await AdminModel.create({
        firstName: 'System',
        lastName: 'Admin',
        email: 'admin@system.com',
        password: '$2b$10$defaulthashedpassword', // This is just for seeding
        role: 'super_admin',
        isActive: true
      });
    }

    // Create companies
    const companiesWithCreator = sampleCompanies.map(company => ({
      ...company,
      createdBy: defaultAdmin._id
    }));

    const createdCompanies = await Company.insertMany(companiesWithCreator);
    console.log(`Successfully created ${createdCompanies.length} companies:`);
    
    createdCompanies.forEach(company => {
      console.log(`- ${company.name} (${company.industry})`);
    });

    console.log('\nCompany seeding completed successfully!');
    
  } catch (error) {
    console.error('Error seeding companies:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the seeder if this file is executed directly
if (require.main === module) {
  seedCompanies();
}

module.exports = seedCompanies; 