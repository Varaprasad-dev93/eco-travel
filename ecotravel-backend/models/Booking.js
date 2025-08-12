const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({
  bookingReference: {
    type: String,
    required: true,
    unique: true,
    maxlength: 50
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rideId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ride',
    required: true
  },
  partnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Partner',
    required: true
  },
  offerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  passengers: {
    type: Number,
    required: true,
    min: 1
  },
  rideDate: {
    type: Date,
    required: true
  },
  locations: {
    pickup: {
      type: String,
      maxlength: 200
    },
    dropoff: {
      type: String,
      maxlength: 200
    }
  },
  specialRequests: {
    type: String,
    maxlength: 500
  },
  pricing: {
    originalPrice: {
      type: Number,
      required: true,
      min: 0
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    finalPrice: {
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
  payment: {
    status: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'failed'],
      default: 'pending'
    },
    method: {
      type: String,
      maxlength: 50
    },
    reference: {
      type: String,
      maxlength: 100
    },
    date: {
      type: Date
    }
  },
  environmental: {
    carbonOffset: {
      type: Number,
      default: 0,
      min: 0
    },
    creditsEarned: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  passengerDetails: [{
    name: { type: String, maxlength: 100 },
    age: { type: Number, min: 0, max: 120 },
    specialNeeds: { type: String, maxlength: 200 }
  }],
  cancellation: {
    reason: {
      type: String,
      maxlength: 500
    },
    date: {
      type: Date
    }
  }
}, {
  timestamps: true
})

bookingSchema.index({ userId: 1 })
bookingSchema.index({ rideId: 1 })
bookingSchema.index({ partnerId: 1 })
bookingSchema.index({ status: 1 })
bookingSchema.index({ 'payment.status': 1 })
bookingSchema.index({ rideDate: 1 })
bookingSchema.index({ createdAt: -1 })

module.exports = mongoose.model('Booking', bookingSchema)
