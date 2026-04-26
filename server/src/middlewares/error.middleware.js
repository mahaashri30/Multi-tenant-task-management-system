/**
 * Global error handler middleware
 * Should be the last middleware registered
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  if (err.code === 'P2025') {
    // Prisma: record not found
    return res.status(404).json({ error: 'Resource not found' });
  }

  if (err.code === 'P2002') {
    // Prisma: unique constraint violation
    return res.status(409).json({ error: 'Resource already exists' });
  }

  res.status(500).json({ error: 'Internal server error' });
};
