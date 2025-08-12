# EcoTravel Connect

A complete full-stack application for sustainable transportation booking, built with React, Node.js, and PostgreSQL.

## 🌱 About

EcoTravel Connect is a platform that connects eco-conscious travelers with verified sustainable transportation options. From electric vehicles to bike sharing, solar-powered shuttles to hybrid rideshares, we make it easy to travel responsibly while reducing your carbon footprint.

## ✨ Features

### Frontend (React + Vite + Tailwind CSS)
- **Rich Animations**: Framer Motion powered animations throughout the UI
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Modern UI Components**: Reusable components with accessibility features
- **Real-time Data**: Dynamic content fetching from backend API
- **SEO Optimized**: Meta tags and semantic HTML structure

### Backend (Node.js + Express + MongoDB)
- **RESTful API**: Complete API with proper error handling
- **Authentication**: JWT-based auth with social login stubs
- **Database**: MongoDB with Mongoose ODM and seed scripts
- **Security**: Helmet.js, rate limiting, input validation
- **Documentation**: Comprehensive API documentation

### Key Functionality
- 🚗 Browse and book eco-friendly rides
- ⭐ Review and rating system
- 🎟️ Promotional offers and discounts
- 🤝 Partner network management
- 📊 Carbon offset tracking
- 👤 User profiles and preferences
- 📱 Contact and support system

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ecotravel-connect
```

### 2. Setup Backend
```bash
cd ecotravel-backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your database credentials and JWT secret

# Seed database with sample data
npm run seed

# Start development server
npm run dev
```

### 3. Setup Frontend
```bash
cd ecotravel-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## 📁 Project Structure

```
ecotravel-connect/
├── ecotravel-frontend/          # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/              # Page components
│   │   ├── hooks/              # Custom React hooks
│   │   └── index.css           # Global styles
│   ├── public/                 # Static assets
│   └── package.json
│
├── ecotravel-backend/           # Node.js backend
│   ├── routes/                 # API route handlers
│   ├── middleware/             # Custom middleware
│   ├── migrations/             # Database migrations
│   ├── seeds/                  # Database seed files
│   ├── config/                 # Configuration files
│   └── server.js              # Main server file
│
└── README.md                   # This file
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster0.gnc7kas.mongodb.net/ecotravel_db?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

#### Frontend (optional .env)
```env
VITE_API_URL=http://localhost:5000
```

## 📊 Database Schema

The application uses MongoDB with the following main collections:
- `users` - User accounts and profiles
- `partners` - Transportation service providers
- `rides` - Available transportation options
- `bookings` - User ride bookings
- `reviews` - User reviews and ratings
- `offers` - Promotional offers and discounts
- `about` - CMS content for about pages
- `contactmessages` - Contact form submissions

## 🔐 Authentication

The application uses JWT-based authentication with the following endpoints:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password

Social login stubs are included for Facebook and Instagram integration.

## 🛠️ API Endpoints

### Rides
- `GET /api/rides/popular` - Get popular rides
- `GET /api/rides` - Get all rides with filtering
- `GET /api/rides/:id` - Get single ride details

### Reviews
- `GET /api/reviews/latest` - Get latest reviews
- `GET /api/reviews/ride/:rideId` - Get reviews for a ride
- `POST /api/reviews` - Create a review (auth required)

### Offers
- `GET /api/offers` - Get active offers
- `GET /api/offers/:code` - Validate offer code
- `POST /api/offers/:code/apply` - Apply offer discount

### Partners
- `GET /api/partners` - Get all partners
- `GET /api/partners/:slug` - Get partner details
- `GET /api/partners/search` - Search partners

### About & Contact
- `GET /api/about` - Get about page content
- `POST /api/contact` - Submit contact form
- `GET /api/contact/faq` - Get FAQ items

## 🎨 Frontend Components

### Animated Components (Framer Motion)
- **Header**: Slide-down animation with burger menu
- **Hero**: Staggered text animations with floating elements
- **PopularRides**: Cards animate into view on scroll
- **About**: 3D hover effects and slide animations
- **Reviews**: Carousel with smooth transitions
- **Offers**: Zoom effects and gradient animations
- **Partners**: Logo animations with stagger effects
- **Footer**: Fade-in animations on scroll

### Key Features
- Responsive design (mobile-first)
- Accessibility features (ARIA labels, semantic HTML)
- SEO optimization (meta tags, structured data)
- Loading states and error handling
- Form validation and user feedback

## 🧪 Testing

### Backend Testing
```bash
cd ecotravel-backend
npm test
```

### Frontend Testing
```bash
cd ecotravel-frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB database (Atlas or self-hosted)
2. Configure environment variables
3. Run seeds: `npm run seed`
4. Start server: `npm start`

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables for production API URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, email hello@ecotravelconnect.com or create an issue in the repository.

## 🌟 Acknowledgments

- Built with React, Node.js, and PostgreSQL
- UI animations powered by Framer Motion
- Styling with Tailwind CSS
- Icons from Lucide React
- Images from Unsplash

---

**EcoTravel Connect** - Making sustainable transportation accessible to everyone. 🌍

---

## 🔄 MongoDB Migration Notes

This application has been updated to use MongoDB instead of PostgreSQL:

### Key Changes:
- **Database**: Switched from PostgreSQL to MongoDB Atlas
- **ODM**: Using Mongoose instead of Knex.js
- **Models**: Created Mongoose schemas with proper validation and indexes
- **Seeding**: New seed script that populates MongoDB with sample data
- **Connection**: MongoDB connection string configured in environment variables

### MongoDB Features Used:
- **Mongoose ODM**: For schema definition and validation
- **Aggregation Pipeline**: For complex queries and statistics
- **Text Search**: Full-text search on rides and partners
- **Indexes**: Optimized queries with proper indexing
- **Population**: Mongoose populate for joining related documents

### Connection String:
The application is configured to use the provided MongoDB Atlas connection string:
```
mongodb+srv://varaprasadyoyo:2bohS1gvM7XP8yn8@cluster0.gnc7kas.mongodb.net/ecotravel_db?retryWrites=true&w=majority&appName=Cluster0
```

All API endpoints remain the same - only the underlying database implementation has changed.
