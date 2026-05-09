import mongoose from 'mongoose';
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

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String },
    slug: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    images: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Category =
  mongoose.models.Category || mongoose.model('Category', categorySchema);
const Product =
  mongoose.models.Product || mongoose.model('Product', productSchema);

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Seed categories
  const categories = [
    {
      name: 'Electronics',
      description: 'Electronic gadgets and devices',
      slug: 'electronics',
    },
    { name: 'Clothing', description: 'Fashion and apparel', slug: 'clothing' },
    { name: 'Books', description: 'Books and literature', slug: 'books' },
    {
      name: 'Home & Garden',
      description: 'Home improvement and gardening',
      slug: 'home-garden',
    },
  ];

  const categoryDocs = [];
  for (const cat of categories) {
    let category = await Category.findOne({ slug: cat.slug });
    if (!category) {
      category = await Category.create(cat);
      console.log(`Created category: ${cat.name}`);
    }
    categoryDocs.push(category);
  }

  // Seed products
  const products = [
    {
      name: 'Wireless Headphones',
      description: 'High-quality wireless headphones with noise cancellation.',
      price: 199.99,
      stock: 50,
      category: categoryDocs[0]._id,
      images: ['https://via.placeholder.com/300x300?text=Headphones'],
      isFeatured: true,
    },
    {
      name: 'Smartphone Case',
      description: 'Protective case for smartphones.',
      price: 29.99,
      stock: 100,
      category: categoryDocs[0]._id,
      images: ['https://via.placeholder.com/300x300?text=Phone+Case'],
      isFeatured: false,
    },
    {
      name: 'T-Shirt',
      description: 'Comfortable cotton t-shirt.',
      price: 19.99,
      stock: 200,
      category: categoryDocs[1]._id,
      images: ['https://via.placeholder.com/300x300?text=T-Shirt'],
      isFeatured: true,
    },
    {
      name: 'Jeans',
      description: 'Classic blue jeans.',
      price: 49.99,
      stock: 80,
      category: categoryDocs[1]._id,
      images: ['https://via.placeholder.com/300x300?text=Jeans'],
      isFeatured: false,
    },
    {
      name: 'Programming Book',
      description: 'Learn to code with this comprehensive guide.',
      price: 39.99,
      stock: 30,
      category: categoryDocs[2]._id,
      images: ['https://via.placeholder.com/300x300?text=Book'],
      isFeatured: true,
    },
    {
      name: 'Garden Tools Set',
      description: 'Essential tools for gardening.',
      price: 59.99,
      stock: 40,
      category: categoryDocs[3]._id,
      images: ['https://via.placeholder.com/300x300?text=Garden+Tools'],
      isFeatured: false,
    },
  ];

  for (const prod of products) {
    const existing = await Product.findOne({ name: prod.name });
    if (!existing) {
      await Product.create(prod);
      console.log(`Created product: ${prod.name}`);
    } else {
      console.log(`Product already exists: ${prod.name}`);
    }
  }

  console.log('Seeding completed.');
  await mongoose.disconnect();
}

seed().catch(console.error);
