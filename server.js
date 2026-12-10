require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const { validateEnvironment } = require('./config/env');
const mongoose = require('mongoose');

const PORT = process.env.PORT || 5000;

async function startServer() {
  validateEnvironment();
  if (process.env.MONGO_URI || process.env.MONGODB_URI) {
    await connectDB();
  } else {
    console.warn('MONGO_URI or MONGODB_URI is not set. Server will start, but database routes will not work.');
  }

  const server = app.listen(PORT, () => {
    console.log(`Car Rental API running on http://localhost:${PORT}`);
  });
  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
  return server;
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  });
}

module.exports = app;
