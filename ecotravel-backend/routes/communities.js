const express = require('express')
const { auth, optionalAuth } = require('../middleware/auth')
const { Community, CommunityMember, CommunityPost, User, Notification } = require('../models')

const router = express.Router()

// @route   POST /api/communities
// @desc    Create new community
// @access  Private
router.post('/', auth, async (req, res, next) => {
  try {
    const {
      name, description, travelType, region, location, settings,
      media, rules, categories, features, tags
    } = req.body

    // Generate slug from name
    const slug = name.toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      + '-' + Date.now()

    const community = new Community({
      name,
      slug,
      description,
      createdBy: req.user.id,
      travelType,
      region,
      location,
      settings: settings || {},
      media,
      rules: rules || [],
      categories: categories || [],
      features: features || {},
      tags: tags || [],
      moderators: [{
        userId: req.user.id,
        role: 'admin',
        permissions: ['all'],
        appointedBy: req.user.id
      }]
    })

    await community.save()

    // Auto-join creator as member
    const member = new CommunityMember({
      userId: req.user.id,
      communityId: community._id,
      role: 'owner',
      status: 'active',
      permissions: ['post', 'comment', 'create_events', 'invite_members', 'moderate_posts', 'moderate_members', 'manage_events', 'view_analytics', 'manage_settings']
    })
    await member.save()

    // Update community stats
    community.stats.memberCount = 1
    await community.save()

    res.status(201).json({
      success: true,
      message: 'Community created successfully',
      data: community
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/communities
// @desc    Explore or search communities
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      page = 1, limit = 20, travelType, region, search,
      sortBy = 'members', city, country
    } = req.query
    const skip = (page - 1) * limit

    // Build filter
    const filter = {
      isActive: true,
      isArchived: false
    }

    // Show only public communities for non-authenticated users
    if (!req.user) {
      filter['settings.type'] = 'public'
    } else {
      filter.$or = [
        { 'settings.type': 'public' },
        { createdBy: req.user.id }
        // TODO: Add logic for private communities user is member of
      ]
    }

    if (travelType) filter.travelType = travelType
    if (region) filter.region = new RegExp(region, 'i')
    if (city) filter['location.city'] = new RegExp(city, 'i')
    if (country) filter['location.country'] = new RegExp(country, 'i')

    // Text search
    if (search) {
      filter.$text = { $search: search }
    }

    // Build sort criteria
    let sort = {}
    switch (sortBy) {
      case 'newest':
        sort = { createdAt: -1 }
        break
      case 'posts':
        sort = { 'stats.postCount': -1 }
        break
      case 'activity':
        sort = { 'analytics.weeklyActiveMembers': -1 }
        break
      default: // members
        sort = { 'stats.memberCount': -1 }
    }

    const communities = await Community.find(filter)
      .populate('createdBy', 'name avatarUrl')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const total = await Community.countDocuments(filter)

    // Check user membership status
    let membershipStatuses = {}
    if (req.user) {
      const memberships = await CommunityMember.find({
        userId: req.user.id,
        communityId: { $in: communities.map(c => c._id) }
      }).select('communityId status')
      
      memberships.forEach(membership => {
        membershipStatuses[membership.communityId.toString()] = membership.status
      })
    }

    const formattedCommunities = communities.map(community => ({
      id: community._id,
      name: community.name,
      slug: community.slug,
      description: community.description,
      travelType: community.travelType,
      region: community.region,
      location: community.location,
      creator: {
        id: community.createdBy._id,
        name: community.createdBy.name,
        avatar: community.createdBy.avatarUrl
      },
      settings: {
        type: community.settings.type
      },
      stats: community.stats,
      media: {
        coverImage: community.media?.coverImage,
        logo: community.media?.logo
      },
      tags: community.tags,
      membershipStatus: membershipStatuses[community._id.toString()] || null,
      verification: community.verification,
      createdAt: community.createdAt
    }))

    res.json({
      success: true,
      data: formattedCommunities,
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

// @route   GET /api/communities/:id
// @desc    Community detail
// @access  Public
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params

    const community = await Community.findById(id)
      .populate('createdBy', 'name avatarUrl')
      .populate('moderators.userId', 'name avatarUrl')
      .lean()

    if (!community || !community.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      })
    }

    // Check if user can view this community
    if (community.settings.type === 'private' && !req.user) {
      return res.status(403).json({
        success: false,
        message: 'This community is private'
      })
    }

    // Get user's membership status
    let userMembership = null
    if (req.user) {
      userMembership = await CommunityMember.findOne({
        userId: req.user.id,
        communityId: community._id
      })
    }

    // Get recent members
    const recentMembers = await CommunityMember.find({
      communityId: community._id,
      status: 'active'
    })
    .populate('userId', 'name avatarUrl')
    .sort({ joinedAt: -1 })
    .limit(10)
    .lean()

    // Get recent posts
    const recentPosts = await CommunityPost.find({
      communityId: community._id,
      isActive: true,
      isDeleted: false
    })
    .populate('authorId', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean()

    res.json({
      success: true,
      data: {
        ...community,
        userMembership: userMembership ? {
          status: userMembership.status,
          role: userMembership.role,
          joinedAt: userMembership.joinedAt,
          permissions: userMembership.permissions
        } : null,
        recentMembers: recentMembers.map(member => ({
          id: member.userId._id,
          name: member.userId.name,
          avatar: member.userId.avatarUrl,
          role: member.role,
          joinedAt: member.joinedAt
        })),
        recentPosts: recentPosts.map(post => ({
          id: post._id,
          author: {
            id: post.authorId._id,
            name: post.authorId.name,
            avatar: post.authorId.avatarUrl
          },
          title: post.title,
          content: {
            text: post.content.text?.substring(0, 200)
          },
          type: post.type,
          engagement: post.engagement,
          createdAt: post.createdAt
        }))
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/communities/:id/join
// @desc    Join a community
// @access  Private
router.post('/:id/join', auth, async (req, res, next) => {
  try {
    const { id: communityId } = req.params
    const { message } = req.body

    const community = await Community.findById(communityId)
    if (!community || !community.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      })
    }

    // Check if already a member
    const existingMembership = await CommunityMember.findOne({
      userId: req.user.id,
      communityId
    })

    if (existingMembership && existingMembership.status === 'active') {
      return res.status(400).json({
        success: false,
        message: 'Already a member of this community'
      })
    }

    const membershipData = {
      userId: req.user.id,
      communityId,
      role: 'member',
      inviteMessage: message,
      permissions: ['post', 'comment']
    }

    // Set status based on community settings
    if (community.settings.requireApproval) {
      membershipData.status = 'pending'
    } else {
      membershipData.status = 'active'
    }

    let membership
    if (existingMembership) {
      // Update existing membership
      Object.assign(existingMembership, membershipData)
      membership = await existingMembership.save()
    } else {
      // Create new membership
      membership = new CommunityMember(membershipData)
      await membership.save()
    }

    // Update community stats if approved
    if (membership.status === 'active') {
      await Community.findByIdAndUpdate(communityId, {
        $inc: { 'stats.memberCount': 1 }
      })
    }

    // Create notification for community moderators
    const moderators = await CommunityMember.find({
      communityId,
      role: { $in: ['admin', 'owner'] },
      status: 'active'
    }).select('userId')

    const notifications = moderators.map(mod => ({
      userId: mod.userId,
      type: 'community_join',
      title: 'New Community Member',
      message: `${req.user.name} ${membership.status === 'pending' ? 'requested to join' : 'joined'} ${community.name}`,
      data: {
        relatedId: communityId,
        relatedType: 'community',
        actionUrl: `/communities/${communityId}/members`
      }
    }))

    if (notifications.length > 0) {
      await Notification.insertMany(notifications)
    }

    res.status(201).json({
      success: true,
      message: membership.status === 'pending' 
        ? 'Join request sent successfully' 
        : 'Joined community successfully',
      data: {
        status: membership.status,
        communityId,
        userId: req.user.id
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   DELETE /api/communities/:id/leave
// @desc    Leave a community
// @access  Private
router.delete('/:id/leave', auth, async (req, res, next) => {
  try {
    const { id: communityId } = req.params

    const membership = await CommunityMember.findOne({
      userId: req.user.id,
      communityId
    })

    if (!membership || membership.status !== 'active') {
      return res.status(404).json({
        success: false,
        message: 'Not a member of this community'
      })
    }

    // Check if user is the owner
    if (membership.role === 'owner') {
      return res.status(400).json({
        success: false,
        message: 'Community owner cannot leave. Transfer ownership first.'
      })
    }

    // Update membership status
    membership.status = 'left'
    membership.leftAt = new Date()
    await membership.save()

    // Update community stats
    await Community.findByIdAndUpdate(communityId, {
      $inc: { 'stats.memberCount': -1 }
    })

    res.json({
      success: true,
      message: 'Left community successfully'
    })
  } catch (error) {
    next(error)
  }
})

// @route   POST /api/communities/:id/posts
// @desc    Create post in community
// @access  Private
router.post('/:id/posts', auth, async (req, res, next) => {
  try {
    const { id: communityId } = req.params
    const {
      title, content, type = 'discussion', category, tags,
      poll, event, ride
    } = req.body

    // Check if user is a member with posting permissions
    const membership = await CommunityMember.findOne({
      userId: req.user.id,
      communityId,
      status: 'active'
    })

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: 'Must be a community member to post'
      })
    }

    if (!membership.permissions.includes('post')) {
      return res.status(403).json({
        success: false,
        message: 'No permission to post in this community'
      })
    }

    const postData = {
      communityId,
      authorId: req.user.id,
      title,
      content: {
        text: content.text,
        media: content.media || [],
        tags: tags || []
      },
      type,
      category
    }

    // Handle special post types
    if (type === 'poll' && poll) {
      postData.content.poll = poll
    }
    if (type === 'event' && event) {
      postData.content.event = event
    }
    if (type === 'ride_share' && ride) {
      postData.content.ride = ride
    }

    const post = new CommunityPost(postData)
    await post.save()

    // Update community stats
    await Community.findByIdAndUpdate(communityId, {
      $inc: { 'stats.postCount': 1 }
    })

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
        title: post.title,
        content: post.content,
        type: post.type,
        category: post.category,
        engagement: post.engagement,
        createdAt: post.createdAt
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/communities/:id/posts
// @desc    View community posts
// @access  Public/Private
router.get('/:id/posts', optionalAuth, async (req, res, next) => {
  try {
    const { id: communityId } = req.params
    const { page = 1, limit = 20, type, category, sortBy = 'newest' } = req.query
    const skip = (page - 1) * limit

    const community = await Community.findById(communityId)
    if (!community || !community.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Community not found'
      })
    }

    // Check if user can view posts
    if (community.settings.type === 'private' && !req.user) {
      return res.status(403).json({
        success: false,
        message: 'This community is private'
      })
    }

    // Build filter
    const filter = {
      communityId,
      isActive: true,
      isDeleted: false
    }

    if (type) filter.type = type
    if (category) filter.category = category

    // Build sort criteria
    let sort = {}
    switch (sortBy) {
      case 'popular':
        sort = { 'engagement.likes.count': -1 }
        break
      case 'comments':
        sort = { 'engagement.comments.count': -1 }
        break
      default: // newest
        sort = { 'moderation.isPinned': -1, createdAt: -1 }
    }

    const posts = await CommunityPost.find(filter)
      .populate('authorId', 'name avatarUrl')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const total = await CommunityPost.countDocuments(filter)

    const formattedPosts = posts.map(post => ({
      id: post._id,
      author: {
        id: post.authorId._id,
        name: post.authorId.name,
        avatar: post.authorId.avatarUrl
      },
      title: post.title,
      content: post.content,
      type: post.type,
      category: post.category,
      tags: post.tags,
      engagement: post.engagement,
      moderation: {
        isPinned: post.moderation.isPinned,
        isLocked: post.moderation.isLocked
      },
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
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
        community: {
          id: community._id,
          name: community.name
        }
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
