function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error'
  });
}

module.exports = { notFound, errorHandler };

