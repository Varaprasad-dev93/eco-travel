const express = require('express')
const jwt = require('jsonwebtoken')
const { validate, schemas } = require('../middleware/validation')
const { auth } = require('../middleware/auth')
const { User } = require('../models')

const router = express.Router()

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  })
}

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', validate(schemas.register), async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      })
    }

    // Create user (password will be hashed by the pre-save middleware)
    const user = new User({
      name,
      email,
      password,
      role: 'user',
      isActive: true,
      emailVerified: false
    })

    await user.save()

    // Generate token
    const token = generateToken(user._id)

    // Return user data (password is excluded by toJSON method)
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user,
        token
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', validate(schemas.login), async (req, res, next) => {
  try {
    const { email, password } = req.body

    // Check if user exists
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated. Please contact support.'
      })
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    // Update last login
    user.lastLogin = new Date()
    await user.save()

    // Generate token
    const token = generateToken(user._id)

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        token
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/auth/social-login
// @desc    Facebook/Instagram login
// @access  Public
router.post('/social-login', async (req, res, next) => {
  try {
    const { provider, accessToken, profile } = req.body

    if (!provider || !accessToken || !profile) {
      return res.status(400).json({
        success: false,
        message: 'Provider, access token, and profile are required'
      })
    }

    // Validate provider
    if (!['facebook', 'instagram'].includes(provider)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported social provider'
      })
    }

    // Check if user exists with this social ID
    let user = await User.findOne({
      $or: [
        { [`socialLogins.${provider}.id`]: profile.id },
        { email: profile.email }
      ]
    })

    if (user) {
      // Update social login info if user exists
      if (!user.socialLogins) user.socialLogins = {}
      user.socialLogins[provider] = {
        id: profile.id,
        accessToken,
        profile: {
          name: profile.name,
          email: profile.email,
          picture: profile.picture
        },
        lastLogin: new Date()
      }
      await user.save()
    } else {
      // Create new user
      user = new User({
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.picture,
        role: 'user',
        isActive: true,
        emailVerified: true, // Social logins are considered verified
        socialLogins: {
          [provider]: {
            id: profile.id,
            accessToken,
            profile: {
              name: profile.name,
              email: profile.email,
              picture: profile.picture
            },
            lastLogin: new Date()
          }
        }
      })
      await user.save()
    }

    // Generate token
    const token = generateToken(user._id)

    res.json({
      success: true,
      message: 'Social login successful',
      data: {
        user,
        token,
        isNewUser: !user.socialLogins[provider].lastLogin
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.json({
      success: true,
      data: { user }
    })
  } catch (error) {
    next(error)
  }
})

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'dateOfBirth', 'location', 'bio', 'preferences']
    const updateData = {}

    // Only include allowed fields
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field]
      }
    })

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update'
      })
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password')

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/auth/change-password
// @desc    Change user password
// @access  Private
router.post('/change-password', auth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      })
    }

    // Get user with password
    const user = await User.findById(req.user.id)

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword)
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      })
    }

    // Validate new password
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long'
      })
    }

    // Update password (will be hashed by pre-save middleware)
    user.password = newPassword
    await user.save()

    res.json({
      success: true,
      message: 'Password changed successfully'
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/auth/social/facebook
// @desc    Facebook social login (stub)
// @access  Public
router.post('/social/facebook', async (req, res, next) => {
  try {
    // This is a stub implementation
    // In a real application, you would:
    // 1. Verify the Facebook access token
    // 2. Get user info from Facebook API
    // 3. Create or find user in database
    // 4. Generate JWT token

    res.status(501).json({
      success: false,
      message: 'Facebook login not yet implemented. Please use email/password registration.'
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/auth/social/instagram
// @desc    Instagram social login (stub)
// @access  Public
router.post('/social/instagram', async (req, res, next) => {
  try {
    // This is a stub implementation
    // In a real application, you would:
    // 1. Verify the Instagram access token
    // 2. Get user info from Instagram API
    // 3. Create or find user in database
    // 4. Generate JWT token

    res.status(501).json({
      success: false,
      message: 'Instagram login not yet implemented. Please use email/password registration.'
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
