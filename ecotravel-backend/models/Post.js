const mongoose = require('mongoose')

const postSchema = new mongoose.Schema({
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    text: {
      type: String,
      maxlength: 2000
    },
    media: [{
      type: {
        type: String,
        enum: ['image', 'video', 'gif']
      },
      url: String,
      thumbnail: String,
      alt: String,
      size: Number,
      dimensions: {
        width: Number,
        height: Number
      }
    }],
    location: {
      name: String,
      address: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      placeId: String
    },
    tags: [String],
    mentions: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      username: String,
      startIndex: Number,
      length: Number
    }]
  },
  type: {
    type: String,
    enum: ['text', 'image', 'video', 'ride_share', 'achievement', 'check_in', 'event', 'poll'],
    default: 'text'
  },
  relatedTo: {
    type: {
      type: String,
      enum: ['ride', 'event', 'badge', 'community', 'place']
    },
    id: mongoose.Schema.Types.ObjectId,
    metadata: mongoose.Schema.Types.Mixed
  },
  visibility: {
    type: String,
    enum: ['public', 'friends', 'community', 'private'],
    default: 'public'
  },
  audience: {
    communities: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community'
    }],
    friends: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    excludedUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  engagement: {
    likes: {
      count: {
        type: Number,
        default: 0
      },
      users: [{
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        likedAt: {
          type: Date,
          default: Date.now
        }
      }]
    },
    comments: {
      count: {
        type: Number,
        default: 0
      }
    },
    shares: {
      count: {
        type: Number,
        default: 0
      },
      users: [{
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        sharedAt: {
          type: Date,
          default: Date.now
        },
        platform: String
      }]
    },
    views: {
      count: {
        type: Number,
        default: 0
      },
      uniqueViews: {
        type: Number,
        default: 0
      }
    }
  },
  moderation: {
    isReported: {
      type: Boolean,
      default: false
    },
    reportCount: {
      type: Number,
      default: 0
    },
    isHidden: {
      type: Boolean,
      default: false
    },
    hiddenReason: String,
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    moderatedAt: Date
  },
  scheduling: {
    isScheduled: {
      type: Boolean,
      default: false
    },
    publishAt: Date,
    timezone: String
  },
  analytics: {
    impressions: {
      type: Number,
      default: 0
    },
    engagementRate: {
      type: Number,
      default: 0
    },
    reachCount: {
      type: Number,
      default: 0
    }
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editHistory: [{
    content: mongoose.Schema.Types.Mixed,
    editedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
postSchema.index({ authorId: 1, createdAt: -1 })
postSchema.index({ type: 1 })
postSchema.index({ visibility: 1 })
postSchema.index({ 'engagement.likes.count': -1 })
postSchema.index({ 'engagement.comments.count': -1 })
postSchema.index({ createdAt: -1 })
postSchema.index({ isDeleted: 1 })
postSchema.index({ isActive: 1 })
postSchema.index({ 'scheduling.publishAt': 1 })

// Compound indexes
postSchema.index({ visibility: 1, isActive: 1, createdAt: -1 })
postSchema.index({ authorId: 1, isActive: 1, createdAt: -1 })

// Text search index
postSchema.index({
  'content.text': 'text',
  'content.tags': 'text'
})

// Geospatial index
postSchema.index({ 'content.location.coordinates': '2dsphere' })

module.exports = mongoose.model('Post', postSchema)
