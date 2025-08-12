const express = require('express')
const { auth } = require('../middleware/auth')
const { Notification } = require('../models')

const router = express.Router()

// @route   GET /api/notifications
// @desc    Get notifications
// @access  Private
router.get('/', auth, async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      type, 
      status = 'all',
      priority
    } = req.query
    const skip = (page - 1) * limit

    // Build filter
    const filter = {
      userId: req.user.id,
      isActive: true
    }

    if (type) filter.type = type
    if (priority) filter.priority = priority

    // Filter by read status
    if (status === 'unread') {
      filter.readAt = { $exists: false }
    } else if (status === 'read') {
      filter.readAt = { $exists: true }
    }

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const total = await Notification.countDocuments(filter)
    const unreadCount = await Notification.countDocuments({
      userId: req.user.id,
      isActive: true,
      readAt: { $exists: false }
    })

    const formattedNotifications = notifications.map(notification => ({
      id: notification._id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      data: notification.data,
      priority: notification.priority,
      status: notification.status,
      isRead: !!notification.readAt,
      readAt: notification.readAt,
      clickedAt: notification.clickedAt,
      createdAt: notification.createdAt,
      expiresAt: notification.expiresAt
    }))

    res.json({
      success: true,
      data: formattedNotifications,
      meta: {
        total,
        unreadCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   PUT /api/notifications/:id/seen
// @desc    Mark as read
// @access  Private
router.put('/:id/seen', auth, async (req, res, next) => {
  try {
    const { id } = req.params

    const notification = await Notification.findOne({
      _id: id,
      userId: req.user.id
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      })
    }

    if (notification.readAt) {
      return res.json({
        success: true,
        message: 'Notification already marked as read',
        data: { readAt: notification.readAt }
      })
    }

    notification.readAt = new Date()
    notification.status = 'read'
    await notification.save()

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: { readAt: notification.readAt }
    })
  } catch (error) {
    next(error)
  }
})

// @route   PUT /api/notifications/mark-all-read
// @desc    Mark all notifications as read
// @access  Private
router.put('/mark-all-read', auth, async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      {
        userId: req.user.id,
        readAt: { $exists: false },
        isActive: true
      },
      {
        readAt: new Date(),
        status: 'read'
      }
    )

    res.json({
      success: true,
      message: `${result.modifiedCount} notifications marked as read`,
      data: { 
        markedCount: result.modifiedCount,
        markedAt: new Date()
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params

    const notification = await Notification.findOne({
      _id: id,
      userId: req.user.id
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      })
    }

    notification.isActive = false
    await notification.save()

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/notifications/stats
// @desc    Get notification statistics
// @access  Private
router.get('/stats', auth, async (req, res, next) => {
  try {
    const stats = await Notification.aggregate([
      {
        $match: {
          userId: req.user.id,
          isActive: true
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          unread: {
            $sum: {
              $cond: [{ $exists: ['$readAt', false] }, 1, 0]
            }
          },
          byType: {
            $push: {
              type: '$type',
              isRead: { $exists: ['$readAt', true] }
            }
          },
          byPriority: {
            $push: {
              priority: '$priority',
              isRead: { $exists: ['$readAt', true] }
            }
          }
        }
      }
    ])

    const result = stats[0] || { total: 0, unread: 0, byType: [], byPriority: [] }

    // Process type statistics
    const typeStats = {}
    result.byType.forEach(item => {
      if (!typeStats[item.type]) {
        typeStats[item.type] = { total: 0, unread: 0 }
      }
      typeStats[item.type].total += 1
      if (!item.isRead) {
        typeStats[item.type].unread += 1
      }
    })

    // Process priority statistics
    const priorityStats = {}
    result.byPriority.forEach(item => {
      if (!priorityStats[item.priority]) {
        priorityStats[item.priority] = { total: 0, unread: 0 }
      }
      priorityStats[item.priority].total += 1
      if (!item.isRead) {
        priorityStats[item.priority].unread += 1
      }
    })

    res.json({
      success: true,
      data: {
        total: result.total,
        unread: result.unread,
        read: result.total - result.unread,
        byType: typeStats,
        byPriority: priorityStats
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/notifications/:id/click
// @desc    Track notification click
// @access  Private
router.post('/:id/click', auth, async (req, res, next) => {
  try {
    const { id } = req.params

    const notification = await Notification.findOne({
      _id: id,
      userId: req.user.id
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      })
    }

    // Mark as clicked and read if not already
    const updateData = {
      clickedAt: new Date(),
      $inc: { 'analytics.clicks': 1 }
    }

    if (!notification.readAt) {
      updateData.readAt = new Date()
      updateData.status = 'read'
    }

    await Notification.findByIdAndUpdate(id, updateData)

    res.json({
      success: true,
      message: 'Click tracked successfully',
      data: {
        actionUrl: notification.data?.actionUrl
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
