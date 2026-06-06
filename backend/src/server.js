require('dotenv').config();

const path = require('path');
const express = require('express');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const http = require('http');

const { initSocket } = require('./socket');

const authRoutes = require('./routes/authRoutes');
const homeRoutes = require('./routes/homeRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

// Serve frontend static files
app.use('/static', express.static(path.join(__dirname, '..', 'public', 'static')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/home', homeRoutes);

// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Socket.IO signaling
initSocket(server);

const PORT = process.env.PORT || 5000;

async function start() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('Missing MONGO_URI in environment variables');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');

  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

