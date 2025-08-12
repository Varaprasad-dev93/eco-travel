const mongoose = require('mongoose')

const profileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: {
    type: String,
    maxlength: 500,
    trim: true
  },
  avatar: {
    type: String,
    maxlength: 255
  },
  coverImage: {
    type: String,
    maxlength: 255
  },
  location: {
    city: {
      type: String,
      maxlength: 100
    },
    country: {
      type: String,
      maxlength: 100
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  interests: [{
    type: String,
    enum: ['hiking', 'cycling', 'public_transport', 'carpooling', 'walking', 'electric_vehicles', 'sustainability', 'adventure', 'photography', 'nature']
  }],
  travelPreferences: {
    preferredTransport: [{
      type: String,
      enum: ['bus', 'train', 'bike', 'walk', 'carpool', 'electric_car', 'metro']
    }],
    maxDistance: {
      type: Number,
      min: 1,
      max: 1000
    },
    budgetRange: {
      min: Number,
      max: Number
    }
  },
  socialLinks: {
    instagram: String,
    twitter: String,
    linkedin: String,
    website: String
  },
  privacy: {
    showLocation: {
      type: Boolean,
      default: true
    },
    showStats: {
      type: Boolean,
      default: true
    },
    allowMessages: {
      type: Boolean,
      default: true
    }
  },
  verification: {
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedAt: Date,
    verificationMethod: {
      type: String,
      enum: ['email', 'phone', 'id_document', 'social_media']
    }
  },
  stats: {
    totalRides: {
      type: Number,
      default: 0
    },
    carbonSaved: {
      type: Number,
      default: 0
    },
    friendsCount: {
      type: Number,
      default: 0
    },
    postsCount: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
profileSchema.index({ userId: 1 })
profileSchema.index({ 'location.city': 1 })
profileSchema.index({ interests: 1 })
profileSchema.index({ isActive: 1 })

// Text search index
profileSchema.index({
  bio: 'text',
  'location.city': 'text',
  'location.country': 'text'
})

module.exports = mongoose.model('Profile', profileSchema)
