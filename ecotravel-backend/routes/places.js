const express = require('express')
const { auth, optionalAuth } = require('../middleware/auth')
const { Place, SavedPlace, Post, Review } = require('../models')

const router = express.Router()

// @route   POST /api/places
// @desc    Add new place
// @access  Private
router.post('/', auth, async (req, res, next) => {
  try {
    const {
      name, description, category, location, contact, details,
      features, media, tags
    } = req.body

    // Generate slug from name
    const slug = name.toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      + '-' + Date.now()

    const place = new Place({
      name,
      slug,
      description,
      category,
      location,
      contact,
      details,
      features,
      media,
      tags: tags || [],
      createdBy: req.user.id,
      isActive: true,
      isPublic: true
    })

    await place.save()

    res.status(201).json({
      success: true,
      message: 'Place added successfully',
      data: place
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/places
// @desc    Explore destinations
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      page = 1, limit = 20, category, city, country, search,
      lat, lng, radius = 50, sortBy = 'popularity'
    } = req.query
    const skip = (page - 1) * limit

    // Build filter
    const filter = {
      isActive: true,
      isPublic: true
    }

    if (category) filter.category = category
    if (city) filter['location.city'] = new RegExp(city, 'i')
    if (country) filter['location.country'] = new RegExp(country, 'i')

    // Text search
    if (search) {
      filter.$text = { $search: search }
    }

    // Geospatial search
    if (lat && lng) {
      filter['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseFloat(radius) * 1000 // Convert km to meters
        }
      }
    }

    // Build sort criteria
    let sort = {}
    switch (sortBy) {
      case 'rating':
        sort = { 'ratings.averageRating': -1 }
        break
      case 'newest':
        sort = { createdAt: -1 }
        break
      case 'name':
        sort = { name: 1 }
        break
      default: // popularity
        sort = { 'stats.popularityScore': -1 }
    }

    const places = await Place.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const total = await Place.countDocuments(filter)

    // Check if user has saved each place
    let savedPlaceIds = []
    if (req.user) {
      const savedPlaces = await SavedPlace.find({
        userId: req.user.id,
        placeId: { $in: places.map(p => p._id) },
        isActive: true
      }).select('placeId')
      savedPlaceIds = savedPlaces.map(sp => sp.placeId.toString())
    }

    const formattedPlaces = places.map(place => ({
      id: place._id,
      name: place.name,
      slug: place.slug,
      description: place.description,
      category: place.category,
      location: {
        city: place.location.city,
        country: place.location.country,
        coordinates: place.location.coordinates
      },
      ratings: place.ratings,
      stats: place.stats,
      media: {
        coverImage: place.media?.coverImage
      },
      features: {
        accessibility: place.features?.accessibility,
        sustainability: place.features?.sustainability
      },
      tags: place.tags,
      isSaved: savedPlaceIds.includes(place._id.toString()),
      createdAt: place.createdAt
    }))

    res.json({
      success: true,
      data: formattedPlaces,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/places/:id
// @desc    View place detail
// @access  Public
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params

    const place = await Place.findById(id).lean()
    if (!place || !place.isActive || !place.isPublic) {
      return res.status(404).json({
        success: false,
        message: 'Place not found'
      })
    }

    // Check if user has saved this place
    let isSaved = false
    let savedPlaceData = null
    if (req.user) {
      savedPlaceData = await SavedPlace.findOne({
        userId: req.user.id,
        placeId: place._id,
        isActive: true
      })
      isSaved = !!savedPlaceData
    }

    // Get recent posts from this place
    const recentPosts = await Post.find({
      'relatedTo.type': 'place',
      'relatedTo.id': place._id,
      isActive: true,
      isDeleted: false,
      visibility: 'public'
    })
    .populate('authorId', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean()

    res.json({
      success: true,
      data: {
        ...place,
        isSaved,
        savedPlaceData: savedPlaceData ? {
          collection: savedPlaceData.collection,
          visitStatus: savedPlaceData.visitStatus,
          personalNotes: savedPlaceData.personalNotes
        } : null,
        recentPosts: recentPosts.map(post => ({
          id: post._id,
          author: {
            id: post.authorId._id,
            name: post.authorId.name,
            avatar: post.authorId.avatarUrl
          },
          content: {
            text: post.content.text,
            media: post.content.media?.[0]
          },
          engagement: post.engagement,
          createdAt: post.createdAt
        }))
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/places/:id/save
// @desc    Bookmark place
// @access  Private
router.post('/:id/save', auth, async (req, res, next) => {
  try {
    const { id: placeId } = req.params
    const { collection, personalNotes, tags, visitStatus = 'want_to_visit' } = req.body

    const place = await Place.findById(placeId)
    if (!place || !place.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Place not found'
      })
    }

    // Check if already saved
    const existingSave = await SavedPlace.findOne({
      userId: req.user.id,
      placeId,
      isActive: true
    })

    if (existingSave) {
      return res.status(400).json({
        success: false,
        message: 'Place already saved'
      })
    }

    const savedPlace = new SavedPlace({
      userId: req.user.id,
      placeId,
      collection: collection || { name: 'My Saved Places' },
      personalNotes,
      tags: tags || [],
      visitStatus,
      metadata: {
        source: 'manual',
        addedVia: 'web'
      }
    })

    await savedPlace.save()

    // Update place stats
    await Place.findByIdAndUpdate(placeId, {
      $inc: { 'stats.totalSaves': 1 }
    })

    res.status(201).json({
      success: true,
      message: 'Place saved successfully',
      data: savedPlace
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/places/:id/posts
// @desc    Travel posts from that place
// @access  Public
router.get('/:id/posts', optionalAuth, async (req, res, next) => {
  try {
    const { id: placeId } = req.params
    const { page = 1, limit = 20 } = req.query
    const skip = (page - 1) * limit

    const place = await Place.findById(placeId)
    if (!place || !place.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Place not found'
      })
    }

    const posts = await Post.find({
      'relatedTo.type': 'place',
      'relatedTo.id': placeId,
      isActive: true,
      isDeleted: false,
      visibility: 'public'
    })
    .populate('authorId', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean()

    const total = await Post.countDocuments({
      'relatedTo.type': 'place',
      'relatedTo.id': placeId,
      isActive: true,
      isDeleted: false,
      visibility: 'public'
    })

    const formattedPosts = posts.map(post => ({
      id: post._id,
      author: {
        id: post.authorId._id,
        name: post.authorId.name,
        avatar: post.authorId.avatarUrl
      },
      content: post.content,
      type: post.type,
      engagement: post.engagement,
      isLiked: req.user ? post.engagement.likes.users.some(
        like => like.userId.toString() === req.user.id
      ) : false,
      createdAt: post.createdAt
    }))

    res.json({
      success: true,
      data: formattedPosts,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
        place: {
          id: place._id,
          name: place.name
        }
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/places/:id/rate
// @desc    Add/update rating (1–5 stars)
// @access  Private
router.post('/:id/rate', auth, async (req, res, next) => {
  try {
    const { id: placeId } = req.params
    const { rating, review } = req.body

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      })
    }

    const place = await Place.findById(placeId)
    if (!place || !place.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Place not found'
      })
    }

    // Check if user already rated this place
    const existingReview = await Review.findOne({
      userId: req.user.id,
      placeId: placeId
    })

    if (existingReview) {
      // Update existing rating
      const oldRating = existingReview.rating
      existingReview.rating = rating
      if (review) existingReview.comment = review
      await existingReview.save()

      // Update place rating statistics
      const ratingDiff = rating - oldRating
      const newTotal = place.ratings.averageRating * place.ratings.totalReviews + ratingDiff
      place.ratings.averageRating = newTotal / place.ratings.totalReviews
      
      // Update rating breakdown
      place.ratings.ratingBreakdown[`${oldRating}`] -= 1
      place.ratings.ratingBreakdown[`${rating}`] += 1
      
      await place.save()

      return res.json({
        success: true,
        message: 'Rating updated successfully',
        data: { rating, review }
      })
    } else {
      // Create new rating
      const newReview = new Review({
        userId: req.user.id,
        placeId: placeId,
        rating,
        comment: review,
        isApproved: true
      })
      await newReview.save()

      // Update place rating statistics
      const totalReviews = place.ratings.totalReviews + 1
      const newAverage = (place.ratings.averageRating * place.ratings.totalReviews + rating) / totalReviews
      
      place.ratings.totalReviews = totalReviews
      place.ratings.averageRating = newAverage
      place.ratings.ratingBreakdown[`${rating}`] += 1
      
      await place.save()

      return res.status(201).json({
        success: true,
        message: 'Rating added successfully',
        data: { rating, review }
      })
    }
  } catch (error) {
    next(error)
  }
})

module.exports = router
