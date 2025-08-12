const mongoose = require('mongoose')

const chatSchema = new mongoose.Schema({
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    leftAt: Date,
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member'
    }
  }],
  chatType: {
    type: String,
    enum: ['direct', 'group', 'ride', 'community'],
    required: true
  },
  name: {
    type: String,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  avatar: String,
  relatedTo: {
    type: {
      type: String,
      enum: ['ride', 'ride_request', 'community', 'event']
    },
    id: mongoose.Schema.Types.ObjectId
  },
  settings: {
    isPrivate: {
      type: Boolean,
      default: false
    },
    allowInvites: {
      type: Boolean,
      default: true
    },
    muteNotifications: {
      type: Boolean,
      default: false
    },
    autoDeleteMessages: {
      enabled: {
        type: Boolean,
        default: false
      },
      afterDays: {
        type: Number,
        min: 1,
        max: 365
      }
    }
  },
  lastMessage: {
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message'
    },
    content: String,
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: Date,
    messageType: {
      type: String,
      enum: ['text', 'image', 'location', 'file', 'system']
    }
  },
  stats: {
    totalMessages: {
      type: Number,
      default: 0
    },
    activeParticipants: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  archivedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    archivedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
})

// Indexes
chatSchema.index({ 'participants.userId': 1 })
chatSchema.index({ chatType: 1 })
chatSchema.index({ 'relatedTo.type': 1, 'relatedTo.id': 1 })
chatSchema.index({ 'lastMessage.timestamp': -1 })
chatSchema.index({ isActive: 1 })
chatSchema.index({ updatedAt: -1 })

// Compound indexes
chatSchema.index({ chatType: 1, isActive: 1 })
chatSchema.index({ 'participants.userId': 1, isActive: 1 })

// Text search index
chatSchema.index({
  name: 'text',
  description: 'text'
})

module.exports = mongoose.model('Chat', chatSchema)
