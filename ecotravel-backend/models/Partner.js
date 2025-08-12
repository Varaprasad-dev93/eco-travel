const mongoose = require('mongoose')

const partnerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 2000
  },
  logoUrl: {
    type: String,
    maxlength: 500
  },
  website: {
    type: String,
    maxlength: 255
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    maxlength: 255
  },
  phone: {
    type: String,
    maxlength: 20
  },
  address: {
    type: String,
    maxlength: 500
  },
  city: {
    type: String,
    maxlength: 100
  },
  country: {
    type: String,
    maxlength: 100
  },
  coordinates: {
    latitude: {
      type: Number,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180
    }
  },
  certification: {
    type: {
      type: String,
      maxlength: 50
    },
    body: {
      type: String,
      maxlength: 100
    },
    date: {
      type: Date
    },
    expires: {
      type: Date
    }
  },
  ecoScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  services: [{
    type: String,
    maxlength: 50
  }],
  vehicleTypes: [{
    type: String,
    maxlength: 50
  }],
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  stats: {
    totalRides: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalReviews: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
})

// Indexes
partnerSchema.index({ isVerified: 1 })
partnerSchema.index({ isActive: 1 })
partnerSchema.index({ city: 1 })
partnerSchema.index({ ecoScore: 1 })
partnerSchema.index({ 'stats.averageRating': 1 })

// Text search index
partnerSchema.index({
  name: 'text',
  description: 'text',
  city: 'text',
  country: 'text'
})

module.exports = mongoose.model('Partner', partnerSchema)
