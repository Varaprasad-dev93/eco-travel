const express = require('express')
const { auth, optionalAuth } = require('../middleware/auth')
const { Event, EventAttendee, User, Notification } = require('../models')

const router = express.Router()

// @route   POST /api/events
// @desc    Create event
// @access  Private
router.post('/', auth, async (req, res, next) => {
  try {
    const {
      title, description, category, type = 'public',
      schedule, location, capacity, pricing, requirements,
      transportation, media, tags
    } = req.body

    // Generate slug from title
    const slug = title.toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      + '-' + Date.now()

    const event = new Event({
      title,
      slug,
      description,
      organizer: req.user.id,
      category,
      type,
      schedule,
      location,
      capacity,
      pricing,
      requirements,
      transportation,
      media,
      tags: tags || [],
      status: 'published'
    })

    await event.save()

    // Auto-join organizer as attendee
    const attendee = new EventAttendee({
      eventId: event._id,
      userId: req.user.id,
      status: 'going',
      registrationData: {
        source: 'direct'
      }
    })
    await attendee.save()

    // Update event attendee count
    event.capacity.currentAttendees = 1
    event.engagement.attendeeCount = 1
    await event.save()

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/events
// @desc    Browse events
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      page = 1, limit = 20, category, city, startDate, endDate,
      search, upcoming = true
    } = req.query
    const skip = (page - 1) * limit

    // Build filter
    const filter = {
      isActive: true,
      status: 'published'
    }

    // Show only public events for non-authenticated users
    if (!req.user) {
      filter.type = 'public'
    } else {
      filter.$or = [
        { type: 'public' },
        { organizer: req.user.id }
        // TODO: Add logic for private events user is invited to
      ]
    }

    if (category) filter.category = category
    if (city) filter['location.city'] = new RegExp(city, 'i')

    // Date filtering
    if (upcoming === 'true') {
      filter['schedule.startDate'] = { $gte: new Date() }
    }
    if (startDate) {
      filter['schedule.startDate'] = { 
        ...filter['schedule.startDate'],
        $gte: new Date(startDate) 
      }
    }
    if (endDate) {
      filter['schedule.endDate'] = { $lte: new Date(endDate) }
    }

    // Text search
    if (search) {
      filter.$text = { $search: search }
    }

    const events = await Event.find(filter)
      .populate('organizer', 'name avatarUrl')
      .sort({ 'schedule.startDate': 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const total = await Event.countDocuments(filter)

    const formattedEvents = events.map(event => ({
      id: event._id,
      title: event.title,
      slug: event.slug,
      description: event.description,
      category: event.category,
      type: event.type,
      schedule: event.schedule,
      location: {
        name: event.location.name,
        city: event.location.city,
        country: event.location.country
      },
      organizer: {
        id: event.organizer._id,
        name: event.organizer.name,
        avatar: event.organizer.avatarUrl
      },
      capacity: event.capacity,
      pricing: event.pricing,
      media: {
        coverImage: event.media?.coverImage
      },
      engagement: event.engagement,
      tags: event.tags,
      createdAt: event.createdAt
    }))

    res.json({
      success: true,
      data: formattedEvents,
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

// @route   GET /api/events/:id
// @desc    Event detail
// @access  Public
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params

    const event = await Event.findById(id)
      .populate('organizer', 'name avatarUrl')
      .populate('coOrganizers.userId', 'name avatarUrl')
      .lean()

    if (!event || !event.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      })
    }

    // Check if user can view this event
    if (event.type === 'private' && (!req.user || req.user.id !== event.organizer._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'This event is private'
      })
    }

    // Get user's attendance status if authenticated
    let userAttendance = null
    if (req.user) {
      const attendance = await EventAttendee.findOne({
        eventId: event._id,
        userId: req.user.id
      })
      userAttendance = attendance?.status || null
    }

    // Get recent attendees
    const recentAttendees = await EventAttendee.find({
      eventId: event._id,
      status: { $in: ['going', 'interested'] }
    })
    .populate('userId', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .limit(10)
    .lean()

    res.json({
      success: true,
      data: {
        ...event,
        userAttendance,
        recentAttendees: recentAttendees.map(attendee => ({
          id: attendee.userId._id,
          name: attendee.userId.name,
          avatar: attendee.userId.avatarUrl,
          status: attendee.status,
          joinedAt: attendee.createdAt
        }))
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/events/:id/join
// @desc    Join/leave event
// @access  Private
router.post('/:id/join', auth, async (req, res, next) => {
  try {
    const { id: eventId } = req.params
    const { status = 'going' } = req.body // 'going', 'interested', 'maybe', 'not_going'

    const event = await Event.findById(eventId)
    if (!event || !event.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      })
    }

    // Check if event is full
    if (status === 'going' && event.capacity.maxAttendees && 
        event.capacity.currentAttendees >= event.capacity.maxAttendees) {
      return res.status(400).json({
        success: false,
        message: 'Event is full'
      })
    }

    // Find existing attendance
    let attendance = await EventAttendee.findOne({
      eventId,
      userId: req.user.id
    })

    const previousStatus = attendance?.status

    if (attendance) {
      // Update existing attendance
      attendance.status = status
      await attendance.save()
    } else {
      // Create new attendance
      attendance = new EventAttendee({
        eventId,
        userId: req.user.id,
        status,
        registrationData: {
          source: 'direct'
        }
      })
      await attendance.save()
    }

    // Update event counters
    const updateData = {}
    
    // Handle attendance count changes
    if (previousStatus !== 'going' && status === 'going') {
      updateData.$inc = { 'capacity.currentAttendees': 1, 'engagement.attendeeCount': 1 }
    } else if (previousStatus === 'going' && status !== 'going') {
      updateData.$inc = { 'capacity.currentAttendees': -1, 'engagement.attendeeCount': -1 }
    }

    // Handle interested count changes
    if (previousStatus !== 'interested' && status === 'interested') {
      updateData.$inc = { ...updateData.$inc, 'engagement.interestedCount': 1 }
    } else if (previousStatus === 'interested' && status !== 'interested') {
      updateData.$inc = { ...updateData.$inc, 'engagement.interestedCount': -1 }
    }

    if (Object.keys(updateData).length > 0) {
      await Event.findByIdAndUpdate(eventId, updateData)
    }

    // Create notification for organizer (if not self)
    if (req.user.id !== event.organizer.toString() && status === 'going') {
      const notification = new Notification({
        userId: event.organizer,
        type: 'event_join',
        title: 'New Event Attendee',
        message: `${req.user.name} joined your event "${event.title}"`,
        data: {
          relatedId: eventId,
          relatedType: 'event',
          actionUrl: `/events/${eventId}`
        }
      })
      await notification.save()
    }

    res.json({
      success: true,
      message: `Event ${status} status updated successfully`,
      data: {
        status,
        eventId,
        userId: req.user.id
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
