const mongoose = require('mongoose')

const communityPostSchema = new mongoose.Schema({
  communityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community',
    required: true
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    maxlength: 200
  },
  content: {
    text: {
      type: String,
      maxlength: 5000
    },
    media: [{
      type: {
        type: String,
        enum: ['image', 'video', 'gif', 'document']
      },
      url: String,
      thumbnail: String,
      filename: String,
      size: Number,
      mimeType: String
    }],
    poll: {
      question: String,
      options: [{
        text: String,
        votes: {
          type: Number,
          default: 0
        },
        voters: [{
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        }]
      }],
      allowMultiple: {
        type: Boolean,
        default: false
      },
      expiresAt: Date,
      totalVotes: {
        type: Number,
        default: 0
      }
    },
    event: {
      eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event'
      },
      action: {
        type: String,
        enum: ['created', 'updated', 'cancelled', 'reminder']
      }
    },
    ride: {
      rideId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ride'
      },
      action: {
        type: String,
        enum: ['shared', 'looking_for', 'completed']
      }
    }
  },
  type: {
    type: String,
    enum: ['discussion', 'announcement', 'question', 'ride_share', 'event', 'poll', 'achievement'],
    default: 'discussion'
  },
  category: {
    type: String,
    maxlength: 50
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
  }],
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
      }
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
    isPinned: {
      type: Boolean,
      default: false
    },
    pinnedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    pinnedAt: Date,
    isLocked: {
      type: Boolean,
      default: false
    },
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    lockedAt: Date,
    lockReason: String,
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
    hiddenBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    hiddenAt: Date,
    hiddenReason: String
  },
  scheduling: {
    isScheduled: {
      type: Boolean,
      default: false
    },
    publishAt: Date,
    timezone: String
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
    },
    editReason: String
  }],
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
communityPostSchema.index({ communityId: 1, createdAt: -1 })
communityPostSchema.index({ authorId: 1, createdAt: -1 })
communityPostSchema.index({ type: 1 })
communityPostSchema.index({ category: 1 })
communityPostSchema.index({ tags: 1 })
communityPostSchema.index({ 'engagement.likes.count': -1 })
communityPostSchema.index({ 'engagement.comments.count': -1 })
communityPostSchema.index({ 'moderation.isPinned': 1 })
communityPostSchema.index({ isDeleted: 1 })
communityPostSchema.index({ isActive: 1 })

// Compound indexes
communityPostSchema.index({ communityId: 1, type: 1, createdAt: -1 })
communityPostSchema.index({ communityId: 1, isActive: 1, 'moderation.isPinned': -1, createdAt: -1 })

// Text search index
communityPostSchema.index({
  title: 'text',
  'content.text': 'text',
  tags: 'text'
})

module.exports = mongoose.model('CommunityPost', communityPostSchema)
