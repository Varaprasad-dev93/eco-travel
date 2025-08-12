const express = require('express')
const { auth } = require('../middleware/auth')
const { EcoStats, User, Badge } = require('../models')

const router = express.Router()

// @route   GET /api/eco-score
// @desc    Get user eco performance
// @access  Private
router.get('/', auth, async (req, res, next) => {
  try {
    const { period = 'lifetime' } = req.query

    // Get user's eco stats for the specified period
    const ecoStats = await EcoStats.findOne({
      userId: req.user.id,
      period
    })

    if (!ecoStats) {
      // Return default stats if none exist
      return res.json({
        success: true,
        data: {
          period,
          transportation: {
            totalRides: 0,
            totalDistance: 0,
            totalCarbonSaved: 0,
            byType: {}
          },
          environmental: {
            carbonFootprint: 0,
            carbonOffset: 0,
            treesEquivalent: 0,
            waterSaved: 0,
            energySaved: 0
          },
          social: {
            ridesShared: 0,
            peopleHelped: 0,
            communitiesJoined: 0,
            eventsAttended: 0,
            postsCreated: 0,
            friendsAdded: 0
          },
          achievements: {
            badgesEarned: [],
            milestones: []
          },
          rankings: {
            carbonSaving: { rank: null, percentile: null },
            socialImpact: { rank: null, percentile: null },
            overall: { rank: null, percentile: null, score: 0 }
          },
          goals: {
            carbonSavingTarget: 100,
            ridesTarget: 10,
            distanceTarget: 100,
            progress: {
              carbon: 0,
              rides: 0,
              distance: 0
            }
          }
        }
      })
    }

    // Populate badge information
    await ecoStats.populate('achievements.badgesEarned.badgeId', 'name icon color rarity')

    res.json({
      success: true,
      data: ecoStats
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/leaderboard
// @desc    Top eco performers
// @access  Public
router.get('/leaderboard', async (req, res, next) => {
  try {
    const { 
      period = 'lifetime', 
      category = 'overall', 
      limit = 50,
      timeframe = 'all_time'
    } = req.query

    // Build date filter for timeframe
    let dateFilter = {}
    if (timeframe !== 'all_time') {
      const now = new Date()
      switch (timeframe) {
        case 'this_week':
          dateFilter.date = { $gte: new Date(now.setDate(now.getDate() - 7)) }
          break
        case 'this_month':
          dateFilter.date = { $gte: new Date(now.setMonth(now.getMonth() - 1)) }
          break
        case 'this_year':
          dateFilter.date = { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) }
          break
      }
    }

    // Build sort criteria based on category
    let sortField = {}
    switch (category) {
      case 'carbon_saving':
        sortField = { 'transportation.totalCarbonSaved': -1 }
        break
      case 'social_impact':
        sortField = { 'social.ridesShared': -1 }
        break
      case 'distance':
        sortField = { 'transportation.totalDistance': -1 }
        break
      case 'rides':
        sortField = { 'transportation.totalRides': -1 }
        break
      default: // overall
        sortField = { 'rankings.overall.score': -1 }
    }

    const leaderboard = await EcoStats.find({
      period,
      isActive: true,
      ...dateFilter
    })
    .populate('userId', 'name avatarUrl')
    .sort(sortField)
    .limit(parseInt(limit))
    .lean()

    // Format leaderboard data
    const formattedLeaderboard = leaderboard.map((stats, index) => {
      let score = 0
      let metric = ''
      
      switch (category) {
        case 'carbon_saving':
          score = stats.transportation.totalCarbonSaved
          metric = 'kg CO₂ saved'
          break
        case 'social_impact':
          score = stats.social.ridesShared
          metric = 'rides shared'
          break
        case 'distance':
          score = stats.transportation.totalDistance
          metric = 'km traveled'
          break
        case 'rides':
          score = stats.transportation.totalRides
          metric = 'rides taken'
          break
        default: // overall
          score = stats.rankings.overall.score
          metric = 'eco score'
      }

      return {
        rank: index + 1,
        user: {
          id: stats.userId._id,
          name: stats.userId.name,
          avatar: stats.userId.avatarUrl
        },
        score,
        metric,
        achievements: {
          badgesCount: stats.achievements.badgesEarned.length,
          milestonesCount: stats.achievements.milestones.length
        },
        period: stats.period,
        lastUpdated: stats.updatedAt
      }
    })

    // Get current user's position if authenticated
    let userPosition = null
    if (req.user) {
      const userStats = await EcoStats.findOne({
        userId: req.user.id,
        period
      })
      
      if (userStats) {
        const userRank = await EcoStats.countDocuments({
          period,
          isActive: true,
          [Object.keys(sortField)[0]]: { 
            $gt: userStats[Object.keys(sortField)[0].split('.')[0]][Object.keys(sortField)[0].split('.')[1]] 
          }
        }) + 1

        userPosition = {
          rank: userRank,
          score: category === 'carbon_saving' ? userStats.transportation.totalCarbonSaved :
                 category === 'social_impact' ? userStats.social.ridesShared :
                 category === 'distance' ? userStats.transportation.totalDistance :
                 category === 'rides' ? userStats.transportation.totalRides :
                 userStats.rankings.overall.score,
          totalParticipants: await EcoStats.countDocuments({ period, isActive: true })
        }
      }
    }

    res.json({
      success: true,
      data: {
        leaderboard: formattedLeaderboard,
        userPosition,
        meta: {
          category,
          period,
          timeframe,
          total: formattedLeaderboard.length,
          limit: parseInt(limit)
        }
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/eco-score/summary
// @desc    Get eco score summary across all periods
// @access  Private
router.get('/summary', auth, async (req, res, next) => {
  try {
    const periods = ['daily', 'weekly', 'monthly', 'yearly', 'lifetime']
    
    const summaryPromises = periods.map(period => 
      EcoStats.findOne({
        userId: req.user.id,
        period
      }).lean()
    )

    const results = await Promise.all(summaryPromises)
    
    const summary = {}
    periods.forEach((period, index) => {
      const stats = results[index]
      summary[period] = stats ? {
        carbonSaved: stats.transportation.totalCarbonSaved,
        ridesCount: stats.transportation.totalRides,
        distance: stats.transportation.totalDistance,
        ecoScore: stats.rankings.overall.score,
        rank: stats.rankings.overall.rank
      } : {
        carbonSaved: 0,
        ridesCount: 0,
        distance: 0,
        ecoScore: 0,
        rank: null
      }
    })

    // Get recent achievements
    const recentAchievements = await EcoStats.findOne({
      userId: req.user.id,
      period: 'lifetime'
    })
    .populate('achievements.badgesEarned.badgeId', 'name icon color')
    .lean()

    const recentBadges = recentAchievements?.achievements.badgesEarned
      .sort((a, b) => new Date(b.earnedAt) - new Date(a.earnedAt))
      .slice(0, 5) || []

    res.json({
      success: true,
      data: {
        summary,
        recentAchievements: recentBadges.map(badge => ({
          id: badge.badgeId._id,
          name: badge.badgeId.name,
          icon: badge.badgeId.icon,
          color: badge.badgeId.color,
          earnedAt: badge.earnedAt
        }))
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
