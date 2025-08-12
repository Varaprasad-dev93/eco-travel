# EcoTravel Connect API Documentation

**Database**: MongoDB with Mongoose ODM

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Response Format
All API responses follow this format:
```json
{
  "success": true|false,
  "message": "Response message",
  "data": {}, // Response data
  "meta": {} // Pagination and metadata (optional)
}
```

## Error Handling
Error responses include appropriate HTTP status codes and error messages:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [] // Validation errors (optional)
}
```

---

## Authentication Endpoints

### Register User
```http
POST /api/auth/register
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "jwt_token_here"
  }
}
```

### Login User
```http
POST /api/auth/login
```

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Get Current User
```http
GET /api/auth/me
```
*Requires authentication*

### Update Profile
```http
PUT /api/auth/profile
```
*Requires authentication*

**Body:**
```json
{
  "name": "Updated Name",
  "phone": "+1-555-0123",
  "location": "San Francisco, CA",
  "bio": "Updated bio"
}
```

---

## Rides Endpoints

### Get Popular Rides
```http
GET /api/rides/popular
```

**Query Parameters:**
- `limit` (optional): Number of rides to return (default: 10)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Electric City Tour",
      "description": "Explore the city with eco-friendly vehicles",
      "price": 25.00,
      "rating": 4.8,
      "reviews": 124,
      "location": "Downtown",
      "capacity": 4,
      "ecoScore": 95,
      "type": "electric",
      "duration": "2 hours",
      "image": "image_url",
      "partner": {
        "name": "EcoRide",
        "logo": "logo_url"
      }
    }
  ]
}
```

### Get All Rides
```http
GET /api/rides
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 12)
- `type` (optional): Filter by ride type (electric, bike, solar, etc.)
- `category` (optional): Filter by category (tour, transport, sharing)
- `location` (optional): Filter by location
- `minPrice` (optional): Minimum price filter
- `maxPrice` (optional): Maximum price filter
- `minEcoScore` (optional): Minimum eco score filter
- `sortBy` (optional): Sort order (featured, price_low, price_high, rating, eco_score, newest)
- `search` (optional): Search term

### Get Single Ride
```http
GET /api/rides/:id
```

---

## Reviews Endpoints

### Get Latest Reviews
```http
GET /api/reviews/latest
```

**Query Parameters:**
- `limit` (optional): Number of reviews (default: 4)

### Get Reviews for Ride
```http
GET /api/reviews/ride/:rideId
```

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `sortBy` (optional): Sort order (newest, oldest, rating_high, rating_low, helpful)

### Create Review
```http
POST /api/reviews
```
*Requires authentication*

**Body:**
```json
{
  "rideId": 1,
  "rating": 5,
  "comment": "Amazing experience!",
  "title": "Great eco-friendly ride",
  "rideDate": "2024-01-15"
}
```

### Get User's Reviews
```http
GET /api/reviews/user/my-reviews
```
*Requires authentication*

---

## Offers Endpoints

### Get Active Offers
```http
GET /api/offers
```

**Query Parameters:**
- `featured` (optional): Filter featured offers (true/false)
- `limit` (optional): Number of offers

### Get Offer by Code
```http
GET /api/offers/:code
```

**Query Parameters:**
- `rideId` (optional): Validate for specific ride
- `userId` (optional): Check user eligibility

### Apply Offer
```http
POST /api/offers/:code/apply
```

**Body:**
```json
{
  "rideId": 1,
  "amount": 25.00,
  "userId": 1
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "originalAmount": 25.00,
    "discountAmount": 5.00,
    "finalAmount": 20.00,
    "offer": {
      "id": 1,
      "title": "Weekend Warrior",
      "code": "WEEKEND25",
      "type": "percentage",
      "discount": 25
    }
  }
}
```

---

## Partners Endpoints

### Get All Partners
```http
GET /api/partners
```

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `city` (optional): Filter by city
- `certification` (optional): Filter by certification type
- `minEcoScore` (optional): Minimum eco score
- `sortBy` (optional): Sort order (rating, name, eco_score, rides)

### Get Partner by Slug
```http
GET /api/partners/:slug
```

### Search Partners
```http
GET /api/partners/search
```

**Query Parameters:**
- `q`: Search query (required, min 2 characters)
- `limit` (optional): Number of results

---

## About Endpoints

### Get About Sections
```http
GET /api/about
```

**Query Parameters:**
- `section` (optional): Specific section (mission, vision, impact, team, history)

### Get Specific Section
```http
GET /api/about/:section
```

### Get Platform Statistics
```http
GET /api/about/stats/platform
```

**Response:**
```json
{
  "success": true,
  "data": {
    "users": 50000,
    "partners": 150,
    "rides": 200,
    "cities": 200,
    "carbonOffsetKg": 2500000,
    "satisfactionRate": 98
  }
}
```

---

## Contact Endpoints

### Submit Contact Form
```http
POST /api/contact
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Partnership Inquiry",
  "message": "I'm interested in becoming a partner...",
  "type": "partnership"
}
```

### Get Contact Types
```http
GET /api/contact/types
```

### Get FAQ
```http
GET /api/contact/faq
```

**Query Parameters:**
- `category` (optional): Filter by category
- `limit` (optional): Number of FAQs

### Get Office Hours
```http
GET /api/contact/office-hours
```

---

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

API requests are limited to 100 requests per 15-minute window per IP address.

## Pagination

Paginated endpoints return metadata:
```json
{
  "meta": {
    "total": 150,
    "page": 1,
    "limit": 12,
    "totalPages": 13
  }
}
```

## Data Validation

All input data is validated. Validation errors return:
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```
