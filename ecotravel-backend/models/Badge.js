const mongoose = require('mongoose')

const badgeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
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
    maxlength: 500
  },
  category: {
    type: String,
    enum: ['environmental', 'social', 'achievement', 'milestone', 'special', 'seasonal'],
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  color: {
    type: String,
    default: '#4CAF50'
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  criteria: {
    type: {
      type: String,
      enum: ['carbon_saved', 'rides_completed', 'distance_traveled', 'friends_added', 'posts_created', 'events_attended', 'days_active', 'streak', 'custom'],
      required: true
    },
    threshold: {
      type: Number,
      required: true
    },
    timeframe: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly', 'lifetime']
    },
    conditions: [{
      field: String,
      operator: {
        type: String,
        enum: ['equals', 'greater_than', 'less_than', 'contains', 'in_range']
      },
      value: mongoose.Schema.Types.Mixed
    }]
  },
  rewards: {
    points: {
      type: Number,
      default: 0
    },
    carbonCredits: {
      type: Number,
      default: 0
    },
    unlocks: [{
      type: {
        type: String,
        enum: ['feature', 'discount', 'priority_support', 'exclusive_content']
      },
      value: String,
      description: String
    }]
  },
  stats: {
    totalEarned: {
      type: Number,
      default: 0
    },
    uniqueEarners: {
      type: Number,
      default: 0
    },
    firstEarnedAt: Date,
    lastEarnedAt: Date
  },
  visibility: {
    isPublic: {
      type: Boolean,
      default: true
    },
    showOnProfile: {
      type: Boolean,
      default: true
    },
    showInLeaderboard: {
      type: Boolean,
      default: true
    }
  },
  availability: {
    startDate: Date,
    endDate: Date,
    isLimited: {
      type: Boolean,
      default: false
    },
    maxEarners: Number,
    regions: [String],
    userSegments: [String]
  },
  metadata: {
    version: {
      type: String,
      default: '1.0'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    tags: [String],
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'expert']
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
badgeSchema.index({ slug: 1 })
badgeSchema.index({ category: 1 })
badgeSchema.index({ rarity: 1 })
badgeSchema.index({ 'criteria.type': 1 })
badgeSchema.index({ isActive: 1 })
badgeSchema.index({ 'availability.startDate': 1, 'availability.endDate': 1 })
badgeSchema.index({ 'stats.totalEarned': -1 })

// Compound indexes
badgeSchema.index({ category: 1, isActive: 1 })
badgeSchema.index({ rarity: 1, isActive: 1 })

// Text search index
badgeSchema.index({
  name: 'text',
  description: 'text'
})

module.exports = mongoose.model('Badge', badgeSchema)
