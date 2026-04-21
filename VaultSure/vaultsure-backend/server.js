require('dotenv').config();
const express      = require('express');
const cors         = require('cors');
const morgan       = require('morgan');
const path         = require('path');
const { testConnection } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const authRoutes     = require('./routes/authRoutes');
const documentRoutes = require('./routes/documentRoutes');
const staffRoutes    = require('./routes/staffRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── CORS – allow all localhost origins during development ─────────────────────
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (Postman, curl) and any localhost port
    if (!origin || origin.startsWith('http://localhost')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) =>
  res.json({ success: true, status: 'VaultSure API is running', timestamp: new Date().toISOString() })
);

// Routes
app.use('/api/auth',      authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/staff',     staffRoutes);

// 404
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

// Global error handler
app.use(errorHandler);

const start = async () => {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`\n🚀  VaultSure API running at http://localhost:${PORT}`);
    console.log(`📋  Health : http://localhost:${PORT}/api/health`);
    console.log(`🔐  Auth   : http://localhost:${PORT}/api/auth`);
    console.log(`📁  Docs   : http://localhost:${PORT}/api/documents`);
    console.log(`🏦  Staff  : http://localhost:${PORT}/api/staff\n`);
  });
};

start();
