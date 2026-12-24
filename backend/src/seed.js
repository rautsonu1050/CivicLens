import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';

async function seedUsers() {
  await connectDB();

  const accounts = [
    {
      name: 'Sonu Kumar',
      email: 'citizen@civiclens.com',
      passwordHash: await bcrypt.hash('Citizen@123', 12),
      role: 'citizen',
      isActive: true,
      isVerified: true,
    },
    {
      name: 'Officer Priya Nair',
      email: 'authority@civiclens.com',
      passwordHash: await bcrypt.hash('Authority@123', 12),
      role: 'authority',
      isActive: true,
      isVerified: true,
    },
  ];

  for (const acc of accounts) {
    await User.findOneAndUpdate(
      { email: acc.email },
      { $set: acc },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded Citizen (citizen@civiclens.com) and Authority (authority@civiclens.com).');
  await mongoose.connection.close();
}

seedUsers().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});