const express = require('express')
const { auth, optionalAuth } = require('../middleware/auth')
const { validate, schemas } = require('../middleware/validation')
const { Ride, Partner, Review, User, RideRequest, Booking } = require('../models')

const router = express.Router()

// @route   GET /api/rides/popular
// @desc    Get popular rides (top 10 by rating and bookings)
// @access  Public
router.get('/popular', optionalAuth, async (req, res, next) => {
  try {
    const rides = await Ride.find({ isActive: true })
      .populate('partnerId', 'name logoUrl isActive')
      .sort({ isFeatured: -1, 'stats.averageRating': -1, 'stats.totalBookings': -1 })
      .limit(10)
      .lean()

    // Filter out rides with inactive partners
    const activeRides = rides.filter(ride => ride.partnerId && ride.partnerId.isActive)

    // Format the response
    const formattedRides = activeRides.map(ride => ({
      id: ride._id,
      title: ride.title,
      description: ride.description,
      price: ride.price.amount,
      rating: ride.stats.averageRating,
      reviews: ride.stats.totalReviews,
      location: ride.location.name,
      capacity: ride.capacity,
      ecoScore: ride.ecoScore,
      type: ride.type,
      duration: ride.duration,
      image: ride.images && ride.images.length > 0 ? ride.images[0] : null,
      partner: {
        name: ride.partnerId.name,
        logo: ride.partnerId.logoUrl
      },
      features: ride.features || [],
      carbonOffset: ride.carbonOffset
    }))

    res.json({
      success: true,
      data: formattedRides,
      meta: {
        total: formattedRides.length,
        page: 1,
        limit: 10
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/rides
// @desc    Get all rides with filtering and pagination
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      type,
      category,
      location,
      minPrice,
      maxPrice,
      minEcoScore,
      sortBy = 'featured',
      search
    } = req.query

    const skip = (page - 1) * limit

    // Build filter object
    let filter = { isActive: true }

    // Apply filters
    if (type) {
      filter.type = type
    }

    if (category) {
      filter.category = category
    }

    if (location) {
      filter['location.name'] = { $regex: location, $options: 'i' }
    }

    if (minPrice || maxPrice) {
      filter['price.amount'] = {}
      if (minPrice) filter['price.amount'].$gte = parseFloat(minPrice)
      if (maxPrice) filter['price.amount'].$lte = parseFloat(maxPrice)
    }

    if (minEcoScore) {
      filter.ecoScore = { $gte: parseInt(minEcoScore) }
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.name': { $regex: search, $options: 'i' } }
      ]
    }

    // Apply sorting
    let sort = {}
    switch (sortBy) {
      case 'price_low':
        sort = { 'price.amount': 1 }
        break
      case 'price_high':
        sort = { 'price.amount': -1 }
        break
      case 'rating':
        sort = { 'stats.averageRating': -1 }
        break
      case 'eco_score':
        sort = { ecoScore: -1 }
        break
      case 'newest':
        sort = { createdAt: -1 }
        break
      default: // featured
        sort = { isFeatured: -1, 'stats.averageRating': -1 }
    }

    // Get total count for pagination
    const total = await Ride.countDocuments(filter)

    // Get paginated results with populated partner data
    const rides = await Ride.find(filter)
      .populate('partnerId', 'name logoUrl isActive')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    // Filter out rides with inactive partners
    const activeRides = rides.filter(ride => ride.partnerId && ride.partnerId.isActive)

    // Format the response
    const formattedRides = activeRides.map(ride => ({
      id: ride._id,
      title: ride.title,
      description: ride.description,
      price: ride.price.amount,
      rating: ride.stats.averageRating,
      reviews: ride.stats.totalReviews,
      location: ride.location.name,
      capacity: ride.capacity,
      ecoScore: ride.ecoScore,
      type: ride.type,
      category: ride.category,
      duration: ride.duration,
      image: ride.images && ride.images.length > 0 ? ride.images[0] : null,
      partner: {
        name: ride.partnerId.name,
        logo: ride.partnerId.logoUrl
      },
      features: ride.features || [],
      carbonOffset: ride.carbonOffset,
      isFeatured: ride.isFeatured
    }))

    res.json({
      success: true,
      data: formattedRides,
      meta: {
        total: total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/rides/:id
// @desc    Get single ride by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params

    const ride = await Ride.findOne({ _id: id, isActive: true })
      .populate('partnerId', 'name logoUrl description website certification ecoScore isActive')
      .lean()

    if (!ride || !ride.partnerId || !ride.partnerId.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      })
    }

    // Get recent reviews for this ride
    const { Review, User } = require('../models')
    const reviews = await Review.find({ rideId: id, isApproved: true })
      .populate('userId', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()

    // Format the response
    const formattedRide = {
      id: ride._id,
      title: ride.title,
      description: ride.description,
      price: ride.price.amount,
      currency: ride.price.currency,
      rating: ride.stats.averageRating,
      reviews: ride.stats.totalReviews,
      location: ride.location.name,
      pickupLocation: ride.location.pickup?.address,
      dropoffLocation: ride.location.dropoff?.address,
      capacity: ride.capacity,
      ecoScore: ride.ecoScore,
      type: ride.type,
      category: ride.category,
      duration: ride.duration,
      images: ride.images || [],
      features: ride.features || [],
      vehicleType: ride.vehicle?.type,
      fuelType: ride.vehicle?.fuelType,
      wheelchairAccessible: ride.accessibility?.wheelchairAccessible,
      petFriendly: ride.accessibility?.petFriendly,
      availability: ride.availability,
      carbonOffset: ride.carbonOffset,
      totalBookings: ride.stats.totalBookings,
      partner: {
        id: ride.partnerId._id,
        name: ride.partnerId.name,
        logo: ride.partnerId.logoUrl,
        description: ride.partnerId.description,
        website: ride.partnerId.website,
        certificationType: ride.partnerId.certification?.type,
        ecoScore: ride.partnerId.ecoScore
      },
      recentReviews: reviews.map(review => ({
        id: review._id,
        rating: review.rating,
        comment: review.comment,
        title: review.title,
        rideDate: review.rideDate,
        createdAt: review.createdAt,
        user: {
          name: review.userId.name,
          avatar: review.userId.avatarUrl
        },
        verifiedBooking: review.verifiedBooking
      }))
    }

    res.json({
      success: true,
      data: formattedRide
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/rides/types/stats
// @desc    Get ride type statistics
// @access  Public
router.get('/types/stats', async (req, res, next) => {
  try {
    const stats = await Ride.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalBookings: { $sum: '$stats.totalBookings' },
          avgEcoScore: { $avg: '$ecoScore' }
        }
      },
      { $sort: { count: -1 } }
    ])

    const formattedStats = stats.map(stat => ({
      type: stat._id,
      count: stat.count,
      totalBookings: stat.totalBookings || 0,
      averageEcoScore: Math.round(stat.avgEcoScore || 0)
    }))

    res.json({
      success: true,
      data: formattedStats
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/rides
// @desc    Create new ride
// @access  Private (Partners only)
router.post('/', auth, async (req, res, next) => {
  try {
    const {
      title, description, price, type, category, duration, capacity,
      location, pickupLocation, dropoffLocation, vehicleType, fuelType,
      features, availability, images
    } = req.body

    // Check if user is a partner
    const user = await User.findById(req.user.id)
    if (user.role !== 'partner') {
      return res.status(403).json({
        success: false,
        message: 'Only partners can create rides'
      })
    }

    // Find the partner record
    const partner = await Partner.findOne({ userId: req.user.id, isActive: true })
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner profile not found'
      })
    }

    const ride = new Ride({
      title,
      description,
      price: {
        amount: price.amount,
        currency: price.currency || 'USD'
      },
      type,
      category,
      duration,
      capacity,
      location: {
        name: location.name,
        pickup: pickupLocation,
        dropoff: dropoffLocation,
        coordinates: location.coordinates
      },
      vehicle: {
        type: vehicleType,
        fuelType
      },
      features: features || [],
      availability,
      images: images || [],
      partnerId: partner._id,
      ecoScore: calculateEcoScore(fuelType, type), // Helper function
      isActive: true
    })

    await ride.save()

    res.status(201).json({
      success: true,
      message: 'Ride created successfully',
      data: ride
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/rides/:id/request
// @desc    Request ride share
// @access  Private
router.post('/:id/request', auth, async (req, res, next) => {
  try {
    const { id: rideId } = req.params
    const { passengers, departureTime, message, pickupLocation } = req.body

    const ride = await Ride.findById(rideId)
    if (!ride || !ride.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      })
    }

    // Check if user already has a request for this ride
    const existingRequest = await RideRequest.findOne({
      requesterId: req.user.id,
      'matchedRides.rideId': rideId,
      status: { $in: ['active', 'matched'] }
    })

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active request for this ride'
      })
    }

    const rideRequest = new RideRequest({
      requesterId: req.user.id,
      from: pickupLocation || ride.location.pickup,
      to: ride.location.dropoff,
      departureTime: new Date(departureTime),
      passengers,
      transportType: ride.type,
      description: message,
      matchedRides: [{
        rideId: ride._id,
        matchScore: 100, // Perfect match since it's a direct request
        status: 'pending'
      }],
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    })

    await rideRequest.save()

    res.status(201).json({
      success: true,
      message: 'Ride request sent successfully',
      data: rideRequest
    })
  } catch (error) {
    next(error)
  }
})

// @route   PUT /api/rides/:id/status
// @desc    Update ride status
// @access  Private (Partner only)
router.put('/:id/status', auth, async (req, res, next) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const ride = await Ride.findById(id).populate('partnerId')
    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      })
    }

    // Check if user owns this ride
    if (ride.partnerId.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this ride'
      })
    }

    const validStatuses = ['active', 'inactive', 'completed', 'cancelled']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      })
    }

    ride.isActive = status === 'active'
    await ride.save()

    res.json({
      success: true,
      message: 'Ride status updated successfully',
      data: { status }
    })
  } catch (error) {
    next(error)
  }
})

// Helper function to calculate eco score
function calculateEcoScore(fuelType, transportType) {
  const scores = {
    electric: 95,
    hybrid: 80,
    biodiesel: 70,
    gasoline: 40,
    diesel: 35
  }

  const typeMultiplier = {
    bus: 1.2,
    train: 1.3,
    bike: 1.5,
    walk: 1.5,
    carpool: 1.1,
    car: 1.0
  }

  const baseScore = scores[fuelType] || 50
  const multiplier = typeMultiplier[transportType] || 1.0

  return Math.min(100, Math.round(baseScore * multiplier))
}

module.exports = router
