const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app = require('./app');
const { initializeDatabase, closeDatabase } = require('./config/db');
const { validateEnvironment } = require('./config/env');
const { seedCars } = require('./seed-data');

const PORT = process.env.PORT || 5000;

async function startServer() {
  validateEnvironment({ requireDatabase: true });
  await initializeDatabase();
  await seedCars();

  const server = app.listen(PORT, () => {
    console.log(`Car Rental API running on http://localhost:${PORT}`);
  });
  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await closeDatabase();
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
