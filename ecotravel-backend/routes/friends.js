const express = require('express')
const { auth } = require('../middleware/auth')
const { Friend, User, Notification } = require('../models')

const router = express.Router()

// @route   POST /api/friends/:id
// @desc    Send friend request
// @access  Private
router.post('/:id', auth, async (req, res, next) => {
  try {
    const { id: recipientId } = req.params
    const { message } = req.body
    const requesterId = req.user.id

    if (requesterId === recipientId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send friend request to yourself'
      })
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId)
    if (!recipient || !recipient.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Check if friendship already exists
    const existingFriendship = await Friend.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId }
      ]
    })

    if (existingFriendship) {
      return res.status(400).json({
        success: false,
        message: 'Friendship request already exists or you are already friends'
      })
    }

    const friendship = new Friend({
      requester: requesterId,
      recipient: recipientId,
      requestMessage: message,
      status: 'pending'
    })

    await friendship.save()

    // Create notification for recipient
    const notification = new Notification({
      userId: recipientId,
      type: 'friend_request',
      title: 'New Friend Request',
      message: `${req.user.name} sent you a friend request`,
      data: {
        relatedId: requesterId,
        relatedType: 'user',
        actionUrl: `/friends/requests`
      }
    })
    await notification.save()

    res.status(201).json({
      success: true,
      message: 'Friend request sent successfully',
      data: friendship
    })
  } catch (error) {
    next(error)
  }
})

// @route   PUT /api/friends/:id
// @desc    Accept/Decline friend request
// @access  Private
router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id: friendshipId } = req.params
    const { action } = req.body // 'accept' or 'decline'

    if (!['accept', 'decline'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Action must be either "accept" or "decline"'
      })
    }

    const friendship = await Friend.findById(friendshipId)
      .populate('requester', 'name avatarUrl')
      .populate('recipient', 'name avatarUrl')

    if (!friendship) {
      return res.status(404).json({
        success: false,
        message: 'Friend request not found'
      })
    }

    // Check if current user is the recipient
    if (friendship.recipient._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to respond to this friend request'
      })
    }

    if (friendship.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Friend request has already been responded to'
      })
    }

    if (action === 'accept') {
      friendship.status = 'accepted'
      friendship.acceptedAt = new Date()

      // Create notification for requester
      const notification = new Notification({
        userId: friendship.requester._id,
        type: 'friend_accepted',
        title: 'Friend Request Accepted',
        message: `${friendship.recipient.name} accepted your friend request`,
        data: {
          relatedId: friendship.recipient._id,
          relatedType: 'user',
          actionUrl: `/profile/${friendship.recipient._id}`
        }
      })
      await notification.save()
    } else {
      friendship.status = 'declined'
      friendship.declinedAt = new Date()
    }

    await friendship.save()

    res.json({
      success: true,
      message: `Friend request ${action}ed successfully`,
      data: friendship
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/friends
// @desc    List friends
// @access  Private
router.get('/', auth, async (req, res, next) => {
  try {
    const { status = 'accepted', page = 1, limit = 20 } = req.query
    const skip = (page - 1) * limit

    const filter = {
      $or: [
        { requester: req.user.id },
        { recipient: req.user.id }
      ],
      status,
      isActive: true
    }

    const friendships = await Friend.find(filter)
      .populate('requester', 'name avatarUrl isActive')
      .populate('recipient', 'name avatarUrl isActive')
      .sort({ acceptedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const total = await Friend.countDocuments(filter)

    // Format response to show the friend (not the current user)
    const friends = friendships.map(friendship => {
      const friend = friendship.requester._id.toString() === req.user.id 
        ? friendship.recipient 
        : friendship.requester

      return {
        id: friendship._id,
        friend,
        status: friendship.status,
        connectionType: friendship.connectionType,
        acceptedAt: friendship.acceptedAt,
        createdAt: friendship.createdAt,
        interaction: friendship.interaction
      }
    })

    res.json({
      success: true,
      data: friends,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/friends/requests
// @desc    Get pending friend requests
// @access  Private
router.get('/requests', auth, async (req, res, next) => {
  try {
    const { type = 'received' } = req.query // 'received' or 'sent'

    const filter = {
      status: 'pending',
      isActive: true
    }

    if (type === 'received') {
      filter.recipient = req.user.id
    } else {
      filter.requester = req.user.id
    }

    const requests = await Friend.find(filter)
      .populate('requester', 'name avatarUrl')
      .populate('recipient', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .lean()

    res.json({
      success: true,
      data: requests,
      meta: {
        total: requests.length,
        type
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   DELETE /api/friends/:id
// @desc    Remove friend or cancel friend request
// @access  Private
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id: friendshipId } = req.params

    const friendship = await Friend.findById(friendshipId)
    if (!friendship) {
      return res.status(404).json({
        success: false,
        message: 'Friendship not found'
      })
    }

    // Check if current user is involved in this friendship
    if (friendship.requester.toString() !== req.user.id && 
        friendship.recipient.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this friendship'
      })
    }

    friendship.isActive = false
    await friendship.save()

    res.json({
      success: true,
      message: 'Friendship removed successfully'
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
