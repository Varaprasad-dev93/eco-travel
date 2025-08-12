const mongoose = require('mongoose')

const savedPlaceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  placeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Place',
    required: true
  },
  collection: {
    name: {
      type: String,
      default: 'My Saved Places',
      maxlength: 100
    },
    description: String,
    isPublic: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: '#4CAF50'
    },
    icon: {
      type: String,
      default: 'bookmark'
    }
  },
  personalNotes: {
    type: String,
    maxlength: 1000
  },
  tags: [String],
  visitStatus: {
    type: String,
    enum: ['want_to_visit', 'visited', 'favorite', 'not_interested'],
    default: 'want_to_visit'
  },
  visitHistory: [{
    visitDate: Date,
    duration: Number, // in minutes
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    notes: String,
    photos: [String],
    companions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  }],
  reminders: [{
    type: {
      type: String,
      enum: ['visit_reminder', 'seasonal_reminder', 'event_reminder']
    },
    date: Date,
    message: String,
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  sharing: {
    isShared: {
      type: Boolean,
      default: false
    },
    sharedWith: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      permission: {
        type: String,
        enum: ['view', 'edit'],
        default: 'view'
      },
      sharedAt: {
        type: Date,
        default: Date.now
      }
    }],
    shareLink: String,
    shareCount: {
      type: Number,
      default: 0
    }
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  plannedVisit: {
    date: Date,
    timeSlot: String,
    duration: Number,
    companions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    transportation: {
      method: String,
      estimatedCost: Number,
      carbonFootprint: Number
    }
  },
  metadata: {
    source: {
      type: String,
      enum: ['manual', 'recommendation', 'friend_share', 'event', 'ride']
    },
    sourceId: mongoose.Schema.Types.ObjectId,
    addedVia: {
      type: String,
      enum: ['web', 'mobile', 'api']
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Ensure unique saves per user per place
savedPlaceSchema.index({ userId: 1, placeId: 1 }, { unique: true })

// Other indexes
savedPlaceSchema.index({ userId: 1, createdAt: -1 })
savedPlaceSchema.index({ userId: 1, visitStatus: 1 })
savedPlaceSchema.index({ userId: 1, 'collection.name': 1 })
savedPlaceSchema.index({ placeId: 1 })
savedPlaceSchema.index({ tags: 1 })
savedPlaceSchema.index({ priority: 1 })
savedPlaceSchema.index({ 'plannedVisit.date': 1 })
savedPlaceSchema.index({ isActive: 1 })

// Compound indexes
savedPlaceSchema.index({ userId: 1, visitStatus: 1, createdAt: -1 })
savedPlaceSchema.index({ userId: 1, 'collection.name': 1, createdAt: -1 })

// Text search index
savedPlaceSchema.index({
  personalNotes: 'text',
  tags: 'text',
  'collection.name': 'text'
})

module.exports = mongoose.model('SavedPlace', savedPlaceSchema)
