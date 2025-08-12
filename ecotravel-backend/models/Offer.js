const mongoose = require('mongoose')

const offerSchema = new mongoose.Schema({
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
    maxlength: 1000
  },
  discount: {
    type: {
      type: String,
      required: true,
      enum: ['percentage', 'fixed_amount', 'free_ride', 'credits'],
      maxlength: 20
    },
    value: {
      type: Number,
      required: true,
      min: 0
    },
    unit: {
      type: String,
      enum: ['percent', 'usd', 'credits', 'multiplier'],
      maxlength: 20
    }
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: 50
  },
  usage: {
    limit: {
      type: Number,
      min: 1
    },
    count: {
      type: Number,
      default: 0
    },
    userLimit: {
      type: Number,
      default: 1
    }
  },
  restrictions: {
    minimumAmount: {
      type: Number,
      min: 0
    },
    maximumDiscount: {
      type: Number,
      min: 0
    },
    applicableRides: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ride'
    }],
    applicablePartners: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner'
    }],
    applicableUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  validity: {
    from: {
      type: Date,
      required: true
    },
    until: {
      type: Date,
      required: true
    }
  },
  targetAudience: {
    type: String,
    enum: ['all', 'new_users', 'returning_users', 'students'],
    default: 'all'
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  termsConditions: {
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: true
})

// Indexes
offerSchema.index({ 'discount.type': 1 })
offerSchema.index({ 'validity.from': 1 })
offerSchema.index({ 'validity.until': 1 })
offerSchema.index({ isActive: 1 })
offerSchema.index({ isFeatured: 1 })
offerSchema.index({ targetAudience: 1 })

// Compound index for active offers within validity period
offerSchema.index({ 
  isActive: 1, 
  'validity.from': 1, 
  'validity.until': 1 
})

module.exports = mongoose.model('Offer', offerSchema)
