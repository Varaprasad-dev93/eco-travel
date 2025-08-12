const mongoose = require('mongoose')

const paymentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  rideId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ride'
  },
  partnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Partner'
  },
  paymentReference: {
    type: String,
    required: true,
    unique: true,
    maxlength: 100
  },
  amount: {
    value: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      default: 'USD',
      maxlength: 3
    }
  },
  breakdown: {
    baseAmount: Number,
    taxes: Number,
    fees: Number,
    discount: Number,
    tip: Number,
    carbonOffset: Number
  },
  paymentMethod: {
    type: {
      type: String,
      enum: ['credit_card', 'debit_card', 'paypal', 'apple_pay', 'google_pay', 'bank_transfer', 'wallet', 'cash'],
      required: true
    },
    provider: {
      type: String,
      enum: ['stripe', 'paypal', 'square', 'razorpay', 'braintree']
    },
    last4: String,
    brand: String,
    expiryMonth: Number,
    expiryYear: Number
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  gateway: {
    provider: String,
    transactionId: String,
    gatewayResponse: mongoose.Schema.Types.Mixed,
    processingFee: Number
  },
  refund: {
    amount: Number,
    reason: String,
    refundedAt: Date,
    refundReference: String,
    refundedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  dispute: {
    isDisputed: {
      type: Boolean,
      default: false
    },
    disputeReason: String,
    disputedAt: Date,
    disputeStatus: {
      type: String,
      enum: ['open', 'under_review', 'resolved', 'lost']
    },
    resolution: String
  },
  metadata: {
    ipAddress: String,
    userAgent: String,
    deviceFingerprint: String,
    riskScore: Number,
    fraudCheck: {
      passed: Boolean,
      flags: [String]
    }
  },
  notifications: {
    emailSent: {
      type: Boolean,
      default: false
    },
    smsSent: {
      type: Boolean,
      default: false
    },
    pushSent: {
      type: Boolean,
      default: false
    }
  },
  timeline: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  expiresAt: Date,
  completedAt: Date,
  failedAt: Date,
  failureReason: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
paymentSchema.index({ userId: 1, createdAt: -1 })
paymentSchema.index({ bookingId: 1 })
paymentSchema.index({ paymentReference: 1 })
paymentSchema.index({ status: 1 })
paymentSchema.index({ 'gateway.transactionId': 1 })
paymentSchema.index({ expiresAt: 1 })
paymentSchema.index({ completedAt: -1 })
paymentSchema.index({ isActive: 1 })

// Compound indexes
paymentSchema.index({ userId: 1, status: 1, createdAt: -1 })
paymentSchema.index({ partnerId: 1, status: 1, completedAt: -1 })

module.exports = mongoose.model('Payment', paymentSchema)
