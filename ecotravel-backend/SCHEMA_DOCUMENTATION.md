# EcoTravel Connect - Complete Database Schema Documentation

## 📊 **MongoDB Collections Overview**

This document outlines all 27 MongoDB collections in the EcoTravel Connect platform, organized by feature category.

---

## 🔐 **Core User Management**

### 1. **users** → `User.js`
- User accounts, authentication, and basic profile info
- Fields: email, password, role, preferences, stats, verification

### 2. **profiles** → `Profile.js` ✨ NEW
- Extended user profiles with detailed information
- Fields: bio, avatar, location, interests, travel preferences, social links, privacy settings

---

## 🚗 **Transportation & Rides**

### 3. **rides** → `Ride.js`
- Available transportation options from partners
- Fields: title, description, pricing, location, capacity, eco score, vehicle details

### 4. **ride_requests** → `RideRequest.js` ✨ NEW
- User requests for rides with specific criteria
- Fields: from/to locations, departure time, passengers, transport type, budget, preferences

### 5. **bookings** → `Booking.js`
- User ride bookings and reservations
- Fields: user, ride, booking details, payment info, status, environmental impact

---

## 💬 **Communication System**

### 6. **chats** → `Chat.js` ✨ NEW
- Chat rooms for direct messages, groups, rides, and communities
- Fields: participants, chat type, settings, last message, stats

### 7. **messages** → `Message.js` ✨ NEW
- Individual messages within chats
- Fields: chat, sender, content (text/media/location), reactions, read status, replies

---

## 🌱 **Environmental & Gamification**

### 8. **eco_stats** → `EcoStats.js` ✨ NEW
- User environmental impact tracking and statistics
- Fields: transportation stats, carbon savings, achievements, rankings, goals

### 9. **badges** → `Badge.js` ✨ NEW
- Achievement badges and rewards system
- Fields: name, criteria, rewards, rarity, stats, availability

---

## 👥 **Social Features**

### 10. **friends** → `Friend.js` ✨ NEW
- Friend connections and relationships between users
- Fields: requester, recipient, status, connection type, interaction history

### 11. **posts** → `Post.js` ✨ NEW
- User-generated content and social posts
- Fields: author, content (text/media/polls), engagement, visibility, moderation

### 12. **post_comments** → `PostComment.js` ✨ NEW
- Comments on posts with threading support
- Fields: post, author, content, parent comment, engagement, moderation

### 13. **post_likes** → `PostLike.js` ✨ NEW
- Likes and reactions on posts and comments
- Fields: user, target (post/comment), like type, metadata

---

## 🎉 **Events & Activities**

### 14. **events** → `Event.js` ✨ NEW
- Community events, meetups, and activities
- Fields: title, organizer, schedule, location, capacity, pricing, transportation

### 15. **event_attendees** → `EventAttendee.js` ✨ NEW
- Event attendance tracking and management
- Fields: event, user, status, registration data, ticket info, attendance tracking

---

## 📍 **Places & Locations**

### 16. **places** → `Place.js` ✨ NEW
- Points of interest, destinations, and locations
- Fields: name, category, location, features, ratings, sustainability info

### 17. **saved_places** → `SavedPlace.js` ✨ NEW
- User's saved and bookmarked places
- Fields: user, place, collection, notes, visit status, reminders, sharing

---

## 🏘️ **Community Features**

### 18. **communities** → `Community.js` ✨ NEW
- Travel communities and groups
- Fields: name, description, travel type, region, settings, stats, moderation

### 19. **community_members** → `CommunityMember.js` ✨ NEW
- Community membership and roles
- Fields: user, community, role, status, permissions, activity, reputation

### 20. **community_posts** → `CommunityPost.js` ✨ NEW
- Posts within specific communities
- Fields: community, author, content, type, engagement, moderation

---

## 💰 **Business & Partnerships**

### 21. **partners** → `Partner.js`
- Transportation service providers
- Fields: name, location, services, certification, stats, verification

### 22. **offers** → `Offer.js`
- Promotional offers and discounts
- Fields: title, discount details, validity, usage limits, restrictions

### 23. **payments** → `Payment.js` ✨ NEW
- Payment processing and transaction records
- Fields: user, booking, amount, payment method, status, gateway info

---

## 🔔 **Communication & Notifications**

### 24. **notifications** → `Notification.js` ✨ NEW
- System notifications and alerts
- Fields: user, type, message, channels (push/email/SMS), status, scheduling

### 25. **reviews** → `Review.js`
- User reviews and ratings for rides/partners
- Fields: user, ride/partner, rating, comment, verification, votes

---

## 📄 **Content Management**

### 26. **about** → `About.js`
- CMS content for about pages and static content
- Fields: section, title, content, sort order, status

### 27. **contact_messages** → `ContactMessage.js`
- Contact form submissions and support tickets
- Fields: name, email, message, type, status, metadata

---

## 🔍 **Key Features Implemented**

### **Advanced Indexing**
- **Geospatial indexes** for location-based queries
- **Text search indexes** for full-text search capabilities
- **Compound indexes** for optimized query performance
- **Unique constraints** to prevent data duplication

### **Rich Data Types**
- **Embedded documents** for complex nested data
- **Array fields** for lists and collections
- **Mixed types** for flexible metadata storage
- **Date handling** with timezone support

### **Social Features**
- **Friend connections** with different relationship types
- **Community management** with roles and permissions
- **Post engagement** with likes, comments, and shares
- **Event management** with RSVP and attendance tracking

### **Environmental Tracking**
- **Carbon footprint calculation** and tracking
- **Eco-friendly transportation** promotion
- **Achievement system** for environmental goals
- **Sustainability scoring** for places and activities

### **Communication System**
- **Real-time messaging** with multiple chat types
- **Rich media support** in messages
- **Notification system** across multiple channels
- **Moderation tools** for content management

---

## 🚀 **Next Steps**

1. **API Routes**: Create corresponding API endpoints for all new models
2. **Seed Data**: Generate sample data for testing all features
3. **Frontend Integration**: Update frontend to utilize new features
4. **Real-time Features**: Implement WebSocket for chat and notifications
5. **Analytics**: Add comprehensive analytics and reporting

This comprehensive schema supports a full-featured social eco-travel platform with community features, environmental tracking, and rich user interactions! 🌍✨
