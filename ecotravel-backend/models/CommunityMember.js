const mongoose = require('mongoose')

const communityMemberSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  communityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community',
    required: true
  },
  role: {
    type: String,
    enum: ['member', 'moderator', 'admin', 'owner'],
    default: 'member'
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'banned', 'left', 'removed'],
    default: 'pending'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  invitedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  inviteMessage: String,
  permissions: [{
    type: String,
    enum: [
      'post', 'comment', 'create_events', 'invite_members', 
      'moderate_posts', 'moderate_members', 'manage_events',
      'view_analytics', 'manage_settings'
    ]
  }],
  preferences: {
    notifications: {
      newPosts: {
        type: Boolean,
        default: true
      },
      newEvents: {
        type: Boolean,
        default: true
      },
      newMembers: {
        type: Boolean,
        default: false
      },
      mentions: {
        type: Boolean,
        default: true
      },
      directMessages: {
        type: Boolean,
        default: true
      }
    },
    privacy: {
      showProfile: {
        type: Boolean,
        default: true
      },
      showActivity: {
        type: Boolean,
        default: true
      },
      allowDirectMessages: {
        type: Boolean,
        default: true
      }
    }
  },
  activity: {
    lastActive: Date,
    postsCount: {
      type: Number,
      default: 0
    },
    commentsCount: {
      type: Number,
      default: 0
    },
    eventsCreated: {
      type: Number,
      default: 0
    },
    eventsAttended: {
      type: Number,
      default: 0
    },
    ridesShared: {
      type: Number,
      default: 0
    },
    helpfulVotes: {
      type: Number,
      default: 0
    }
  },
  reputation: {
    score: {
      type: Number,
      default: 0
    },
    level: {
      type: String,
      enum: ['newcomer', 'regular', 'contributor', 'expert', 'legend'],
      default: 'newcomer'
    },
    badges: [{
      badgeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Badge'
      },
      earnedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  moderation: {
    warnings: [{
      reason: String,
      issuedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      issuedAt: {
        type: Date,
        default: Date.now
      },
      severity: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    }],
    strikes: {
      type: Number,
      default: 0
    },
    isMuted: {
      type: Boolean,
      default: false
    },
    mutedUntil: Date,
    mutedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    banReason: String,
    bannedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    bannedAt: Date
  },
  contributions: {
    totalCarbonSaved: {
      type: Number,
      default: 0
    },
    totalDistanceShared: {
      type: Number,
      default: 0
    },
    membersReferred: {
      type: Number,
      default: 0
    },
    eventsOrganized: {
      type: Number,
      default: 0
    }
  },
  leftAt: Date,
  leftReason: String,
  removedAt: Date,
  removedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  removeReason: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Ensure unique membership per user per community
communityMemberSchema.index({ userId: 1, communityId: 1 }, { unique: true })

// Other indexes
communityMemberSchema.index({ communityId: 1, status: 1 })
communityMemberSchema.index({ userId: 1, status: 1 })
communityMemberSchema.index({ role: 1 })
communityMemberSchema.index({ joinedAt: -1 })
communityMemberSchema.index({ 'activity.lastActive': -1 })
communityMemberSchema.index({ 'reputation.score': -1 })
communityMemberSchema.index({ isActive: 1 })

// Compound indexes
communityMemberSchema.index({ communityId: 1, status: 1, joinedAt: -1 })
communityMemberSchema.index({ communityId: 1, role: 1, status: 1 })

module.exports = mongoose.model('CommunityMember', communityMemberSchema)
