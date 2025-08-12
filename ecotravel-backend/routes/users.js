const express = require('express')
const { auth } = require('../middleware/auth')
const { User, Profile, EcoStats, Friend } = require('../models')

const router = express.Router()

// @route   GET /api/user/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    const profile = await Profile.findOne({ userId: req.user.id })
    const ecoStats = await EcoStats.findOne({ 
      userId: req.user.id, 
      period: 'lifetime' 
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.json({
      success: true,
      data: {
        user,
        profile,
        ecoStats
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   PUT /api/user/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, async (req, res, next) => {
  try {
    const userId = req.user.id
    const {
      // User fields
      name, phone, dateOfBirth, preferences,
      // Profile fields
      bio, avatar, coverImage, location, interests, 
      travelPreferences, socialLinks, privacy
    } = req.body

    // Update User document
    const userUpdateData = {}
    if (name !== undefined) userUpdateData.name = name
    if (phone !== undefined) userUpdateData.phone = phone
    if (dateOfBirth !== undefined) userUpdateData.dateOfBirth = dateOfBirth
    if (preferences !== undefined) userUpdateData.preferences = preferences

    const user = await User.findByIdAndUpdate(
      userId,
      userUpdateData,
      { new: true, runValidators: true }
    ).select('-password')

    // Update or create Profile document
    const profileUpdateData = {}
    if (bio !== undefined) profileUpdateData.bio = bio
    if (avatar !== undefined) profileUpdateData.avatar = avatar
    if (coverImage !== undefined) profileUpdateData.coverImage = coverImage
    if (location !== undefined) profileUpdateData.location = location
    if (interests !== undefined) profileUpdateData.interests = interests
    if (travelPreferences !== undefined) profileUpdateData.travelPreferences = travelPreferences
    if (socialLinks !== undefined) profileUpdateData.socialLinks = socialLinks
    if (privacy !== undefined) profileUpdateData.privacy = privacy

    const profile = await Profile.findOneAndUpdate(
      { userId },
      profileUpdateData,
      { new: true, upsert: true, runValidators: true }
    )

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user,
        profile
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/user/:id
// @desc    View another user's public profile
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const currentUserId = req.user?.id

    const user = await User.findById(id).select('name avatarUrl createdAt isActive')
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    const profile = await Profile.findOne({ userId: id })
    
    // Check privacy settings
    if (profile?.privacy?.showProfile === false && currentUserId !== id) {
      return res.status(403).json({
        success: false,
        message: 'This profile is private'
      })
    }

    // Get public eco stats if allowed
    let ecoStats = null
    if (!profile?.privacy?.showStats === false || currentUserId === id) {
      ecoStats = await EcoStats.findOne({ 
        userId: id, 
        period: 'lifetime' 
      }).select('transportation.totalCarbonSaved transportation.totalRides environmental.carbonOffset')
    }

    // Check if current user is friends with this user
    let friendshipStatus = null
    if (currentUserId && currentUserId !== id) {
      const friendship = await Friend.findOne({
        $or: [
          { requester: currentUserId, recipient: id },
          { requester: id, recipient: currentUserId }
        ]
      })
      friendshipStatus = friendship?.status || null
    }

    // Filter profile data for public view
    const publicProfile = profile ? {
      bio: profile.bio,
      location: profile.privacy?.showLocation !== false ? profile.location : null,
      interests: profile.interests,
      stats: profile.stats,
      verification: profile.verification
    } : null

    res.json({
      success: true,
      data: {
        user,
        profile: publicProfile,
        ecoStats,
        friendshipStatus,
        isOwnProfile: currentUserId === id
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
