const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

async function createAdminUser() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/gullyguide');
    
    // Check if admin exists
    const adminExists = await User.findOne({ email: 'admin@gullyguide.com' });
    
    if (adminExists) {
      console.log('Admin user already exists');
      process.exit(0);
    }
    
    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123456', 10);
    const admin = new User({
      name: 'Admin User',
      email: 'admin@gullyguide.com',
      password: hashedPassword,
      role: 'admin',
      status: 'active'
    });
    
    await admin.save();
    console.log('Admin user created successfully!');
    console.log('Email: admin@gullyguide.com');
    console.log('Password: admin123456');
    console.log('⚠️  IMPORTANT: Change this password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();
