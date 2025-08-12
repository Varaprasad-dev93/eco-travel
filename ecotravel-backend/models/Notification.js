const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'friend_request', 'friend_accepted', 'message', 'ride_request', 'ride_matched', 
      'ride_confirmed', 'ride_cancelled', 'ride_reminder', 'payment_success', 
      'payment_failed', 'review_request', 'badge_earned', 'goal_achieved', 
      'community_invite', 'event_invite', 'event_reminder', 'post_like', 
      'post_comment', 'system_update', 'promotion', 'safety_alert'
    ],
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  message: {
    type: String,
    required: true,
    maxlength: 500
  },
  data: {
    relatedId: mongoose.Schema.Types.ObjectId,
    relatedType: {
      type: String,
      enum: ['user', 'ride', 'booking', 'payment', 'chat', 'post', 'event', 'community', 'badge']
    },
    actionUrl: String,
    imageUrl: String,
    metadata: mongoose.Schema.Types.Mixed
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  channels: {
    push: {
      sent: {
        type: Boolean,
        default: false
      },
      sentAt: Date,
      deviceTokens: [String],
      response: mongoose.Schema.Types.Mixed
    },
    email: {
      sent: {
        type: Boolean,
        default: false
      },
      sentAt: Date,
      emailAddress: String,
      response: mongoose.Schema.Types.Mixed
    },
    sms: {
      sent: {
        type: Boolean,
        default: false
      },
      sentAt: Date,
      phoneNumber: String,
      response: mongoose.Schema.Types.Mixed
    },
    inApp: {
      delivered: {
        type: Boolean,
        default: true
      },
      deliveredAt: {
        type: Date,
        default: Date.now
      }
    }
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'delivered', 'read', 'failed'],
    default: 'pending'
  },
  readAt: Date,
  clickedAt: Date,
  dismissedAt: Date,
  scheduling: {
    sendAt: Date,
    timezone: String,
    recurring: {
      enabled: {
        type: Boolean,
        default: false
      },
      pattern: {
        type: String,
        enum: ['daily', 'weekly', 'monthly']
      },
      endDate: Date
    }
  },
  targeting: {
    userSegment: String,
    location: {
      city: String,
      country: String,
      radius: Number
    },
    interests: [String],
    deviceType: {
      type: String,
      enum: ['ios', 'android', 'web']
    }
  },
  analytics: {
    impressions: {
      type: Number,
      default: 0
    },
    clicks: {
      type: Number,
      default: 0
    },
    conversions: {
      type: Number,
      default: 0
    }
  },
  expiresAt: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
notificationSchema.index({ userId: 1, createdAt: -1 })
notificationSchema.index({ type: 1 })
notificationSchema.index({ status: 1 })
notificationSchema.index({ priority: 1 })
notificationSchema.index({ readAt: 1 })
notificationSchema.index({ 'scheduling.sendAt': 1 })
notificationSchema.index({ expiresAt: 1 })
notificationSchema.index({ isActive: 1 })

// Compound indexes
notificationSchema.index({ userId: 1, status: 1, createdAt: -1 })
notificationSchema.index({ userId: 1, type: 1, createdAt: -1 })

module.exports = mongoose.model('Notification', notificationSchema)
