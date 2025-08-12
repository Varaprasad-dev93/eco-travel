const express = require('express')
const { auth, optionalAuth } = require('../middleware/auth')
const { Post, PostComment, PostLike, User, Place } = require('../models')

const router = express.Router()

// @route   POST /api/posts
// @desc    Create post (can attach place_id)
// @access  Private
router.post('/', auth, async (req, res, next) => {
  try {
    const {
      content, type = 'text', visibility = 'public',
      placeId, tags, mentions, media, location
    } = req.body

    // Validate content
    if (!content?.text && !media?.length && type === 'text') {
      return res.status(400).json({
        success: false,
        message: 'Post content cannot be empty'
      })
    }

    const postData = {
      authorId: req.user.id,
      content: {
        text: content.text,
        media: media || [],
        tags: tags || [],
        mentions: mentions || []
      },
      type,
      visibility
    }

    // Handle place attachment
    if (placeId) {
      const place = await Place.findById(placeId)
      if (place) {
        postData.relatedTo = {
          type: 'place',
          id: placeId,
          metadata: {
            placeName: place.name,
            placeCategory: place.category
          }
        }
        postData.content.location = {
          name: place.name,
          coordinates: place.location.coordinates,
          placeId: place._id
        }
      }
    } else if (location) {
      postData.content.location = location
    }

    const post = new Post(postData)
    await post.save()

    // Populate author info
    await post.populate('authorId', 'name avatarUrl')

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: {
        id: post._id,
        author: {
          id: post.authorId._id,
          name: post.authorId.name,
          avatar: post.authorId.avatarUrl
        },
        content: post.content,
        type: post.type,
        visibility: post.visibility,
        relatedTo: post.relatedTo,
        engagement: post.engagement,
        createdAt: post.createdAt
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/posts
// @desc    List timeline posts
// @access  Public/Private
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, type, authorId } = req.query
    const skip = (page - 1) * limit

    // Build filter
    const filter = {
      isActive: true,
      isDeleted: false
    }

    // If user is not authenticated, only show public posts
    if (!req.user) {
      filter.visibility = 'public'
    } else {
      // For authenticated users, show public posts and their own posts
      filter.$or = [
        { visibility: 'public' },
        { authorId: req.user.id },
        { visibility: 'friends' } // TODO: Add friend check logic
      ]
    }

    if (type) filter.type = type
    if (authorId) filter.authorId = authorId

    const posts = await Post.find(filter)
      .populate('authorId', 'name avatarUrl')
      .populate('relatedTo.id')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const formattedPosts = posts.map(post => ({
      id: post._id,
      author: {
        id: post.authorId._id,
        name: post.authorId.name,
        avatar: post.authorId.avatarUrl
      },
      content: post.content,
      type: post.type,
      visibility: post.visibility,
      relatedTo: post.relatedTo,
      engagement: post.engagement,
      isLiked: req.user ? post.engagement.likes.users.some(
        like => like.userId.toString() === req.user.id
      ) : false,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt
    }))

    res.json({
      success: true,
      data: formattedPosts,
      meta: {
        total: formattedPosts.length,
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: formattedPosts.length === parseInt(limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/posts/:id/comments
// @desc    Add comment
// @access  Private
router.post('/:id/comments', auth, async (req, res, next) => {
  try {
    const { id: postId } = req.params
    const { text, parentCommentId, media } = req.body

    if (!text || text.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Comment text cannot be empty'
      })
    }

    const post = await Post.findById(postId)
    if (!post || post.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      })
    }

    const comment = new PostComment({
      postId,
      authorId: req.user.id,
      content: {
        text,
        media
      },
      parentCommentId: parentCommentId || null
    })

    await comment.save()

    // Update post comment count
    await Post.findByIdAndUpdate(postId, {
      $inc: { 'engagement.comments.count': 1 }
    })

    // If it's a reply, update parent comment reply count
    if (parentCommentId) {
      await PostComment.findByIdAndUpdate(parentCommentId, {
        $inc: { 'engagement.replies.count': 1 }
      })
    }

    // Populate author info
    await comment.populate('authorId', 'name avatarUrl')

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: {
        id: comment._id,
        author: {
          id: comment.authorId._id,
          name: comment.authorId.name,
          avatar: comment.authorId.avatarUrl
        },
        content: comment.content,
        parentCommentId: comment.parentCommentId,
        engagement: comment.engagement,
        createdAt: comment.createdAt
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/posts/:id/like
// @desc    Like post
// @access  Private
router.post('/:id/like', auth, async (req, res, next) => {
  try {
    const { id: postId } = req.params
    const { likeType = 'like' } = req.body

    const post = await Post.findById(postId)
    if (!post || post.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      })
    }

    // Check if user already liked this post
    const existingLike = await PostLike.findOne({
      userId: req.user.id,
      postId,
      isActive: true
    })

    if (existingLike) {
      // Unlike the post
      existingLike.isActive = false
      await existingLike.save()

      // Remove from post's likes array and decrement count
      await Post.findByIdAndUpdate(postId, {
        $pull: { 'engagement.likes.users': { userId: req.user.id } },
        $inc: { 'engagement.likes.count': -1 }
      })

      return res.json({
        success: true,
        message: 'Post unliked successfully',
        data: { isLiked: false }
      })
    } else {
      // Like the post
      const like = new PostLike({
        userId: req.user.id,
        postId,
        likeType,
        targetType: 'post'
      })
      await like.save()

      // Add to post's likes array and increment count
      await Post.findByIdAndUpdate(postId, {
        $push: { 
          'engagement.likes.users': { 
            userId: req.user.id,
            likedAt: new Date()
          }
        },
        $inc: { 'engagement.likes.count': 1 }
      })

      return res.json({
        success: true,
        message: 'Post liked successfully',
        data: { isLiked: true, likeType }
      })
    }
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/posts/:id
// @desc    Get single post with comments
// @access  Public/Private
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id: postId } = req.params

    const post = await Post.findById(postId)
      .populate('authorId', 'name avatarUrl')
      .populate('relatedTo.id')
      .lean()

    if (!post || post.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      })
    }

    // Check visibility
    if (post.visibility === 'private' || 
        (post.visibility === 'friends' && (!req.user || req.user.id !== post.authorId._id.toString()))) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this post'
      })
    }

    // Get comments
    const comments = await PostComment.find({
      postId,
      isActive: true,
      isDeleted: false
    })
    .populate('authorId', 'name avatarUrl')
    .sort({ createdAt: 1 })
    .lean()

    const formattedPost = {
      id: post._id,
      author: {
        id: post.authorId._id,
        name: post.authorId.name,
        avatar: post.authorId.avatarUrl
      },
      content: post.content,
      type: post.type,
      visibility: post.visibility,
      relatedTo: post.relatedTo,
      engagement: post.engagement,
      isLiked: req.user ? post.engagement.likes.users.some(
        like => like.userId.toString() === req.user.id
      ) : false,
      comments: comments.map(comment => ({
        id: comment._id,
        author: {
          id: comment.authorId._id,
          name: comment.authorId.name,
          avatar: comment.authorId.avatarUrl
        },
        content: comment.content,
        parentCommentId: comment.parentCommentId,
        engagement: comment.engagement,
        createdAt: comment.createdAt
      })),
      createdAt: post.createdAt,
      updatedAt: post.updatedAt
    }

    res.json({
      success: true,
      data: formattedPost
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
