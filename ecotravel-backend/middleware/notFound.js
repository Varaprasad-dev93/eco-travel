const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: [
      'GET /health',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/rides/popular',
      'GET /api/rides',
      'GET /api/reviews/latest',
      'GET /api/offers',
      'GET /api/partners',
      'GET /api/about',
      'POST /api/contact'
    ]
  })
}

module.exports = notFound
