const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

// Default admin credentials
const DEFAULT_ADMIN = {
  name: 'Admin',
  email: 'admin@foody.com',
  password: 'admin123',
  role: 'admin'
};

async function seedAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/foody');
    console.log('MongoDB connected');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: DEFAULT_ADMIN.email });
    
    if (existingAdmin) {
      console.log('Admin user already exists!');
      console.log('Email:', DEFAULT_ADMIN.email);
      console.log('To reset password, delete the user from database and run this script again.');
      process.exit(0);
    }

    // Create admin user
    const admin = new User(DEFAULT_ADMIN);
    await admin.save();

    console.log('✅ Default admin user created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:', DEFAULT_ADMIN.email);
    console.log('🔑 Password:', DEFAULT_ADMIN.password);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('⚠️  Please change the password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

seedAdmin();
