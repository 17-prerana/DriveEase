function validateEnvironment({ requireDatabase = false } = {}) {
  const missing = [];
  if (!process.env.JWT_SECRET) missing.push('JWT_SECRET');
  if (missing.length) throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
}

module.exports = { validateEnvironment };
