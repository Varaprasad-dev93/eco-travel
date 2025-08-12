const mongoose = require('mongoose')

const communitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    maxlength: 100
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  travelType: {
    type: String,
    enum: ['solo', 'group', 'office', 'event', 'family', 'adventure', 'eco_tourism'],
    required: true
  },
  region: {
    type: String,
    required: true,
    maxlength: 100
  },
  location: {
    city: String,
    state: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  settings: {
    type: {
      type: String,
      enum: ['public', 'private', 'invite_only'],
      default: 'public'
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    allowMemberInvites: {
      type: Boolean,
      default: true
    },
    allowMemberPosts: {
      type: Boolean,
      default: true
    },
    moderationLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    }
  },
  media: {
    coverImage: String,
    logo: String,
    gallery: [String]
  },
  stats: {
    memberCount: {
      type: Number,
      default: 0
    },
    postCount: {
      type: Number,
      default: 0
    },
    eventCount: {
      type: Number,
      default: 0
    },
    totalRides: {
      type: Number,
      default: 0
    },
    carbonSaved: {
      type: Number,
      default: 0
    }
  },
  rules: [{
    title: String,
    description: String,
    order: Number
  }],
  categories: [{
    name: String,
    description: String,
    color: String,
    icon: String
  }],
  moderators: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'helper'],
      default: 'moderator'
    },
    permissions: [String],
    appointedAt: {
      type: Date,
      default: Date.now
    },
    appointedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  features: {
    allowEvents: {
      type: Boolean,
      default: true
    },
    allowRideSharing: {
      type: Boolean,
      default: true
    },
    allowMarketplace: {
      type: Boolean,
      default: false
    },
    allowPolls: {
      type: Boolean,
      default: true
    },
    allowFileSharing: {
      type: Boolean,
      default: true
    }
  },
  verification: {
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedAt: Date,
    verificationBadge: String
  },
  tags: [String],
  relatedCommunities: [{
    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community'
    },
    relationship: {
      type: String,
      enum: ['partner', 'sister', 'affiliated']
    }
  }],
  analytics: {
    weeklyActiveMembers: {
      type: Number,
      default: 0
    },
    monthlyActiveMembers: {
      type: Number,
      default: 0
    },
    engagementRate: {
      type: Number,
      default: 0
    },
    growthRate: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
})

// Indexes
communitySchema.index({ createdBy: 1 })
communitySchema.index({ travelType: 1 })
communitySchema.index({ region: 1 })
communitySchema.index({ 'settings.type': 1 })
communitySchema.index({ 'stats.memberCount': -1 })
communitySchema.index({ tags: 1 })
communitySchema.index({ isActive: 1 })
communitySchema.index({ 'location.coordinates': '2dsphere' })

// Compound indexes
communitySchema.index({ travelType: 1, region: 1 })
communitySchema.index({ isActive: 1, 'settings.type': 1, 'stats.memberCount': -1 })

// Text search index
communitySchema.index({
  name: 'text',
  description: 'text',
  tags: 'text',
  region: 'text'
})

module.exports = mongoose.model('Community', communitySchema)
