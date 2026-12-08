require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Doctor.deleteMany({});
    const doctors = await Doctor.insertMany([
      {
        name: 'Dr. Ananya Mehta',
        specialization: 'Cardiology',
        consultationFee: 800,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Patel',
        specialization: 'Dermatology',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Kavita Shah',
        specialization: 'Orthopedics',
        consultationFee: 1000,
        isAvailable: false,
      },
      {
        name: 'Dr. Vikram Desai',
        specialization: 'General Medicine',
        consultationFee: 400,
        isAvailable: true,
      },
    ]);
    console.log(`Seeded ${doctors.length} doctors (including 1 unavailable).`);

    // Seed sample doctor & patient accounts if not already present
    const hashedPassword = await bcrypt.hash('password123', 10);
    await User.findOneAndUpdate(
      { email: 'doctor@medislot.com' },
      {
        name: 'Dr. Ananya Mehta',
        email: 'doctor@medislot.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      },
      { upsert: true, new: true }
    );

    await User.findOneAndUpdate(
      { email: 'patient@medislot.com' },
      {
        name: 'Aarav Joshi',
        email: 'patient@medislot.com',
        password: hashedPassword,
        phone: '9876501234',
        role: 'patient',
      },
      { upsert: true, new: true }
    );
    console.log('Seeded sample accounts: doctor@medislot.com & patient@medislot.com (password: password123)');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seedData();
