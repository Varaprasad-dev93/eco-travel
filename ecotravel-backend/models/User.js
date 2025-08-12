const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 255
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'partner'],
    default: 'user'
  },
  avatarUrl: {
    type: String,
    maxlength: 500
  },
  phone: {
    type: String,
    maxlength: 20
  },
  dateOfBirth: {
    type: Date
  },
  location: {
    type: String,
    maxlength: 100
  },
  bio: {
    type: String,
    maxlength: 1000
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: {
    type: String
  },
  passwordResetToken: {
    type: String
  },
  passwordResetExpires: {
    type: Date
  },
  socialLogins: {
    facebook: {
      id: String,
      accessToken: String,
      profile: mongoose.Schema.Types.Mixed,
      lastLogin: Date
    },
    instagram: {
      id: String,
      accessToken: String,
      profile: mongoose.Schema.Types.Mixed,
      lastLogin: Date
    }
  },
  preferences: {
    notifications: { type: Boolean, default: true },
    newsletter: { type: Boolean, default: true },
    preferredTransport: [{ type: String }],
    language: { type: String, default: 'en' }
  },
  carbonOffsetCredits: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
})

// Indexes
userSchema.index({ role: 1 })
userSchema.index({ isActive: 1 })

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  
  try {
    const salt = await bcrypt.genSalt(12)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error)
  }
})

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// Transform output
userSchema.methods.toJSON = function() {
  const user = this.toObject()
  delete user.password
  delete user.emailVerificationToken
  delete user.passwordResetToken
  delete user.passwordResetExpires
  return user
}

module.exports = mongoose.model('User', userSchema)
