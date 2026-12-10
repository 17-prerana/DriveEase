function allowedOrigins(value = '') {
  return value.split(',').map((origin) => origin.trim()).filter(Boolean);
}

function corsOriginChecker(origins) {
  return (origin, callback) => {
    if (!origin || origins.length === 0 || origins.includes(origin)) return callback(null, true);
    return callback(null, false);
  };
}

module.exports = { allowedOrigins, corsOriginChecker };
