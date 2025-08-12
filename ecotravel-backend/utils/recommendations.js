const { Place, User, Profile, Post, Event } = require('../models')

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {Object} coord1 - {latitude, longitude}
 * @param {Object} coord2 - {latitude, longitude}
 * @returns {number} Distance in kilometers
 */
function getDistance(coord1, coord2) {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (coord2.latitude - coord1.latitude) * Math.PI / 180
  const dLon = (coord2.longitude - coord1.longitude) * Math.PI / 180
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1.latitude * Math.PI / 180) * Math.cos(coord2.latitude * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

/**
 * Recommend places based on user preferences and location
 * @param {string} userId - User ID
 * @param {Object} options - Options for recommendations
 * @returns {Array} Recommended places
 */
async function recommendPlaces(userId, options = {}) {
  const { limit = 10, radius = 50 } = options

  try {
    // Get user profile and preferences
    const user = await User.findById(userId)
    const profile = await Profile.findOne({ userId })

    if (!user || !profile) {
      return []
    }

    const userLocation = profile.location?.coordinates
    const userInterests = profile.interests || []

    // Build filter for places
    const filter = {
      isActive: true,
      isPublic: true
    }

    // If user has location, filter by radius
    if (userLocation) {
      filter['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [userLocation.longitude, userLocation.latitude]
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      }
    }

    // Get places
    const places = await Place.find(filter).lean()

    // Score places based on user preferences
    const scoredPlaces = places.map(place => {
      let score = 0

      // Base score from place rating
      score += (place.ratings.averageRating || 0) * 20

      // Interest matching
      const matchingInterests = userInterests.filter(interest => 
        place.category === interest || 
        place.tags.includes(interest)
      )
      score += matchingInterests.length * 30

      // Sustainability bonus
      if (place.features?.sustainability?.ecoFriendly) {
        score += 25
      }

      // Popularity bonus
      score += Math.min(place.stats.totalSaves * 0.1, 20)

      // Distance penalty (if location available)
      if (userLocation && place.location.coordinates) {
        const distance = getDistance(userLocation, place.location.coordinates)
        if (distance <= radius) {
          score += Math.max(0, (radius - distance) / radius * 15)
        }
      }

      return {
        ...place,
        recommendationScore: Math.round(score),
        matchingInterests
      }
    })

    // Sort by score and return top results
    return scoredPlaces
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, limit)

  } catch (error) {
    console.error('Error in recommendPlaces:', error)
    return []
  }
}

/**
 * Recommend events based on user preferences and location
 * @param {string} userId - User ID
 * @param {Object} options - Options for recommendations
 * @returns {Array} Recommended events
 */
async function recommendEvents(userId, options = {}) {
  const { limit = 10, radius = 50 } = options

  try {
    const user = await User.findById(userId)
    const profile = await Profile.findOne({ userId })

    if (!user || !profile) {
      return []
    }

    const userLocation = profile.location?.coordinates
    const userInterests = profile.interests || []
    const travelPreferences = profile.travelPreferences?.preferredTransport || []

    // Build filter for upcoming events
    const filter = {
      isActive: true,
      status: 'published',
      'schedule.startDate': { $gte: new Date() }
    }

    // Location-based filtering
    if (userLocation) {
      filter['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [userLocation.longitude, userLocation.latitude]
          },
          $maxDistance: radius * 1000
        }
      }
    }

    const events = await Event.find(filter)
      .populate('organizer', 'name avatarUrl')
      .lean()

    // Score events
    const scoredEvents = events.map(event => {
      let score = 0

      // Interest matching
      const matchingInterests = userInterests.filter(interest => 
        event.category === interest || 
        event.tags.includes(interest)
      )
      score += matchingInterests.length * 40

      // Transport preference matching
      if (event.transportation?.transportProvided && 
          travelPreferences.includes(event.transportation.transportType)) {
        score += 20
      }

      // Sustainability bonus
      if (event.sustainability?.carbonNeutral) {
        score += 30
      }

      // Popularity bonus
      score += Math.min(event.engagement.attendeeCount * 0.5, 25)

      // Time bonus (events happening soon get slight boost)
      const daysUntilEvent = (new Date(event.schedule.startDate) - new Date()) / (1000 * 60 * 60 * 24)
      if (daysUntilEvent <= 7) {
        score += 15
      } else if (daysUntilEvent <= 30) {
        score += 10
      }

      return {
        ...event,
        recommendationScore: Math.round(score),
        matchingInterests
      }
    })

    return scoredEvents
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, limit)

  } catch (error) {
    console.error('Error in recommendEvents:', error)
    return []
  }
}

/**
 * Recommend users to connect with (potential friends)
 * @param {string} userId - User ID
 * @param {Object} options - Options for recommendations
 * @returns {Array} Recommended users
 */
async function recommendFriends(userId, options = {}) {
  const { limit = 10, radius = 100 } = options

  try {
    const userProfile = await Profile.findOne({ userId })
    if (!userProfile) return []

    const userInterests = userProfile.interests || []
    const userLocation = userProfile.location?.coordinates

    // Find users with similar interests
    const filter = {
      userId: { $ne: userId },
      isActive: true,
      interests: { $in: userInterests }
    }

    // Location-based filtering
    if (userLocation) {
      filter['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [userLocation.longitude, userLocation.latitude]
          },
          $maxDistance: radius * 1000
        }
      }
    }

    const profiles = await Profile.find(filter)
      .populate('userId', 'name avatarUrl createdAt')
      .lean()

    // Score potential friends
    const scoredUsers = profiles.map(profile => {
      let score = 0

      // Interest overlap
      const commonInterests = userInterests.filter(interest => 
        profile.interests.includes(interest)
      )
      score += commonInterests.length * 20

      // Activity level (based on stats)
      score += Math.min(profile.stats.totalRides * 2, 30)
      score += Math.min(profile.stats.postsCount * 1, 20)

      // Verification bonus
      if (profile.verification?.isVerified) {
        score += 15
      }

      return {
        user: profile.userId,
        profile: {
          bio: profile.bio,
          location: profile.location,
          interests: profile.interests,
          stats: profile.stats
        },
        recommendationScore: Math.round(score),
        commonInterests
      }
    })

    return scoredUsers
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, limit)

  } catch (error) {
    console.error('Error in recommendFriends:', error)
    return []
  }
}

module.exports = {
  getDistance,
  recommendPlaces,
  recommendEvents,
  recommendFriends
}
