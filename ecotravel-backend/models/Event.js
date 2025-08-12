const mongoose = require('mongoose')

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coOrganizers: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['co_organizer', 'moderator', 'volunteer']
    },
    permissions: [String]
  }],
  category: {
    type: String,
    enum: ['carpool', 'group_ride', 'eco_tour', 'cleanup', 'workshop', 'meetup', 'conference', 'festival', 'challenge'],
    required: true
  },
  type: {
    type: String,
    enum: ['public', 'private', 'invite_only'],
    default: 'public'
  },
  schedule: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    timezone: {
      type: String,
      required: true
    },
    isAllDay: {
      type: Boolean,
      default: false
    },
    recurring: {
      isRecurring: {
        type: Boolean,
        default: false
      },
      pattern: {
        type: String,
        enum: ['daily', 'weekly', 'monthly']
      },
      interval: Number,
      endRecurrence: Date,
      daysOfWeek: [Number]
    }
  },
  location: {
    name: {
      type: String,
      required: true
    },
    address: String,
    city: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    venue: {
      name: String,
      capacity: Number,
      amenities: [String]
    },
    isOnline: {
      type: Boolean,
      default: false
    },
    onlineDetails: {
      platform: String,
      meetingLink: String,
      meetingId: String,
      password: String
    }
  },
  capacity: {
    maxAttendees: Number,
    currentAttendees: {
      type: Number,
      default: 0
    },
    waitlistEnabled: {
      type: Boolean,
      default: false
    },
    waitlistCount: {
      type: Number,
      default: 0
    }
  },
  pricing: {
    isFree: {
      type: Boolean,
      default: true
    },
    ticketPrice: {
      amount: Number,
      currency: {
        type: String,
        default: 'USD'
      }
    },
    earlyBirdPrice: {
      amount: Number,
      validUntil: Date
    },
    groupDiscounts: [{
      minAttendees: Number,
      discountPercent: Number
    }]
  },
  media: {
    coverImage: String,
    gallery: [String],
    videos: [String]
  },
  requirements: {
    ageRestriction: {
      minAge: Number,
      maxAge: Number
    },
    skillLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert']
    },
    equipment: [String],
    prerequisites: [String]
  },
  transportation: {
    meetingPoint: {
      name: String,
      address: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      }
    },
    transportProvided: {
      type: Boolean,
      default: false
    },
    transportDetails: String,
    carpoolAvailable: {
      type: Boolean,
      default: false
    },
    publicTransportInfo: String
  },
  sustainability: {
    carbonNeutral: {
      type: Boolean,
      default: false
    },
    ecoFriendlyPractices: [String],
    carbonOffset: Number,
    sustainabilityScore: Number
  },
  engagement: {
    attendeeCount: {
      type: Number,
      default: 0
    },
    interestedCount: {
      type: Number,
      default: 0
    },
    shareCount: {
      type: Number,
      default: 0
    },
    viewCount: {
      type: Number,
      default: 0
    }
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'postponed', 'completed'],
    default: 'draft'
  },
  visibility: {
    isPublic: {
      type: Boolean,
      default: true
    },
    searchable: {
      type: Boolean,
      default: true
    },
    showAttendeeList: {
      type: Boolean,
      default: true
    }
  },
  tags: [String],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes
eventSchema.index({ organizer: 1, createdAt: -1 })
eventSchema.index({ category: 1 })
eventSchema.index({ 'schedule.startDate': 1 })
eventSchema.index({ 'schedule.endDate': 1 })
eventSchema.index({ status: 1 })
eventSchema.index({ 'location.coordinates': '2dsphere' })
eventSchema.index({ tags: 1 })
eventSchema.index({ isActive: 1 })

// Compound indexes
eventSchema.index({ category: 1, status: 1, 'schedule.startDate': 1 })
eventSchema.index({ 'location.city': 1, 'schedule.startDate': 1 })

// Text search index
eventSchema.index({
  title: 'text',
  description: 'text',
  tags: 'text',
  'location.name': 'text'
})

module.exports = mongoose.model('Event', eventSchema)
