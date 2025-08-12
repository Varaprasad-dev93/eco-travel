const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
  chatId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'video', 'audio', 'file', 'location', 'contact', 'system'],
    default: 'text'
  },
  content: {
    text: String,
    media: {
      url: String,
      filename: String,
      size: Number,
      mimeType: String,
      thumbnail: String
    },
    location: {
      latitude: Number,
      longitude: Number,
      address: String,
      name: String
    },
    contact: {
      name: String,
      phone: String,
      email: String
    },
    system: {
      action: {
        type: String,
        enum: ['user_joined', 'user_left', 'chat_created', 'name_changed', 'avatar_changed', 'ride_shared', 'location_shared']
      },
      data: mongoose.Schema.Types.Mixed
    }
  },
  replyTo: {
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message'
    },
    preview: String
  },
  reactions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    emoji: {
      type: String,
      maxlength: 10
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  mentions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    startIndex: Number,
    length: Number
  }],
  readBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  deliveredTo: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    deliveredAt: {
      type: Date,
      default: Date.now
    }
  }],
  editHistory: [{
    content: String,
    editedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isEdited: {
    type: Boolean,
    default: false
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  expiresAt: Date,
  metadata: {
    deviceInfo: String,
    ipAddress: String,
    userAgent: String
  }
}, {
  timestamps: true
})

// Indexes
messageSchema.index({ chatId: 1, createdAt: -1 })
messageSchema.index({ senderId: 1 })
messageSchema.index({ messageType: 1 })
messageSchema.index({ 'readBy.userId': 1 })
messageSchema.index({ isDeleted: 1 })
messageSchema.index({ expiresAt: 1 })

// Compound indexes
messageSchema.index({ chatId: 1, isDeleted: 1, createdAt: -1 })
messageSchema.index({ senderId: 1, createdAt: -1 })

// Text search index
messageSchema.index({
  'content.text': 'text'
})

module.exports = mongoose.model('Message', messageSchema)
