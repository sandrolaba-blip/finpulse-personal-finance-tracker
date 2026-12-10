const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err.message);

  // PostgreSQL invalid input or constraint errors
  if (err.code === '23503') {
    return res.status(400).json({ error: 'Invalid category reference.' });
  }
  if (err.code === '23514') {
    return res.status(400).json({ error: 'Input violated database validation rules.' });
  }
  if (err.code === '22P02') {
    return res.status(400).json({ error: 'Invalid ID or data format provided.' });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;
