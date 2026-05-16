require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true,
}));
app.use(express.json());

// Cache connection across serverless invocations
let isConnected = false;
async function connectDB() {
  if (isConnected) return;
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce', {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
  });
  isConnected = true;
  console.log('MongoDB connected');
}
connectDB().catch(err => console.error('MongoDB error:', err));

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// One-time seed endpoint — protected by secret key
app.post('/api/seed', async (req, res) => {
  if (req.headers['x-seed-key'] !== process.env.SEED_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  try {
    await connectDB();
    const seedProducts = require('./seed-data');
    const Product = require('./models/Product');
    await Product.deleteMany({});
    const inserted = await Product.insertMany(seedProducts);
    res.json({ success: true, count: inserted.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
