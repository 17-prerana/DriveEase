function notFound(req, res) { res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` }); }

function errorHandler(error, req, res, next) {
  console.error({ requestId: req.requestId, error });
  if (error instanceof SyntaxError && error.status === 400 && Object.prototype.hasOwnProperty.call(error, 'body')) return res.status(400).json({ success: false, message: 'Request body contains invalid JSON' });
  if (error.code === 11000) return res.status(409).json({ success: false, message: `${Object.keys(error.keyPattern || {})[0] || 'Field'} already exists` });
  if (error.code === 'SQLITE_CONSTRAINT' || error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ success: false, message: error.message.includes('users.email') ? 'email already exists' : 'Resource already exists' });
  if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: Object.values(error.errors).map((item) => item.message).join(', ') });
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid ID format' });
  const status = error.statusCode || 500;
  const message = status >= 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message || 'Internal server error';
  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };
