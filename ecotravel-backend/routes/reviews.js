const express = require('express')
const { auth, optionalAuth } = require('../middleware/auth')
const { validate, schemas } = require('../middleware/validation')
const { Review, User, Ride, Partner } = require('../models')

const router = express.Router()

// @route   GET /api/reviews/latest
// @desc    Get latest reviews
// @access  Public
router.get('/latest', optionalAuth, async (req, res, next) => {
  try {
    const { limit = 4 } = req.query

    const reviews = await Review.find({ isApproved: true })
      .populate('userId', 'name avatarUrl')
      .populate('rideId', 'title type')
      .populate('partnerId', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .lean()

    const formattedReviews = reviews.map(review => ({
      id: review._id,
      rating: review.rating,
      comment: review.comment,
      title: review.title,
      rideDate: review.rideDate,
      createdAt: review.createdAt,
      verifiedBooking: review.verifiedBooking,
      helpfulVotes: review.votes.helpful,
      totalVotes: review.votes.total,
      user: {
        name: review.userId.name,
        avatar: review.userId.avatarUrl
      },
      ride: {
        title: review.rideId.title,
        type: review.rideId.type
      },
      partner: {
        name: review.partnerId.name
      }
    }))

    res.json({
      success: true,
      data: formattedReviews,
      meta: {
        total: formattedReviews.length,
        limit: parseInt(limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/reviews/ride/:rideId
// @desc    Get reviews for a specific ride
// @access  Public
router.get('/ride/:rideId', optionalAuth, async (req, res, next) => {
  try {
    const { rideId } = req.params
    const { page = 1, limit = 10, sortBy = 'newest' } = req.query
    const skip = (page - 1) * limit

    // Apply sorting
    let sort = {}
    switch (sortBy) {
      case 'oldest':
        sort = { createdAt: 1 }
        break
      case 'rating_high':
        sort = { rating: -1 }
        break
      case 'rating_low':
        sort = { rating: 1 }
        break
      case 'helpful':
        sort = { 'votes.helpful': -1 }
        break
      default: // newest
        sort = { createdAt: -1 }
    }

    // Get total count
    const total = await Review.countDocuments({
      rideId: rideId,
      isApproved: true
    })

    // Get paginated results
    const reviews = await Review.find({
      rideId: rideId,
      isApproved: true
    })
    .populate('userId', 'name avatarUrl')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .lean()

    // Get rating distribution
    const ratingStats = await Review.aggregate([
      { $match: { rideId: rideId, isApproved: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } }
    ])

    const formattedReviews = reviews.map(review => ({
      id: review._id,
      rating: review.rating,
      comment: review.comment,
      title: review.title,
      rideDate: review.rideDate,
      createdAt: review.createdAt,
      verifiedBooking: review.verifiedBooking,
      helpfulVotes: review.votes.helpful,
      totalVotes: review.votes.total,
      photos: review.photos || [],
      user: {
        name: review.userId.name,
        avatar: review.userId.avatarUrl
      }
    }))

    res.json({
      success: true,
      data: formattedReviews,
      meta: {
        total: total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
        ratingDistribution: ratingStats.map(stat => ({
          rating: stat._id,
          count: stat.count
        }))
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/reviews
// @desc    Create a new review
// @access  Private
router.post('/', auth, validate(schemas.review), async (req, res, next) => {
  try {
    const { rideId, rating, comment, title, rideDate } = req.body
    const userId = req.user.id

    // Check if ride exists
    const ride = await Ride.findById(rideId).select('partnerId title').lean()

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      })
    }

    // Check if user already reviewed this ride
    const existingReview = await Review.findOne({
      userId: userId,
      rideId: rideId
    })

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this ride'
      })
    }

    // Check if user has booked this ride (for verified booking flag)
    const booking = await Booking.findOne({
      userId: userId,
      rideId: rideId,
      status: 'completed'
    })

    // Create review
    const newReview = new Review({
      userId: userId,
      rideId: rideId,
      partnerId: ride.partnerId,
      rating,
      comment,
      title,
      rideDate: rideDate,
      verifiedBooking: !!booking,
      isApproved: true // Auto-approve for now
    })

    await newReview.save()

    // Update ride's average rating and review count
    const rideRatingStats = await Review.aggregate([
      { $match: { rideId: rideId, isApproved: true } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 }
        }
      }
    ])

    if (rideRatingStats.length > 0) {
      await Ride.findByIdAndUpdate(rideId, {
        'stats.averageRating': parseFloat(rideRatingStats[0].avgRating.toFixed(2)),
        'stats.totalReviews': rideRatingStats[0].reviewCount
      })
    }

    // Update partner's average rating
    const partnerRatingStats = await Review.aggregate([
      { $match: { partnerId: ride.partnerId, isApproved: true } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 }
        }
      }
    ])

    if (partnerRatingStats.length > 0) {
      await Partner.findByIdAndUpdate(ride.partnerId, {
        'stats.averageRating': parseFloat(partnerRatingStats[0].avgRating.toFixed(2)),
        'stats.totalReviews': partnerRatingStats[0].reviewCount
      })
    }

    // Get the created review with user info
    const populatedReview = await Review.findById(newReview._id)
      .populate('userId', 'name avatarUrl')
      .lean()

    const formattedReview = {
      id: populatedReview._id,
      rating: populatedReview.rating,
      comment: populatedReview.comment,
      title: populatedReview.title,
      rideDate: populatedReview.rideDate,
      createdAt: populatedReview.createdAt,
      verifiedBooking: populatedReview.verifiedBooking,
      user: {
        name: populatedReview.userId.name,
        avatar: populatedReview.userId.avatarUrl
      }
    }

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: formattedReview
    })
  } catch (error) {
    next(error)
  }
})

// @route   PUT /api/reviews/:id/helpful
// @desc    Mark review as helpful
// @access  Private
router.put('/:id/helpful', auth, async (req, res, next) => {
  try {
    const { id } = req.params
    const { helpful } = req.body // true for helpful, false for not helpful

    const review = await Review.findById(id)
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      })
    }

    // In a real app, you'd track which users voted on which reviews
    // For now, just increment the counters
    review.votes.total += 1

    if (helpful) {
      review.votes.helpful += 1
    }

    await review.save()

    res.json({
      success: true,
      message: 'Vote recorded successfully'
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/reviews/user/my-reviews
// @desc    Get current user's reviews
// @access  Private
router.get('/user/my-reviews', auth, async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query
    const skip = (page - 1) * limit
    const userId = req.user.id

    const reviews = await Review.find({ userId: userId })
      .populate('rideId', 'title images')
      .populate('partnerId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    // Get total count
    const total = await Review.countDocuments({ userId: userId })

    const formattedReviews = reviews.map(review => ({
      id: review._id,
      rating: review.rating,
      comment: review.comment,
      title: review.title,
      rideDate: review.rideDate,
      createdAt: review.createdAt,
      verifiedBooking: review.verifiedBooking,
      isApproved: review.isApproved,
      helpfulVotes: review.votes.helpful,
      totalVotes: review.votes.total,
      ride: {
        id: review.rideId._id,
        title: review.rideId.title,
        image: review.rideId.images && review.rideId.images.length > 0 ? review.rideId.images[0] : null
      },
      partner: {
        name: review.partnerId.name
      }
    }))

    res.json({
      success: true,
      data: formattedReviews,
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

module.exports = router
