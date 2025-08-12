require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const compression = require('compression')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')
const connectDB = require('./config/database')

// Import routes
const authRoutes = require('./routes/auth')
const ridesRoutes = require('./routes/rides')
const reviewsRoutes = require('./routes/reviews')
const offersRoutes = require('./routes/offers')
const partnersRoutes = require('./routes/partners')
const aboutRoutes = require('./routes/about')
const contactRoutes = require('./routes/contact')

// New routes
const usersRoutes = require('./routes/users')
const friendsRoutes = require('./routes/friends')
const chatsRoutes = require('./routes/chats')
const postsRoutes = require('./routes/posts')
const eventsRoutes = require('./routes/events')
const placesRoutes = require('./routes/places')
const communitiesRoutes = require('./routes/communities')
const ecoStatsRoutes = require('./routes/eco-stats')
const notificationsRoutes = require('./routes/notifications')

// Import middleware
const errorHandler = require('./middleware/errorHandler')
const notFound = require('./middleware/notFound')

const app = express()
const PORT = process.env.PORT || 5000

// Connect to MongoDB
connectDB()

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api/', limiter)

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
}))

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Compression middleware
app.use(compression())

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
} else {
  app.use(morgan('combined'))
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/rides', ridesRoutes)
app.use('/api/reviews', reviewsRoutes)
app.use('/api/offers', offersRoutes)
app.use('/api/partners', partnersRoutes)
app.use('/api/about', aboutRoutes)
app.use('/api/contact', contactRoutes)

// New API routes
app.use('/api/user', usersRoutes)
app.use('/api/friends', friendsRoutes)
app.use('/api/chats', chatsRoutes)
app.use('/api/posts', postsRoutes)
app.use('/api/events', eventsRoutes)
app.use('/api/places', placesRoutes)
app.use('/api/communities', communitiesRoutes)
app.use('/api/eco-score', ecoStatsRoutes)
app.use('/api/leaderboard', ecoStatsRoutes) // Leaderboard is part of eco-stats
app.use('/api/notifications', notificationsRoutes)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to EcoTravel Connect API',
    version: '1.0.0',
    documentation: '/api/docs',
    health: '/health'
  })
})

// Error handling middleware (must be last)
app.use(notFound)
app.use(errorHandler)

// Start server
const server = app.listen(PORT, () => {
  console.log(`🌱 EcoTravel Connect API running on port ${PORT}`)
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`📊 Health check: http://localhost:${PORT}/health`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully')
  server.close(() => {
    console.log('Process terminated')
  })
})

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully')
  server.close(() => {
    console.log('Process terminated')
  })
})

module.exports = app
