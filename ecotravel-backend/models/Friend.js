const mongoose = require('mongoose')

const friendSchema = new mongoose.Schema({
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'blocked', 'declined'],
    default: 'pending'
  },
  requestMessage: {
    type: String,
    maxlength: 200
  },
  connectionType: {
    type: String,
    enum: ['friend', 'travel_buddy', 'carpool_partner', 'community_member'],
    default: 'friend'
  },
  mutualFriends: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  sharedInterests: [{
    type: String
  }],
  interaction: {
    lastInteraction: Date,
    totalMessages: {
      type: Number,
      default: 0
    },
    sharedRides: {
      type: Number,
      default: 0
    },
    sharedEvents: {
      type: Number,
      default: 0
    }
  },
  privacy: {
    showOnProfile: {
      type: Boolean,
      default: true
    },
    allowMessages: {
      type: Boolean,
      default: true
    },
    shareLocation: {
      type: Boolean,
      default: false
    },
    shareStats: {
      type: Boolean,
      default: true
    }
  },
  notifications: {
    onRideRequest: {
      type: Boolean,
      default: true
    },
    onEventInvite: {
      type: Boolean,
      default: true
    },
    onStatusUpdate: {
      type: Boolean,
      default: true
    }
  },
  blockedAt: Date,
  blockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  blockReason: {
    type: String,
    enum: ['spam', 'harassment', 'inappropriate_content', 'fake_profile', 'other']
  },
  acceptedAt: Date,
  declinedAt: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
friendSchema.index({ requester: 1, recipient: 1 }, { unique: true })
friendSchema.index({ requester: 1, status: 1 })
friendSchema.index({ recipient: 1, status: 1 })
friendSchema.index({ status: 1 })
friendSchema.index({ connectionType: 1 })
friendSchema.index({ acceptedAt: -1 })
friendSchema.index({ isActive: 1 })

// Compound indexes
friendSchema.index({ requester: 1, status: 1, isActive: 1 })
friendSchema.index({ recipient: 1, status: 1, isActive: 1 })

// Ensure no self-friendship
friendSchema.pre('save', function(next) {
  if (this.requester.equals(this.recipient)) {
    const error = new Error('Users cannot be friends with themselves')
    return next(error)
  }
  next()
})

module.exports = mongoose.model('Friend', friendSchema)
