import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Parse .env.local manually
const envPath = resolve(__dirname, '../.env.local');
for (const line of readFileSync(envPath, 'utf8').split('\n')) {
  const [key, ...rest] = line.split('=');
  if (key && rest.length) process.env[key.trim()] = rest.join('=').trim();
}

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    phone: { type: String, unique: true },
    password: String,
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const existing = await User.findOne({ email: 'admin@store.com' });
  if (existing) {
    console.log('Admin already exists — updating password...');
    existing.password = await bcrypt.hash('soliman1234', 12);
    await existing.save();
    console.log('Password updated.');
  } else {
    await User.create({
      name: 'Admin',
      email: 'admin@store.com',
      phone: '0000000000',
      password: await bcrypt.hash('soliman1234', 12),
      role: 'admin',
    });
    console.log('Admin user created.');
  }

  console.log('Admin Email: admin@store.com');
  console.log('Admin Password: soliman1234');

  // Seed customer
  const customerExisting = await User.findOne({ email: 'soliman@gmail.com' });
  if (customerExisting) {
    console.log('Customer already exists.');
  } else {
    await User.create({
      name: 'Soliman',
      email: 'soliman@gmail.com',
      phone: '1111111111',
      password: await bcrypt.hash('soliman1234', 12),
      role: 'customer',
    });
    console.log('Customer user created.');
  }

  console.log('Customer Email: soliman@gmail.com');
  console.log('Customer Password: soliman1234');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
