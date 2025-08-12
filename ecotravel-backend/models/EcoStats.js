const mongoose = require('mongoose')

const ecoStatsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly', 'lifetime'],
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  transportation: {
    totalRides: {
      type: Number,
      default: 0
    },
    byType: {
      bus: {
        rides: { type: Number, default: 0 },
        distance: { type: Number, default: 0 },
        carbonSaved: { type: Number, default: 0 }
      },
      train: {
        rides: { type: Number, default: 0 },
        distance: { type: Number, default: 0 },
        carbonSaved: { type: Number, default: 0 }
      },
      bike: {
        rides: { type: Number, default: 0 },
        distance: { type: Number, default: 0 },
        carbonSaved: { type: Number, default: 0 }
      },
      walk: {
        rides: { type: Number, default: 0 },
        distance: { type: Number, default: 0 },
        carbonSaved: { type: Number, default: 0 }
      },
      carpool: {
        rides: { type: Number, default: 0 },
        distance: { type: Number, default: 0 },
        carbonSaved: { type: Number, default: 0 }
      },
      electric: {
        rides: { type: Number, default: 0 },
        distance: { type: Number, default: 0 },
        carbonSaved: { type: Number, default: 0 }
      }
    },
    totalDistance: {
      type: Number,
      default: 0
    },
    totalCarbonSaved: {
      type: Number,
      default: 0
    }
  },
  environmental: {
    carbonFootprint: {
      type: Number,
      default: 0
    },
    carbonOffset: {
      type: Number,
      default: 0
    },
    treesEquivalent: {
      type: Number,
      default: 0
    },
    waterSaved: {
      type: Number,
      default: 0
    },
    energySaved: {
      type: Number,
      default: 0
    }
  },
  social: {
    ridesShared: {
      type: Number,
      default: 0
    },
    peopleHelped: {
      type: Number,
      default: 0
    },
    communitiesJoined: {
      type: Number,
      default: 0
    },
    eventsAttended: {
      type: Number,
      default: 0
    },
    postsCreated: {
      type: Number,
      default: 0
    },
    friendsAdded: {
      type: Number,
      default: 0
    }
  },
  achievements: {
    badgesEarned: [{
      badgeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Badge'
      },
      earnedAt: {
        type: Date,
        default: Date.now
      }
    }],
    milestones: [{
      type: {
        type: String,
        enum: ['first_ride', 'carbon_saver', 'social_butterfly', 'eco_warrior', 'distance_master']
      },
      value: Number,
      achievedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  rankings: {
    carbonSaving: {
      rank: Number,
      percentile: Number
    },
    socialImpact: {
      rank: Number,
      percentile: Number
    },
    overall: {
      rank: Number,
      percentile: Number,
      score: Number
    }
  },
  goals: {
    carbonSavingTarget: Number,
    ridesTarget: Number,
    distanceTarget: Number,
    progress: {
      carbon: Number,
      rides: Number,
      distance: Number
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
ecoStatsSchema.index({ userId: 1, period: 1, date: 1 }, { unique: true })
ecoStatsSchema.index({ period: 1, date: -1 })
ecoStatsSchema.index({ 'transportation.totalCarbonSaved': -1 })
ecoStatsSchema.index({ 'rankings.overall.rank': 1 })
ecoStatsSchema.index({ isActive: 1 })

// Compound indexes
ecoStatsSchema.index({ userId: 1, period: 1, isActive: 1 })

module.exports = mongoose.model('EcoStats', ecoStatsSchema)
