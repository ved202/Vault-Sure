const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE')
    return res.status(400).json({ success: false, message: 'File too large. Max 10MB allowed.' });
  if (err.message && err.message.includes('Only PDF'))
    return res.status(400).json({ success: false, message: err.message });

  // JWT
  if (err.name === 'JsonWebTokenError')
    return res.status(401).json({ success: false, message: 'Invalid token' });

  // MySQL duplicate entry
  if (err.code === 'ER_DUP_ENTRY')
    return res.status(409).json({ success: false, message: 'Email already registered' });

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
};

module.exports = errorHandler;
