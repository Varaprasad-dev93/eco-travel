const express = require('express')
const { auth } = require('../middleware/auth')
const { Chat, Message, User } = require('../models')

const router = express.Router()

// @route   GET /api/chats
// @desc    List conversations
// @access  Private
router.get('/', auth, async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query
    const skip = (page - 1) * limit

    const chats = await Chat.find({
      'participants.userId': req.user.id,
      isActive: true
    })
    .populate('participants.userId', 'name avatarUrl')
    .populate('lastMessage.senderId', 'name avatarUrl')
    .sort({ 'lastMessage.timestamp': -1, updatedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean()

    // Filter out archived chats for current user
    const activeChats = chats.filter(chat => {
      const userArchived = chat.archivedBy?.find(
        archived => archived.userId.toString() === req.user.id
      )
      return !userArchived
    })

    const formattedChats = activeChats.map(chat => {
      // For direct chats, show the other participant's info
      if (chat.chatType === 'direct') {
        const otherParticipant = chat.participants.find(
          p => p.userId._id.toString() !== req.user.id
        )
        
        return {
          id: chat._id,
          type: chat.chatType,
          name: otherParticipant?.userId.name,
          avatar: otherParticipant?.userId.avatarUrl,
          lastMessage: chat.lastMessage,
          participants: chat.participants,
          updatedAt: chat.updatedAt
        }
      }

      return {
        id: chat._id,
        type: chat.chatType,
        name: chat.name,
        avatar: chat.avatar,
        description: chat.description,
        lastMessage: chat.lastMessage,
        participants: chat.participants,
        updatedAt: chat.updatedAt
      }
    })

    res.json({
      success: true,
      data: formattedChats,
      meta: {
        total: activeChats.length,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/chats/:id/messages
// @desc    Fetch messages
// @access  Private
router.get('/:id/messages', auth, async (req, res, next) => {
  try {
    const { id: chatId } = req.params
    const { page = 1, limit = 50, before } = req.query
    const skip = (page - 1) * limit

    // Check if user is participant in this chat
    const chat = await Chat.findById(chatId)
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      })
    }

    const isParticipant = chat.participants.some(
      p => p.userId.toString() === req.user.id
    )

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this chat'
      })
    }

    // Build query filter
    const filter = {
      chatId,
      isDeleted: false
    }

    // If 'before' timestamp is provided, get messages before that time
    if (before) {
      filter.createdAt = { $lt: new Date(before) }
    }

    const messages = await Message.find(filter)
      .populate('senderId', 'name avatarUrl')
      .populate('replyTo.messageId', 'content.text senderId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    // Mark messages as read
    await Message.updateMany(
      {
        chatId,
        'readBy.userId': { $ne: req.user.id },
        senderId: { $ne: req.user.id }
      },
      {
        $push: {
          readBy: {
            userId: req.user.id,
            readAt: new Date()
          }
        }
      }
    )

    // Reverse to show oldest first
    const formattedMessages = messages.reverse().map(message => ({
      id: message._id,
      senderId: message.senderId._id,
      sender: {
        name: message.senderId.name,
        avatar: message.senderId.avatarUrl
      },
      messageType: message.messageType,
      content: message.content,
      replyTo: message.replyTo,
      reactions: message.reactions,
      readBy: message.readBy,
      isEdited: message.isEdited,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt
    }))

    res.json({
      success: true,
      data: formattedMessages,
      meta: {
        total: formattedMessages.length,
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: formattedMessages.length === parseInt(limit)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/chats/:id/messages
// @desc    Send message
// @access  Private
router.post('/:id/messages', auth, async (req, res, next) => {
  try {
    const { id: chatId } = req.params
    const { messageType = 'text', content, replyToId } = req.body

    // Check if user is participant in this chat
    const chat = await Chat.findById(chatId)
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      })
    }

    const isParticipant = chat.participants.some(
      p => p.userId.toString() === req.user.id
    )

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send messages in this chat'
      })
    }

    // Validate message content based on type
    if (messageType === 'text' && (!content.text || content.text.trim() === '')) {
      return res.status(400).json({
        success: false,
        message: 'Text message cannot be empty'
      })
    }

    const messageData = {
      chatId,
      senderId: req.user.id,
      messageType,
      content
    }

    // Handle reply
    if (replyToId) {
      const replyToMessage = await Message.findById(replyToId)
      if (replyToMessage && replyToMessage.chatId.toString() === chatId) {
        messageData.replyTo = {
          messageId: replyToId,
          preview: replyToMessage.content.text?.substring(0, 100) || 'Media message'
        }
      }
    }

    const message = new Message(messageData)
    await message.save()

    // Update chat's last message
    chat.lastMessage = {
      messageId: message._id,
      content: content.text || 'Media message',
      senderId: req.user.id,
      timestamp: message.createdAt,
      messageType
    }
    chat.stats.totalMessages += 1
    await chat.save()

    // Populate sender info for response
    await message.populate('senderId', 'name avatarUrl')

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: {
        id: message._id,
        senderId: message.senderId._id,
        sender: {
          name: message.senderId.name,
          avatar: message.senderId.avatarUrl
        },
        messageType: message.messageType,
        content: message.content,
        replyTo: message.replyTo,
        createdAt: message.createdAt
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/chats
// @desc    Create new chat
// @access  Private
router.post('/', auth, async (req, res, next) => {
  try {
    const { participantIds, chatType = 'direct', name, description } = req.body

    if (!participantIds || participantIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one participant is required'
      })
    }

    // For direct chats, check if chat already exists
    if (chatType === 'direct' && participantIds.length === 1) {
      const existingChat = await Chat.findOne({
        chatType: 'direct',
        'participants.userId': { $all: [req.user.id, participantIds[0]] },
        isActive: true
      })

      if (existingChat) {
        return res.json({
          success: true,
          message: 'Chat already exists',
          data: existingChat
        })
      }
    }

    // Prepare participants array
    const participants = [
      { userId: req.user.id, role: 'admin' },
      ...participantIds.map(id => ({ userId: id, role: 'member' }))
    ]

    const chat = new Chat({
      participants,
      chatType,
      name: chatType === 'group' ? name : undefined,
      description: chatType === 'group' ? description : undefined,
      settings: {
        isPrivate: chatType === 'direct'
      },
      stats: {
        activeParticipants: participants.length
      }
    })

    await chat.save()
    await chat.populate('participants.userId', 'name avatarUrl')

    res.status(201).json({
      success: true,
      message: 'Chat created successfully',
      data: chat
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
