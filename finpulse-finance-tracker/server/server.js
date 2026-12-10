const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const transactionsRoutes = require('./routes/transactions');
const categoriesRoutes = require('./routes/categories');
const goalsRoutes = require('./routes/goals');
const errorHandler = require('./middleware/errorHandler');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'public')));

// API Routes
app.use('/api/transactions', transactionsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/goals', goalsRoutes);

// Health check endpoint (useful for Render)
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

// Fallback to index.html for frontend routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Centralized Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`FinPulse server running on http://localhost:${PORT}`);
});
