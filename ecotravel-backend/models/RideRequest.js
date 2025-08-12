const mongoose = require('mongoose')

const rideRequestSchema = new mongoose.Schema({
  requesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  from: {
    address: {
      type: String,
      required: true,
      maxlength: 255
    },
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
    landmark: String
  },
  to: {
    address: {
      type: String,
      required: true,
      maxlength: 255
    },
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
    landmark: String
  },
  departureTime: {
    type: Date,
    required: true
  },
  returnTime: Date,
  passengers: {
    type: Number,
    required: true,
    min: 1,
    max: 8
  },
  transportType: {
    type: String,
    required: true,
    enum: ['carpool', 'bus', 'train', 'bike_share', 'walk_group', 'any']
  },
  budget: {
    min: {
      type: Number,
      min: 0
    },
    max: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  description: {
    type: String,
    maxlength: 500
  },
  preferences: {
    genderPreference: {
      type: String,
      enum: ['any', 'male', 'female', 'non_binary']
    },
    smokingAllowed: {
      type: Boolean,
      default: false
    },
    petsAllowed: {
      type: Boolean,
      default: false
    },
    musicPreference: {
      type: String,
      enum: ['any', 'quiet', 'music_ok', 'no_music']
    }
  },
  status: {
    type: String,
    enum: ['active', 'matched', 'completed', 'cancelled', 'expired'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringPattern: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly']
    },
    daysOfWeek: [{
      type: Number,
      min: 0,
      max: 6
    }],
    endDate: Date
  },
  matchedRides: [{
    rideId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ride'
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected']
    }
  }],
  expiresAt: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
rideRequestSchema.index({ requesterId: 1 })
rideRequestSchema.index({ status: 1 })
rideRequestSchema.index({ transportType: 1 })
rideRequestSchema.index({ departureTime: 1 })
rideRequestSchema.index({ expiresAt: 1 })
rideRequestSchema.index({ 'from.coordinates': '2dsphere' })
rideRequestSchema.index({ 'to.coordinates': '2dsphere' })
rideRequestSchema.index({ isActive: 1 })

// Compound indexes
rideRequestSchema.index({ status: 1, departureTime: 1 })
rideRequestSchema.index({ transportType: 1, status: 1 })

module.exports = mongoose.model('RideRequest', rideRequestSchema)
