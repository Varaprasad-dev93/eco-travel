const express = require('express')
const { optionalAuth } = require('../middleware/auth')
const { Partner, Ride, Review } = require('../models')

const router = express.Router()

// @route   GET /api/partners
// @desc    Get all active partners
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      city,
      certification,
      minEcoScore,
      sortBy = 'rating'
    } = req.query

    const skip = (page - 1) * limit

    let filter = {
      isActive: true,
      isVerified: true
    }

    // Apply filters
    if (city) {
      filter.city = { $regex: city, $options: 'i' }
    }

    if (certification) {
      filter['certification.type'] = certification
    }

    if (minEcoScore) {
      filter.ecoScore = { $gte: parseInt(minEcoScore) }
    }

    // Apply sorting
    let sort = {}
    switch (sortBy) {
      case 'name':
        sort = { name: 1 }
        break
      case 'eco_score':
        sort = { ecoScore: -1 }
        break
      case 'rides':
        sort = { 'stats.totalRides': -1 }
        break
      default: // rating
        sort = { 'stats.averageRating': -1 }
    }

    // Get total count for pagination
    const total = await Partner.countDocuments(filter)

    // Get paginated results
    const partners = await Partner.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const formattedPartners = partners.map(partner => ({
      id: partner._id,
      name: partner.name,
      slug: partner.slug,
      description: partner.description,
      logo: partner.logoUrl,
      website: partner.website,
      location: {
        city: partner.city,
        country: partner.country,
        address: partner.address,
        coordinates: partner.coordinates?.latitude && partner.coordinates?.longitude ? {
          lat: partner.coordinates.latitude,
          lng: partner.coordinates.longitude
        } : null
      },
      certification: {
        type: partner.certification?.type,
        body: partner.certification?.body,
        date: partner.certification?.date,
        expires: partner.certification?.expires
      },
      ecoScore: partner.ecoScore,
      services: partner.services || [],
      vehicleTypes: partner.vehicleTypes || [],
      stats: {
        totalRides: partner.stats?.totalRides || 0,
        averageRating: partner.stats?.averageRating || 0,
        totalReviews: partner.stats?.totalReviews || 0
      },
      isVerified: partner.isVerified
    }))

    res.json({
      success: true,
      data: formattedPartners,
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

// @route   GET /api/partners/:slug
// @desc    Get single partner by slug
// @access  Public
router.get('/:slug', optionalAuth, async (req, res, next) => {
  try {
    const { slug } = req.params

    const partner = await Partner.findOne({
      slug: slug,
      isActive: true,
      isVerified: true
    }).lean()

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      })
    }

    // Get partner's rides
    const rides = await Ride.find({
      partnerId: partner._id,
      isActive: true
    })
    .select('title description price type category duration capacity ecoScore stats images isFeatured')
    .sort({ isFeatured: -1, 'stats.averageRating': -1 })
    .lean()

    // Get recent reviews for this partner
    const reviews = await Review.find({
      partnerId: partner._id,
      isApproved: true
    })
    .populate('userId', 'name avatarUrl')
    .populate('rideId', 'title')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean()

    const formattedPartner = {
      id: partner._id,
      name: partner.name,
      slug: partner.slug,
      description: partner.description,
      logo: partner.logoUrl,
      website: partner.website,
      email: partner.email,
      phone: partner.phone,
      location: {
        address: partner.address,
        city: partner.city,
        country: partner.country,
        coordinates: partner.coordinates?.latitude && partner.coordinates?.longitude ? {
          lat: partner.coordinates.latitude,
          lng: partner.coordinates.longitude
        } : null
      },
      certification: {
        type: partner.certification?.type,
        body: partner.certification?.body,
        date: partner.certification?.date,
        expires: partner.certification?.expires
      },
      ecoScore: partner.ecoScore,
      services: partner.services || [],
      vehicleTypes: partner.vehicleTypes || [],
      stats: {
        totalRides: partner.stats?.totalRides || 0,
        averageRating: partner.stats?.averageRating || 0,
        totalReviews: partner.stats?.totalReviews || 0
      },
      isVerified: partner.isVerified,
      rides: rides.map(ride => ({
        id: ride._id,
        title: ride.title,
        description: ride.description,
        price: ride.price.amount,
        type: ride.type,
        category: ride.category,
        duration: ride.duration,
        capacity: ride.capacity,
        ecoScore: ride.ecoScore,
        rating: ride.stats?.averageRating || 0,
        reviews: ride.stats?.totalReviews || 0,
        image: ride.images && ride.images.length > 0 ? ride.images[0] : null,
        isFeatured: ride.isFeatured
      })),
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
        ride: {
          title: review.rideId.title
        },
        verifiedBooking: review.verifiedBooking
      }))
    }

    res.json({
      success: true,
      data: formattedPartner
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/partners/stats/overview
// @desc    Get partner statistics overview
// @access  Public
router.get('/stats/overview', async (req, res, next) => {
  try {
    // Get total partners
    const totalPartners = await Partner.countDocuments({
      isActive: true,
      isVerified: true
    })

    // Get partners by certification type
    const certificationStats = await Partner.aggregate([
      {
        $match: {
          isActive: true,
          isVerified: true,
          'certification.type': { $ne: null }
        }
      },
      { $group: { _id: '$certification.type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])

    // Get partners by city (top 10)
    const cityStats = await Partner.aggregate([
      {
        $match: {
          isActive: true,
          isVerified: true,
          city: { $ne: null }
        }
      },
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ])

    // Get average eco score
    const ecoScoreStats = await Partner.aggregate([
      { $match: { isActive: true, isVerified: true } },
      { $group: { _id: null, avgEcoScore: { $avg: '$ecoScore' } } }
    ])
    const avgEcoScore = ecoScoreStats.length > 0 ? ecoScoreStats[0].avgEcoScore : 0

    // Get total rides across all partners
    const rideStats = await Partner.aggregate([
      { $match: { isActive: true, isVerified: true } },
      { $group: { _id: null, totalRides: { $sum: '$stats.totalRides' } } }
    ])
    const totalRides = rideStats.length > 0 ? rideStats[0].totalRides : 0

    res.json({
      success: true,
      data: {
        totalPartners: totalPartners,
        totalRides: totalRides || 0,
        averageEcoScore: Math.round(avgEcoScore || 0),
        certificationTypes: certificationStats.map(stat => ({
          type: stat._id,
          count: stat.count
        })),
        topCities: cityStats.map(stat => ({
          city: stat._id,
          count: stat.count
        }))
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/partners/search
// @desc    Search partners by name or location
// @access  Public
router.get('/search', optionalAuth, async (req, res, next) => {
  try {
    const { q, limit = 10 } = req.query

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters long'
      })
    }

    const searchTerm = q.trim()

    const partners = await Partner.find({
      isActive: true,
      isVerified: true,
      $or: [
        { name: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } },
        { city: { $regex: searchTerm, $options: 'i' } },
        { country: { $regex: searchTerm, $options: 'i' } }
      ]
    })
    .select('name slug description logoUrl city country ecoScore stats')
    .sort({ 'stats.averageRating': -1 })
    .limit(parseInt(limit))
    .lean()

    const formattedPartners = partners.map(partner => ({
      id: partner._id,
      name: partner.name,
      slug: partner.slug,
      description: partner.description,
      logo: partner.logoUrl,
      location: `${partner.city}, ${partner.country}`,
      ecoScore: partner.ecoScore,
      rating: partner.stats?.averageRating || 0,
      totalRides: partner.stats?.totalRides || 0
    }))

    res.json({
      success: true,
      data: formattedPartners,
      meta: {
        total: formattedPartners.length,
        query: searchTerm,
        limit: parseInt(limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
