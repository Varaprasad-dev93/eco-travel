const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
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
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    maxlength: 200
  },
  comment: {
    type: String,
    maxlength: 2000
  },
  photos: [{
    type: String,
    maxlength: 500
  }],
  verifiedBooking: {
    type: Boolean,
    default: false
  },
  votes: {
    helpful: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      default: 0
    }
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isApproved: {
    type: Boolean,
    default: true
  },
  rideDate: {
    type: Date
  }
}, {
  timestamps: true
})

// Compound index to ensure one review per user per ride
reviewSchema.index({ userId: 1, rideId: 1 }, { unique: true })

// Other indexes
reviewSchema.index({ userId: 1 })
reviewSchema.index({ rideId: 1 })
reviewSchema.index({ partnerId: 1 })
reviewSchema.index({ rating: 1 })
reviewSchema.index({ isFeatured: 1 })
reviewSchema.index({ isApproved: 1 })
reviewSchema.index({ verifiedBooking: 1 })
reviewSchema.index({ createdAt: -1 })

module.exports = mongoose.model('Review', reviewSchema)
