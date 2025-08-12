const mongoose = require('mongoose')

const postLikeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post'
  },
  commentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PostComment'
  },
  likeType: {
    type: String,
    enum: ['like', 'love', 'laugh', 'wow', 'sad', 'angry'],
    default: 'like'
  },
  targetType: {
    type: String,
    enum: ['post', 'comment'],
    required: true
  },
  metadata: {
    deviceType: String,
    platform: String,
    location: {
      city: String,
      country: String
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Ensure a user can only like a post/comment once
postLikeSchema.index({ 
  userId: 1, 
  postId: 1, 
  commentId: 1 
}, { 
  unique: true,
  partialFilterExpression: { isActive: true }
})

// Other indexes
postLikeSchema.index({ postId: 1, createdAt: -1 })
postLikeSchema.index({ commentId: 1, createdAt: -1 })
postLikeSchema.index({ userId: 1, createdAt: -1 })
postLikeSchema.index({ likeType: 1 })
postLikeSchema.index({ targetType: 1 })
postLikeSchema.index({ isActive: 1 })

// Compound indexes
postLikeSchema.index({ postId: 1, likeType: 1, isActive: 1 })
postLikeSchema.index({ userId: 1, targetType: 1, createdAt: -1 })

// Validation to ensure either postId or commentId is provided
postLikeSchema.pre('save', function(next) {
  if (this.targetType === 'post' && !this.postId) {
    return next(new Error('postId is required for post likes'))
  }
  if (this.targetType === 'comment' && !this.commentId) {
    return next(new Error('commentId is required for comment likes'))
  }
  if (this.postId && this.commentId) {
    return next(new Error('Cannot like both post and comment simultaneously'))
  }
  next()
})

module.exports = mongoose.model('PostLike', postLikeSchema)
