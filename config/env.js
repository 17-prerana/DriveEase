function validateEnvironment({ requireDatabase = false } = {}) {
  const missing = [];
  if (!process.env.JWT_SECRET) missing.push('JWT_SECRET');
  const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
  if (requireDatabase && isProduction && !process.env.TURSO_DATABASE_URL) missing.push('TURSO_DATABASE_URL');
  if (missing.length) throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
}

module.exports = { validateEnvironment };
