const express = require('express')
const { optionalAuth } = require('../middleware/auth')
const { About, User, Partner, Ride, Booking, Review } = require('../models')

const router = express.Router()

// @route   GET /api/about
// @desc    Get all about sections
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { section } = req.query

    let filter = { isActive: true }

    if (section) {
      filter.section = section
    }

    const aboutSections = await About.find(filter)
      .sort({ sortOrder: 1 })
      .lean()

    const formattedSections = aboutSections.map(section => ({
      id: section._id,
      section: section.section,
      title: section.title,
      description: section.description,
      content: section.content,
      image: section.imageUrl,
      sortOrder: section.sortOrder,
      createdAt: section.createdAt,
      updatedAt: section.updatedAt
    }))

    // If requesting a specific section, return just that section
    if (section && formattedSections.length > 0) {
      return res.json({
        success: true,
        data: formattedSections[0]
      })
    }

    res.json({
      success: true,
      data: formattedSections,
      meta: {
        total: formattedSections.length
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/about/:section
// @desc    Get specific about section
// @access  Public
router.get('/:section', optionalAuth, async (req, res, next) => {
  try {
    const { section } = req.params

    const aboutSection = await About.findOne({
      section: section,
      isActive: true
    }).lean()

    if (!aboutSection) {
      return res.status(404).json({
        success: false,
        message: 'About section not found'
      })
    }

    const formattedSection = {
      id: aboutSection._id,
      section: aboutSection.section,
      title: aboutSection.title,
      description: aboutSection.description,
      content: aboutSection.content,
      image: aboutSection.imageUrl,
      sortOrder: aboutSection.sortOrder,
      createdAt: aboutSection.createdAt,
      updatedAt: aboutSection.updatedAt
    }

    res.json({
      success: true,
      data: formattedSection
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/about/stats/platform
// @desc    Get platform statistics for about page
// @access  Public
router.get('/stats/platform', async (req, res, next) => {
  try {
    // Get total users
    const totalUsers = await User.countDocuments({ isActive: true })

    // Get total partners
    const totalPartners = await Partner.countDocuments({
      isActive: true,
      isVerified: true
    })

    // Get total rides
    const totalRides = await Ride.countDocuments({ isActive: true })

    // Get total bookings
    const totalBookings = await Booking.countDocuments()

    // Get total CO2 saved
    const carbonStats = await Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalCarbonOffset: { $sum: '$environmental.carbonOffset' } } }
    ])
    const totalCarbonOffset = carbonStats.length > 0 ? carbonStats[0].totalCarbonOffset : 0

    // Get cities count
    const cityStats = await Partner.aggregate([
      { $match: { isActive: true, isVerified: true, city: { $ne: null } } },
      { $group: { _id: '$city' } },
      { $count: 'totalCities' }
    ])
    const totalCities = cityStats.length > 0 ? cityStats[0].totalCities : 0

    // Get average satisfaction (from reviews)
    const reviewStats = await Review.aggregate([
      { $match: { isApproved: true } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ])
    const avgRating = reviewStats.length > 0 ? reviewStats[0].avgRating : 0

    // Get carbon credits distributed
    const creditStats = await User.aggregate([
      { $group: { _id: null, totalCredits: { $sum: '$carbonOffsetCredits' } } }
    ])
    const totalCredits = creditStats.length > 0 ? creditStats[0].totalCredits : 0

    res.json({
      success: true,
      data: {
        users: totalUsers,
        partners: totalPartners,
        rides: totalRides,
        bookings: totalBookings,
        cities: totalCities,
        carbonOffsetKg: totalCarbonOffset || 0,
        carbonCredits: totalCredits || 0,
        satisfactionRate: Math.round((avgRating || 0) * 20), // Convert 5-star to percentage
        lastUpdated: new Date().toISOString()
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/about/timeline/milestones
// @desc    Get company milestones timeline
// @access  Public
router.get('/timeline/milestones', async (req, res, next) => {
  try {
    // Get the history section which contains timeline data
    const historySection = await About.findOne({
      section: 'history',
      isActive: true
    }).lean()

    if (!historySection || !historySection.content) {
      return res.json({
        success: true,
        data: [],
        meta: {
          total: 0
        }
      })
    }

    const timeline = historySection.content.timeline || []

    // Add current stats as the latest milestone
    const currentUsers = await User.countDocuments({ isActive: true })

    const carbonStats = await Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalCarbonOffset: { $sum: '$environmental.carbonOffset' } } }
    ])
    const totalCarbonOffset = carbonStats.length > 0 ? carbonStats[0].totalCarbonOffset : 0

    const currentMilestone = {
      year: new Date().getFullYear().toString(),
      event: 'Current Impact',
      description: `${currentUsers} active users, ${Math.round(totalCarbonOffset || 0)} kg CO₂ saved`,
      isCurrent: true
    }

    const fullTimeline = [...timeline, currentMilestone]

    res.json({
      success: true,
      data: fullTimeline,
      meta: {
        total: fullTimeline.length
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/about/team/members
// @desc    Get team members information
// @access  Public
router.get('/team/members', async (req, res, next) => {
  try {
    // Get the team section which contains team member data
    const teamSection = await About.findOne({
      section: 'team',
      isActive: true
    }).lean()

    if (!teamSection || !teamSection.content) {
      return res.json({
        success: true,
        data: [],
        meta: {
          total: 0
        }
      })
    }

    const teamMembers = teamSection.content.team_members || []
    const culture = teamSection.content.culture || []

    res.json({
      success: true,
      data: {
        members: teamMembers,
        culture: culture
      },
      meta: {
        totalMembers: teamMembers.length,
        totalCulturePoints: culture.length
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/about/impact/metrics
// @desc    Get detailed impact metrics
// @access  Public
router.get('/impact/metrics', async (req, res, next) => {
  try {
    // Get real-time metrics
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const userStats = await User.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          newUsers30d: {
            $sum: {
              $cond: [{ $gte: ['$createdAt', thirtyDaysAgo] }, 1, 0]
            }
          }
        }
      }
    ])

    const rideStats = await Ride.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalRides: { $sum: 1 },
          avgEcoScore: { $avg: '$ecoScore' },
          totalBookings: { $sum: '$stats.totalBookings' }
        }
      }
    ])

    const carbonStats = await Booking.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          totalCarbonOffset: { $sum: '$environmental.carbonOffset' },
          totalCompletedRides: { $sum: 1 }
        }
      }
    ])

    const partnerStats = await Partner.aggregate([
      { $match: { isActive: true, isVerified: true } },
      {
        $group: {
          _id: null,
          totalPartners: { $sum: 1 },
          citiesServed: { $addToSet: '$city' }
        }
      },
      {
        $project: {
          totalPartners: 1,
          citiesServed: { $size: '$citiesServed' }
        }
      }
    ])

    const reviewStats = await Review.aggregate([
      { $match: { isApproved: true } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        }
      }
    ])

    // Extract values with defaults
    const users = userStats[0] || { totalUsers: 0, newUsers30d: 0 }
    const rides = rideStats[0] || { totalRides: 0, avgEcoScore: 0, totalBookings: 0 }
    const carbon = carbonStats[0] || { totalCarbonOffset: 0, totalCompletedRides: 0 }
    const partners = partnerStats[0] || { totalPartners: 0, citiesServed: 0 }
    const reviews = reviewStats[0] || { avgRating: 0, totalReviews: 0 }

    // Calculate trees saved (approximate: 1 tree absorbs ~22kg CO2 per year)
    const carbonSaved = carbon.totalCarbonOffset || 0
    const treesSaved = Math.round(carbonSaved / 22)

    res.json({
      success: true,
      data: {
        users: {
          total: users.totalUsers,
          newThisMonth: users.newUsers30d
        },
        rides: {
          total: rides.totalRides,
          averageEcoScore: Math.round(rides.avgEcoScore || 0),
          totalBookings: rides.totalBookings || 0
        },
        environmental: {
          carbonOffsetKg: carbonSaved,
          treesSaved: treesSaved,
          completedRides: carbon.totalCompletedRides
        },
        network: {
          partners: partners.totalPartners,
          cities: partners.citiesServed
        },
        satisfaction: {
          averageRating: reviews.avgRating || 0,
          totalReviews: reviews.totalReviews,
          satisfactionRate: Math.round((reviews.avgRating || 0) * 20)
        },
        lastUpdated: new Date().toISOString()
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
