const mongoose = require('mongoose')

const placeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    maxlength: 200
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    maxlength: 200
  },
  description: {
    type: String,
    maxlength: 2000
  },
  category: {
    type: String,
    enum: [
      'park', 'beach', 'mountain', 'forest', 'lake', 'river', 'trail', 
      'museum', 'landmark', 'restaurant', 'cafe', 'hotel', 'hostel',
      'transport_hub', 'charging_station', 'bike_station', 'viewpoint',
      'eco_center', 'wildlife_sanctuary', 'botanical_garden', 'other'
    ],
    required: true
  },
  location: {
    address: String,
    city: {
      type: String,
      required: true
    },
    state: String,
    country: {
      type: String,
      required: true
    },
    postalCode: String,
    coordinates: {
      latitude: {
        type: Number,
        required: true
      },
      longitude: {
        type: Number,
        required: true
      }
    },
    timezone: String
  },
  contact: {
    phone: String,
    email: String,
    website: String,
    socialMedia: {
      facebook: String,
      instagram: String,
      twitter: String
    }
  },
  details: {
    openingHours: [{
      day: {
        type: String,
        enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
      },
      open: String,
      close: String,
      isClosed: {
        type: Boolean,
        default: false
      }
    }],
    priceRange: {
      type: String,
      enum: ['free', '$', '$$', '$$$', '$$$$']
    },
    averageVisitDuration: Number, // in minutes
    bestTimeToVisit: [String],
    seasonality: [String]
  },
  features: {
    amenities: [String],
    accessibility: {
      wheelchairAccessible: {
        type: Boolean,
        default: false
      },
      hasParking: {
        type: Boolean,
        default: false
      },
      publicTransportAccess: {
        type: Boolean,
        default: false
      },
      bikeRacks: {
        type: Boolean,
        default: false
      },
      evCharging: {
        type: Boolean,
        default: false
      }
    },
    sustainability: {
      ecoFriendly: {
        type: Boolean,
        default: false
      },
      sustainabilityScore: Number,
      certifications: [String],
      greenPractices: [String]
    }
  },
  media: {
    coverImage: String,
    gallery: [String],
    videos: [String],
    virtualTour: String
  },
  ratings: {
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    ratingBreakdown: {
      five: { type: Number, default: 0 },
      four: { type: Number, default: 0 },
      three: { type: Number, default: 0 },
      two: { type: Number, default: 0 },
      one: { type: Number, default: 0 }
    }
  },
  stats: {
    totalVisits: {
      type: Number,
      default: 0
    },
    totalSaves: {
      type: Number,
      default: 0
    },
    totalShares: {
      type: Number,
      default: 0
    },
    popularityScore: {
      type: Number,
      default: 0
    }
  },
  verification: {
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: Date,
    verificationSource: {
      type: String,
      enum: ['admin', 'partner', 'community', 'api']
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  tags: [String],
  nearbyPlaces: [{
    placeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place'
    },
    distance: Number, // in meters
    relationship: {
      type: String,
      enum: ['nearby', 'related', 'alternative']
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
placeSchema.index({ 'location.coordinates': '2dsphere' })
placeSchema.index({ category: 1 })
placeSchema.index({ 'location.city': 1 })
placeSchema.index({ 'location.country': 1 })
placeSchema.index({ 'ratings.averageRating': -1 })
placeSchema.index({ 'stats.popularityScore': -1 })
placeSchema.index({ tags: 1 })
placeSchema.index({ isActive: 1 })
placeSchema.index({ isPublic: 1 })

// Compound indexes
placeSchema.index({ category: 1, 'location.city': 1 })
placeSchema.index({ isActive: 1, isPublic: 1, 'ratings.averageRating': -1 })

// Text search index
placeSchema.index({
  name: 'text',
  description: 'text',
  tags: 'text',
  'location.city': 'text',
  'location.address': 'text'
})

module.exports = mongoose.model('Place', placeSchema)
