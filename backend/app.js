const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const carRoutes = require('./routes/carRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const securityHeaders = require('./middleware/securityHeaders');
const requestId = require('./middleware/requestId');
const { allowedOrigins, corsOriginChecker } = require('./config/cors');
const { getDb } = require('./config/db');
const { seedCars } = require('./seed-data');

const app = express();
app.disable('x-powered-by');
app.use(requestId);
app.use(securityHeaders);
app.use(cors({ origin: corsOriginChecker(allowedOrigins(process.env.CORS_ORIGINS)) }));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.json({ message: 'Car Rental Management System API', version: '1.0.0' }));
app.get('/api/health', (req, res) => res.json({ success: true, message: 'API is healthy' }));
app.get('/api/health/ready', (req, res) => {
  getDb().then(() => res.json({ success: true, message: 'API and database are ready' })).catch(() => res.status(503).json({ success: false, message: 'Database is not ready' }));
});
app.use('/api/cars', async (req, res, next) => {
  try { await seedCars(); next(); } catch (error) { next(error); }
});
app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
