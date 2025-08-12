# MongoDB Migration Guide

This document outlines the migration from PostgreSQL to MongoDB for the EcoTravel Connect backend.

## 🔄 Migration Overview

The EcoTravel Connect backend has been successfully migrated from PostgreSQL to MongoDB Atlas using the provided connection string:

```
mongodb+srv://varaprasadyoyo:2bohS1gvM7XP8yn8@cluster0.gnc7kas.mongodb.net/ecotravel_db?retryWrites=true&w=majority&appName=Cluster0
```

## 📊 Database Schema Changes

### From SQL Tables to MongoDB Collections

| PostgreSQL Table | MongoDB Collection | Changes |
|------------------|-------------------|---------|
| `users` | `users` | Converted to Mongoose schema with embedded preferences |
| `partners` | `partners` | Embedded coordinates and certification objects |
| `rides` | `rides` | Embedded location, pricing, and stats objects |
| `reviews` | `reviews` | Embedded votes object |
| `offers` | `offers` | Embedded discount, usage, restrictions, and validity objects |
| `bookings` | `bookings` | Embedded pricing, payment, environmental, and cancellation objects |
| `about` | `about` | Content stored as flexible JSON |
| `contact_messages` | `contactmessages` | Embedded metadata object |

## 🏗️ Architecture Changes

### 1. Database Configuration
- **Before**: Knex.js with PostgreSQL connection
- **After**: Mongoose ODM with MongoDB Atlas connection

### 2. Models
- **Before**: SQL schema with migrations
- **After**: Mongoose schemas with validation and middleware

### 3. Queries
- **Before**: SQL queries with Knex.js query builder
- **After**: MongoDB queries with Mongoose methods and aggregation pipeline

### 4. Relationships
- **Before**: Foreign keys and SQL joins
- **After**: ObjectId references and Mongoose populate

## 🔧 Technical Implementation

### New Dependencies
```json
{
  "mongoose": "^8.0.3"
}
```

### Removed Dependencies
```json
{
  "pg": "^8.11.3",
  "knex": "^3.0.1"
}
```

### Key Files Added/Modified

#### New Files:
- `models/User.js` - User schema with password hashing
- `models/Partner.js` - Partner schema with embedded objects
- `models/Ride.js` - Ride schema with complex nested data
- `models/Review.js` - Review schema with user/ride references
- `models/Offer.js` - Offer schema with embedded restrictions
- `models/Booking.js` - Booking schema with embedded objects
- `models/About.js` - About schema for CMS content
- `models/ContactMessage.js` - Contact message schema
- `models/index.js` - Model exports
- `scripts/seed.js` - MongoDB seeding script

#### Modified Files:
- `config/database.js` - MongoDB connection setup
- `server.js` - Database connection initialization
- `middleware/auth.js` - Updated for Mongoose User model
- `routes/*.js` - All route files updated for MongoDB queries
- `package.json` - Updated dependencies and scripts
- `.env` - MongoDB connection string
- `knexfile.js` - Renamed to mongoConfig (legacy)

#### Removed Files:
- `migrations/*.js` - All SQL migration files
- `seeds/*.js` - All Knex seed files

## 🚀 Features and Improvements

### MongoDB-Specific Features Used

1. **Flexible Schema**: JSON-like documents allow for complex nested data
2. **Aggregation Pipeline**: Used for complex statistics and grouping
3. **Text Search**: Full-text search on rides and partners
4. **Indexes**: Optimized queries with compound and text indexes
5. **Validation**: Schema-level validation with Mongoose
6. **Middleware**: Pre/post hooks for password hashing and data transformation

### Performance Optimizations

1. **Indexes**: Strategic indexing on frequently queried fields
2. **Lean Queries**: Using `.lean()` for read-only operations
3. **Population**: Efficient joining of related documents
4. **Aggregation**: Complex queries using MongoDB's aggregation framework

## 📝 API Compatibility

### Maintained Compatibility
- All API endpoints remain the same
- Request/response formats unchanged
- Authentication flow identical
- Error handling consistent

### Internal Improvements
- Better data validation with Mongoose schemas
- More efficient queries with MongoDB aggregation
- Flexible document structure for future enhancements
- Built-in data transformation with Mongoose virtuals

## 🔐 Security Enhancements

1. **Schema Validation**: Mongoose schema validation prevents invalid data
2. **Password Hashing**: Automatic password hashing with pre-save middleware
3. **Data Sanitization**: Mongoose automatically handles data sanitization
4. **Connection Security**: MongoDB Atlas provides built-in security features

## 🧪 Testing and Validation

### Seed Data
The new seed script creates comprehensive test data:
- 3 Users (including admin)
- 2 Partners with full details
- 2 Rides with complex nested data
- 2 Offers with different discount types
- 2 About sections
- 2 Reviews with user/ride relationships

### Data Integrity
- All relationships maintained through ObjectId references
- Data validation ensures consistency
- Indexes optimize query performance
- Aggregation pipelines provide accurate statistics

## 🚀 Deployment Notes

### Environment Variables
Update your environment variables:
```env
# Remove these PostgreSQL variables:
# DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD

# Add MongoDB connection:
MONGODB_URI=mongodb+srv://varaprasadyoyo:2bohS1gvM7XP8yn8@cluster0.gnc7kas.mongodb.net/ecotravel_db?retryWrites=true&w=majority&appName=Cluster0
```

### Deployment Steps
1. Update environment variables
2. Install new dependencies: `npm install`
3. Seed database: `npm run seed`
4. Start application: `npm start`

### No Migration Required
Unlike SQL databases, MongoDB doesn't require migrations. The application will automatically connect to the database and create collections as needed.

## 🔍 Monitoring and Maintenance

### MongoDB Atlas Features
- Built-in monitoring and alerting
- Automatic backups
- Performance insights
- Real-time metrics
- Security scanning

### Application Monitoring
- Connection status logging
- Query performance tracking
- Error handling and logging
- Health check endpoint

## 📈 Future Enhancements

### MongoDB Advantages for Future Development
1. **Horizontal Scaling**: Easy sharding for large datasets
2. **Flexible Schema**: Easy to add new fields without migrations
3. **Geospatial Queries**: Built-in support for location-based features
4. **Real-time Analytics**: Aggregation pipeline for complex analytics
5. **Full-Text Search**: Advanced search capabilities
6. **GridFS**: File storage for images and documents

## 🎯 Success Metrics

### Migration Success Indicators
- ✅ All API endpoints functional
- ✅ Authentication working correctly
- ✅ Data relationships maintained
- ✅ Query performance optimized
- ✅ Seed data populates correctly
- ✅ Error handling consistent
- ✅ Security measures in place

### Performance Improvements
- Faster complex queries with aggregation
- Better scalability with MongoDB Atlas
- Reduced complexity in data relationships
- More flexible data modeling

---

The migration to MongoDB provides a solid foundation for the EcoTravel Connect platform with improved scalability, flexibility, and performance while maintaining full API compatibility.
