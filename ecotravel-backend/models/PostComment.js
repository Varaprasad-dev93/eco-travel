const mongoose = require('mongoose')

const postCommentSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    text: {
      type: String,
      required: true,
      maxlength: 1000
    },
    mentions: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      username: String,
      startIndex: Number,
      length: Number
    }],
    media: {
      type: {
        type: String,
        enum: ['image', 'gif', 'sticker']
      },
      url: String,
      thumbnail: String
    }
  },
  parentCommentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PostComment'
  },
  replyTo: {
    commentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PostComment'
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    username: String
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
    replies: {
      count: {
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
  isEdited: {
    type: Boolean,
    default: false
  },
  editHistory: [{
    content: String,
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
postCommentSchema.index({ postId: 1, createdAt: -1 })
postCommentSchema.index({ authorId: 1, createdAt: -1 })
postCommentSchema.index({ parentCommentId: 1, createdAt: 1 })
postCommentSchema.index({ 'engagement.likes.count': -1 })
postCommentSchema.index({ isDeleted: 1 })
postCommentSchema.index({ isActive: 1 })

// Compound indexes
postCommentSchema.index({ postId: 1, isActive: 1, createdAt: -1 })
postCommentSchema.index({ postId: 1, parentCommentId: 1, createdAt: 1 })

// Text search index
postCommentSchema.index({
  'content.text': 'text'
})

module.exports = mongoose.model('PostComment', postCommentSchema)
