export const errorHandler = (err, _req, res, _next) => {
  console.error('API error:', err);
  if (res.headersSent) {
    return;
  }
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Uventet feil på serveren.',
  });
};