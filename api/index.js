// Vercel Serverless Function — wraps the Express backend
require('dotenv').config({ path: require('path').join(__dirname, '../backend/.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

// ─── Middlewares ───────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.PRODUCTION_URL || null,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.some(o => origin.startsWith(o))) return callback(null, true);
    callback(null, true); // Allow all origins in production for flexibility
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting on auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many requests from this IP. Please try again later.' },
});

// ─── MongoDB Connection (cached for serverless) ───────────────────────────
let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;
  try {
    const db = await mongoose.connect(process.env.MONGO_URI, {
      bufferCommands: false,
    });
    isConnected = db.connections[0].readyState === 1;
    console.log('✅  MongoDB connected (serverless)');

    // Seed admin on first connection
    const User = require('../backend/models/User');
    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!existing && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      await User.create({
        name: 'Super Admin',
        email: process.env.ADMIN_EMAIL,
        registrationNumber: 'ADMIN-001',
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
        status: 'approved',
      });
      console.log('✅  Admin account seeded');
    }
  } catch (err) {
    console.error('❌  MongoDB connection error:', err.message);
    throw err;
  }
};

// Connect to DB before handling requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: 'Database connection failed.' });
  }
});

// ─── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth', authLimiter, require('../backend/routes/auth'));
app.use('/api/admin', require('../backend/routes/admin'));
app.use('/api/notes', require('../backend/routes/notes'));
app.use('/api/help', require('../backend/routes/help'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', time: new Date(), env: 'vercel' }));

// ─── Error handler ─────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error.' });
});

// Export for Vercel
module.exports = app;
