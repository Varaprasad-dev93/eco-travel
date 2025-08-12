# 🔌 EcoTravel Connect REST API Documentation (v1)

## 📋 **Base URL**
```
http://localhost:5001/api
```

## 🔐 **Authentication**
Most endpoints require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔑 **Auth Endpoints**

### **POST /api/auth/register**
Register new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890"
}
```

### **POST /api/auth/login**
Login with credentials
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### **POST /api/auth/social-login**
Facebook/Instagram login
```json
{
  "provider": "facebook",
  "accessToken": "facebook_access_token",
  "profile": {
    "id": "facebook_user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "picture": "profile_picture_url"
  }
}
```

---

## 👤 **User Endpoints**

### **GET /api/user/profile**
Get current user profile (requires auth)

### **PUT /api/user/profile**
Update user profile (requires auth)
```json
{
  "name": "John Doe",
  "bio": "Eco-friendly traveler",
  "location": {
    "city": "San Francisco",
    "country": "USA",
    "coordinates": {
      "latitude": 37.7749,
      "longitude": -122.4194
    }
  },
  "interests": ["hiking", "cycling", "sustainability"]
}
```

### **GET /api/user/:id**
View another user's public profile

---

## 🚗 **Rides Endpoints**

### **POST /api/rides**
Create new ride (requires auth - partners only)
```json
{
  "title": "Eco Bus to Downtown",
  "description": "Electric bus service",
  "price": {
    "amount": 15.50,
    "currency": "USD"
  },
  "type": "bus",
  "category": "public_transport",
  "duration": 45,
  "capacity": 40,
  "location": {
    "name": "City Center",
    "pickup": {
      "address": "123 Main St",
      "coordinates": {
        "latitude": 37.7749,
        "longitude": -122.4194
      }
    }
  }
}
```

### **GET /api/rides**
List available rides

### **GET /api/rides/:id**
Ride details

### **POST /api/rides/:id/request**
Request ride share (requires auth)
```json
{
  "passengers": 2,
  "departureTime": "2024-01-15T10:00:00Z",
  "message": "Looking for a ride to downtown",
  "pickupLocation": {
    "address": "456 Oak St",
    "coordinates": {
      "latitude": 37.7849,
      "longitude": -122.4094
    }
  }
}
```

### **PUT /api/rides/:id/status**
Update ride status (requires auth - partner only)
```json
{
  "status": "active"
}
```

---

## 👥 **Friends Endpoints**

### **POST /api/friends/:id**
Send friend request (requires auth)
```json
{
  "message": "Hi! Let's connect and share eco-friendly travel tips!"
}
```

### **PUT /api/friends/:id**
Accept/Decline friend request (requires auth)
```json
{
  "action": "accept"
}
```

### **GET /api/friends**
List friends (requires auth)

### **GET /api/friends/requests**
Get pending friend requests (requires auth)

---

## 💬 **Chat Endpoints**

### **GET /api/chats**
List conversations (requires auth)

### **GET /api/chats/:id/messages**
Fetch messages (requires auth)

### **POST /api/chats/:id/messages**
Send message (requires auth)
```json
{
  "messageType": "text",
  "content": {
    "text": "Hey! Ready for our eco-trip tomorrow?"
  },
  "replyToId": "optional_message_id"
}
```

### **POST /api/chats**
Create new chat (requires auth)
```json
{
  "participantIds": ["user_id_1", "user_id_2"],
  "chatType": "direct",
  "name": "Trip Planning Group"
}
```

---

## 📝 **Posts Endpoints**

### **POST /api/posts**
Create post (can attach place_id) (requires auth)
```json
{
  "content": {
    "text": "Amazing sunset at Golden Gate Bridge! 🌅",
    "media": [
      {
        "type": "image",
        "url": "https://example.com/sunset.jpg"
      }
    ]
  },
  "type": "image",
  "visibility": "public",
  "placeId": "place_id_here",
  "tags": ["sunset", "goldengatebridge", "nature"]
}
```

### **GET /api/posts**
List timeline posts

### **GET /api/posts/:id**
Get single post with comments

### **POST /api/posts/:id/comments**
Add comment (requires auth)
```json
{
  "text": "Beautiful shot! What camera did you use?",
  "parentCommentId": "optional_parent_comment_id"
}
```

### **POST /api/posts/:id/like**
Like post (requires auth)
```json
{
  "likeType": "like"
}
```

---

## 🎉 **Events Endpoints**

### **POST /api/events**
Create event (requires auth)
```json
{
  "title": "Beach Cleanup Volunteer Day",
  "description": "Join us for a community beach cleanup",
  "category": "cleanup",
  "schedule": {
    "startDate": "2024-01-20T09:00:00Z",
    "endDate": "2024-01-20T15:00:00Z",
    "timezone": "America/Los_Angeles"
  },
  "location": {
    "name": "Ocean Beach",
    "city": "San Francisco",
    "coordinates": {
      "latitude": 37.7594,
      "longitude": -122.5107
    }
  },
  "capacity": {
    "maxAttendees": 50
  }
}
```

### **GET /api/events**
Browse events

### **GET /api/events/:id**
Event detail

### **POST /api/events/:id/join**
Join/leave event (requires auth)
```json
{
  "status": "going"
}
```

---

## 📍 **Places Endpoints**

### **POST /api/places**
Add new place (requires auth)
```json
{
  "name": "Golden Gate Park",
  "description": "Large urban park with gardens and trails",
  "category": "park",
  "location": {
    "address": "Golden Gate Park, San Francisco, CA",
    "city": "San Francisco",
    "country": "USA",
    "coordinates": {
      "latitude": 37.7694,
      "longitude": -122.4862
    }
  },
  "features": {
    "accessibility": {
      "wheelchairAccessible": true,
      "publicTransportAccess": true
    },
    "sustainability": {
      "ecoFriendly": true,
      "sustainabilityScore": 85
    }
  }
}
```

### **GET /api/places**
Explore destinations

### **GET /api/places/:id**
View place detail

### **POST /api/places/:id/save**
Bookmark place (requires auth)
```json
{
  "collection": {
    "name": "Weekend Getaways"
  },
  "personalNotes": "Perfect for morning jogs",
  "visitStatus": "want_to_visit"
}
```

### **GET /api/places/:id/posts**
Travel posts from that place

### **POST /api/places/:id/rate**
Add/update rating (1–5 stars) (requires auth)
```json
{
  "rating": 5,
  "review": "Absolutely beautiful place! Highly recommend for nature lovers."
}
```

---

## 🏘️ **Communities Endpoints**

### **POST /api/communities**
Create new community (requires auth)
```json
{
  "name": "SF Eco Travelers",
  "description": "Sustainable travel enthusiasts in San Francisco",
  "travelType": "group",
  "region": "San Francisco Bay Area",
  "settings": {
    "type": "public",
    "requireApproval": false
  }
}
```

### **GET /api/communities**
Explore or search communities

### **GET /api/communities/:id**
Community detail

### **POST /api/communities/:id/join**
Join a community (requires auth)

### **DELETE /api/communities/:id/leave**
Leave a community (requires auth)

### **POST /api/communities/:id/posts**
Create post in community (requires auth)

### **GET /api/communities/:id/posts**
View community posts

---

## 🌱 **Eco Stats & Leaderboard Endpoints**

### **GET /api/eco-score**
Get user eco performance (requires auth)

### **GET /api/eco-score/summary**
Get eco score summary across all periods (requires auth)

### **GET /api/leaderboard**
Top eco performers
Query params: `category`, `period`, `timeframe`, `limit`

---

## 🔔 **Notifications Endpoints**

### **GET /api/notifications**
Get notifications (requires auth)

### **PUT /api/notifications/:id/seen**
Mark as read (requires auth)

### **PUT /api/notifications/mark-all-read**
Mark all notifications as read (requires auth)

### **GET /api/notifications/stats**
Get notification statistics (requires auth)

---

## 📊 **Response Format**

All API responses follow this format:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

## ❌ **Error Format**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

## 🔍 **Query Parameters**

Common query parameters across endpoints:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `search` - Text search
- `sortBy` - Sort criteria
- `category` - Filter by category
- `city` - Filter by city
- `lat`, `lng`, `radius` - Location-based filtering

---

This API supports a complete social eco-travel platform with real-time features, environmental tracking, and community engagement! 🌍✨
