const express = require('express')
const { optionalAuth, auth } = require('../middleware/auth')
const { Offer, Booking } = require('../models')

const router = express.Router()

// @route   GET /api/offers
// @desc    Get active offers
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { featured = false, limit = 10 } = req.query
    const now = new Date()

    let filter = {
      isActive: true,
      'validity.from': { $lte: now },
      'validity.until': { $gte: now }
    }

    if (featured === 'true') {
      filter.isFeatured = true
    }

    const offers = await Offer.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .lean()

    const formattedOffers = offers.map(offer => ({
      id: offer._id,
      title: offer.title,
      description: offer.description,
      type: offer.discount.type,
      discount: offer.discount.value,
      discountUnit: offer.discount.unit,
      code: offer.code,
      validUntil: offer.validity.until,
      minimumAmount: offer.restrictions?.minimumAmount || null,
      maximumDiscount: offer.restrictions?.maximumDiscount || null,
      usageLimit: offer.usage?.limit,
      usageCount: offer.usage?.count,
      userUsageLimit: offer.usage?.userLimit,
      targetAudience: offer.targetAudience,
      isFeatured: offer.isFeatured,
      termsConditions: offer.termsConditions,
      applicableRides: offer.restrictions?.applicableRides || null,
      applicablePartners: offer.restrictions?.applicablePartners || null
    }))

    res.json({
      success: true,
      data: formattedOffers,
      meta: {
        total: formattedOffers.length,
        limit: parseInt(limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/offers/:code
// @desc    Get offer by code and validate
// @access  Public
router.get('/:code', optionalAuth, async (req, res, next) => {
  try {
    const { code } = req.params
    const { rideId, userId } = req.query
    const now = new Date()

    const offer = await Offer.findOne({
      code: code.toUpperCase(),
      isActive: true,
      'validity.from': { $lte: now },
      'validity.until': { $gte: now }
    }).lean()

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found or expired'
      })
    }

    // Check usage limits
    if (offer.usage?.limit && offer.usage?.count >= offer.usage?.limit) {
      return res.status(400).json({
        success: false,
        message: 'Offer usage limit reached'
      })
    }

    // Check if offer applies to specific rides
    if (rideId && offer.restrictions?.applicableRides) {
      if (!offer.restrictions.applicableRides.includes(rideId)) {
        return res.status(400).json({
          success: false,
          message: 'Offer not applicable to this ride'
        })
      }
    }

    // Check user-specific usage limit
    if (userId && offer.usage?.userLimit) {
      // In a real app, you'd track user usage in a separate table
      // For now, we'll skip this check
    }

    // Check target audience
    if (userId && offer.targetAudience === 'new_users') {
      // Check if user is new (has no previous bookings)
      const bookingCount = await Booking.countDocuments({ userId: userId })

      if (bookingCount > 0) {
        return res.status(400).json({
          success: false,
          message: 'Offer only available for new users'
        })
      }
    }

    const formattedOffer = {
      id: offer._id,
      title: offer.title,
      description: offer.description,
      type: offer.discount.type,
      discount: offer.discount.value,
      discountUnit: offer.discount.unit,
      code: offer.code,
      validUntil: offer.validity.until,
      minimumAmount: offer.restrictions?.minimumAmount || null,
      maximumDiscount: offer.restrictions?.maximumDiscount || null,
      usageLimit: offer.usage?.limit,
      usageCount: offer.usage?.count,
      userUsageLimit: offer.usage?.userLimit,
      targetAudience: offer.targetAudience,
      termsConditions: offer.termsConditions,
      isValid: true
    }

    res.json({
      success: true,
      data: formattedOffer
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/offers/:code/apply
// @desc    Apply offer to calculate discount
// @access  Public
router.post('/:code/apply', optionalAuth, async (req, res, next) => {
  try {
    const { code } = req.params
    const { rideId, amount, userId } = req.body

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required'
      })
    }

    const now = new Date()

    const offer = await Offer.findOne({
      code: code.toUpperCase(),
      isActive: true,
      'validity.from': { $lte: now },
      'validity.until': { $gte: now }
    }).lean()

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found or expired'
      })
    }

    // Validate offer (same checks as above)
    if (offer.usage?.limit && offer.usage?.count >= offer.usage?.limit) {
      return res.status(400).json({
        success: false,
        message: 'Offer usage limit reached'
      })
    }

    if (offer.restrictions?.minimumAmount && amount < offer.restrictions.minimumAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is $${offer.restrictions.minimumAmount}`
      })
    }

    if (rideId && offer.restrictions?.applicableRides) {
      if (!offer.restrictions.applicableRides.includes(rideId)) {
        return res.status(400).json({
          success: false,
          message: 'Offer not applicable to this ride'
        })
      }
    }

    // Calculate discount
    let discountAmount = 0

    switch (offer.discount.type) {
      case 'percentage':
        discountAmount = (amount * offer.discount.value) / 100
        break
      case 'fixed_amount':
        discountAmount = offer.discount.value
        break
      case 'free_ride':
        discountAmount = amount
        break
      default:
        discountAmount = 0
    }

    // Apply maximum discount limit
    if (offer.restrictions?.maximumDiscount && discountAmount > offer.restrictions.maximumDiscount) {
      discountAmount = offer.restrictions.maximumDiscount
    }

    // Ensure discount doesn't exceed the original amount
    if (discountAmount > amount) {
      discountAmount = amount
    }

    const finalAmount = amount - discountAmount

    res.json({
      success: true,
      data: {
        originalAmount: parseFloat(amount),
        discountAmount: parseFloat(discountAmount.toFixed(2)),
        finalAmount: parseFloat(finalAmount.toFixed(2)),
        offer: {
          id: offer._id,
          title: offer.title,
          code: offer.code,
          type: offer.discount.type,
          discount: offer.discount.value,
          discountUnit: offer.discount.unit
        }
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/offers/user/available
// @desc    Get offers available for current user
// @access  Private
router.get('/user/available', auth, async (req, res, next) => {
  try {
    const userId = req.user.id
    const now = new Date()

    // Get user's booking history to determine eligibility
    const bookingCount = await Booking.countDocuments({ userId: userId })
    const isNewUser = bookingCount === 0

    // Build filter for target audience
    let targetAudienceFilter = {
      $or: [
        { targetAudience: 'all' },
        { targetAudience: { $exists: false } }
      ]
    }

    if (isNewUser) {
      targetAudienceFilter.$or.push({ targetAudience: 'new_users' })
    } else {
      targetAudienceFilter.$or.push({ targetAudience: 'returning_users' })
    }

    const offers = await Offer.find({
      isActive: true,
      'validity.from': { $lte: now },
      'validity.until': { $gte: now },
      ...targetAudienceFilter
    })
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean()

    const formattedOffers = offers.map(offer => ({
      id: offer._id,
      title: offer.title,
      description: offer.description,
      type: offer.discount.type,
      discount: offer.discount.value,
      discountUnit: offer.discount.unit,
      code: offer.code,
      validUntil: offer.validity.until,
      minimumAmount: offer.restrictions?.minimumAmount || null,
      maximumDiscount: offer.restrictions?.maximumDiscount || null,
      userUsageLimit: offer.usage?.userLimit,
      isFeatured: offer.isFeatured,
      termsConditions: offer.termsConditions
    }))

    res.json({
      success: true,
      data: formattedOffers,
      meta: {
        total: formattedOffers.length,
        userType: isNewUser ? 'new' : 'returning'
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
