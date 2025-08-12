const mongoose = require('mongoose')

const rideSchema = new mongoose.Schema({
  partnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Partner',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    maxlength: 2000
  },
  type: {
    type: String,
    required: true,
    enum: ['electric', 'bike', 'solar', 'hybrid', 'biodiesel'],
    maxlength: 50
  },
  category: {
    type: String,
    required: true,
    enum: ['tour', 'transport', 'sharing'],
    maxlength: 50
  },
  price: {
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD',
      maxlength: 3
    }
  },
  duration: {
    type: String,
    maxlength: 50
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  location: {
    name: {
      type: String,
      required: true,
      maxlength: 100
    },
    pickup: {
      address: { type: String, maxlength: 200 },
      coordinates: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 }
      }
    },
    dropoff: {
      address: { type: String, maxlength: 200 },
      coordinates: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 }
      }
    }
  },
  ecoScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  carbonOffset: {
    type: Number,
    default: 0,
    min: 0
  },
  features: [{
    type: String,
    maxlength: 50
  }],
  images: [{
    type: String,
    maxlength: 500
  }],
  vehicle: {
    type: {
      type: String,
      maxlength: 50
    },
    fuelType: {
      type: String,
      maxlength: 50
    }
  },
  accessibility: {
    wheelchairAccessible: {
      type: Boolean,
      default: false
    },
    petFriendly: {
      type: Boolean,
      default: false
    }
  },
  availability: {
    days: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    times: [{
      type: String
    }]
  },
  stats: {
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    totalBookings: {
      type: Number,
      default: 0
    }
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
rideSchema.index({ partnerId: 1 })
rideSchema.index({ type: 1 })
rideSchema.index({ category: 1 })
rideSchema.index({ 'location.name': 1 })
rideSchema.index({ ecoScore: 1 })
rideSchema.index({ isFeatured: 1 })
rideSchema.index({ isActive: 1 })
rideSchema.index({ 'stats.averageRating': 1 })
rideSchema.index({ 'price.amount': 1 })

// Text search index
rideSchema.index({
  title: 'text',
  description: 'text',
  'location.name': 'text'
})

module.exports = mongoose.model('Ride', rideSchema)
