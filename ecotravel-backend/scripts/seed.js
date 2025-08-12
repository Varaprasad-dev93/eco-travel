require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

// Import models
const {
  User,
  Partner,
  Ride,
  Review,
  Offer,
  About
} = require('../models')

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecotravel_db'
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log('✅ MongoDB connected for seeding')
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message)
    process.exit(1)
  }
}

const clearDatabase = async () => {
  console.log('🗑️  Clearing existing data...')
  await User.deleteMany({})
  await Partner.deleteMany({})
  await Ride.deleteMany({})
  await Review.deleteMany({})
  await Offer.deleteMany({})
  await About.deleteMany({})
  console.log('✅ Database cleared')
}

const seedUsers = async () => {
  console.log('👥 Seeding users...')
  
  const hashedPassword = await bcrypt.hash('password123', 12)
  const hashedAdminPassword = await bcrypt.hash('admin123', 12)
  
  const users = [
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedPassword,
      role: 'user',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      phone: '+1-555-0201',
      location: 'San Francisco, CA',
      bio: 'Environmental enthusiast who loves sustainable travel.',
      emailVerified: true,
      carbonOffsetCredits: 150,
      preferences: {
        notifications: true,
        newsletter: true,
        preferredTransport: ['electric', 'bike'],
        language: 'en'
      },
      isActive: true,
      lastLogin: new Date()
    },
    {
      name: 'Sarah Johnson',
      email: 'sarah@example.com',
      password: hashedPassword,
      role: 'user',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
      phone: '+1-555-0202',
      location: 'Portland, OR',
      bio: 'Sustainable living advocate and frequent eco-traveler.',
      emailVerified: true,
      carbonOffsetCredits: 230,
      preferences: {
        notifications: true,
        newsletter: true,
        preferredTransport: ['bike', 'solar'],
        language: 'en'
      },
      isActive: true,
      lastLogin: new Date()
    },
    {
      name: 'Admin User',
      email: 'admin@ecotravelconnect.com',
      password: hashedAdminPassword,
      role: 'admin',
      avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&crop=face',
      phone: '+1-555-0100',
      location: 'San Francisco, CA',
      bio: 'EcoTravel Connect administrator.',
      emailVerified: true,
      carbonOffsetCredits: 500,
      preferences: {
        notifications: true,
        newsletter: true,
        preferredTransport: ['electric', 'bike', 'solar'],
        language: 'en'
      },
      isActive: true,
      lastLogin: new Date()
    }
  ]
  
  const createdUsers = await User.insertMany(users)
  console.log(`✅ Created ${createdUsers.length} users`)
  return createdUsers
}

const seedPartners = async () => {
  console.log('🤝 Seeding partners...')
  
  const partners = [
    {
      name: 'EcoRide',
      slug: 'ecoride',
      description: 'Leading electric vehicle sharing platform committed to zero-emission transportation.',
      logoUrl: 'https://via.placeholder.com/120x60/22c55e/ffffff?text=EcoRide',
      website: 'https://ecoride.com',
      email: 'contact@ecoride.com',
      phone: '+1-555-0101',
      address: '123 Green Street',
      city: 'San Francisco',
      country: 'USA',
      coordinates: {
        latitude: 37.7749,
        longitude: -122.4194
      },
      certification: {
        type: 'carbon_neutral',
        body: 'Green Transport Alliance',
        date: new Date('2023-01-15'),
        expires: new Date('2025-01-15')
      },
      ecoScore: 95,
      services: ['vehicle_sharing', 'city_tours', 'airport_transfer'],
      vehicleTypes: ['electric_car', 'electric_van'],
      isVerified: true,
      isActive: true,
      stats: {
        totalRides: 1250,
        averageRating: 4.8,
        totalReviews: 124
      }
    },
    {
      name: 'GreenWheels',
      slug: 'greenwheels',
      description: 'Sustainable bike sharing network with electric and traditional bikes.',
      logoUrl: 'https://via.placeholder.com/120x60/16a34a/ffffff?text=GreenWheels',
      website: 'https://greenwheels.com',
      email: 'hello@greenwheels.com',
      phone: '+1-555-0102',
      address: '456 Eco Avenue',
      city: 'Portland',
      country: 'USA',
      coordinates: {
        latitude: 45.5152,
        longitude: -122.6784
      },
      certification: {
        type: 'eco_certified',
        body: 'Sustainable Mobility Council',
        date: new Date('2023-03-20'),
        expires: new Date('2025-03-20')
      },
      ecoScore: 98,
      services: ['bike_sharing', 'guided_tours', 'delivery'],
      vehicleTypes: ['electric_bike', 'traditional_bike'],
      isVerified: true,
      isActive: true,
      stats: {
        totalRides: 890,
        averageRating: 4.9,
        totalReviews: 89
      }
    }
  ]
  
  const createdPartners = await Partner.insertMany(partners)
  console.log(`✅ Created ${createdPartners.length} partners`)
  return createdPartners
}

const seedRides = async (partners) => {
  console.log('🚗 Seeding rides...')
  
  const rides = [
    {
      partnerId: partners[0]._id,
      title: 'Electric City Tour',
      slug: 'electric-city-tour',
      description: 'Explore the city center with our eco-friendly electric vehicles. Perfect for sightseeing while reducing your carbon footprint.',
      type: 'electric',
      category: 'tour',
      price: {
        amount: 25.00,
        currency: 'USD'
      },
      duration: '2 hours',
      capacity: 4,
      location: {
        name: 'Downtown',
        pickup: {
          address: 'Union Square',
          coordinates: {
            latitude: 37.7880,
            longitude: -122.4074
          }
        },
        dropoff: {
          address: 'Union Square',
          coordinates: {
            latitude: 37.7880,
            longitude: -122.4074
          }
        }
      },
      ecoScore: 95,
      carbonOffset: 2.5,
      features: ['air_conditioning', 'wifi', 'audio_guide', 'charging_ports'],
      images: ['https://images.unsplash.com/photo-1593941707882-a5bac6861d75?w=400&h=250&fit=crop'],
      vehicle: {
        type: 'Electric Car',
        fuelType: 'electric'
      },
      accessibility: {
        wheelchairAccessible: true,
        petFriendly: false
      },
      availability: {
        days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
        times: ['09:00', '11:00', '13:00', '15:00', '17:00']
      },
      stats: {
        averageRating: 4.8,
        totalReviews: 124,
        totalBookings: 1250
      },
      isFeatured: true,
      isActive: true
    },
    {
      partnerId: partners[1]._id,
      title: 'Bike Share Adventure',
      slug: 'bike-share-adventure',
      description: 'Discover hidden gems on our premium electric bikes. Great exercise and zero emissions!',
      type: 'bike',
      category: 'sharing',
      price: {
        amount: 15.00,
        currency: 'USD'
      },
      duration: '3 hours',
      capacity: 2,
      location: {
        name: 'Park District',
        pickup: {
          address: 'Central Park Entrance',
          coordinates: {
            latitude: 45.5152,
            longitude: -122.6784
          }
        },
        dropoff: {
          address: 'Various bike stations'
        }
      },
      ecoScore: 98,
      carbonOffset: 1.2,
      features: ['helmet_included', 'gps_tracking', 'mobile_app', 'multiple_stations'],
      images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=250&fit=crop'],
      vehicle: {
        type: 'Electric Bike',
        fuelType: 'electric'
      },
      accessibility: {
        wheelchairAccessible: false,
        petFriendly: true
      },
      availability: {
        days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
        times: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00']
      },
      stats: {
        averageRating: 4.9,
        totalReviews: 89,
        totalBookings: 890
      },
      isFeatured: true,
      isActive: true
    }
  ]
  
  const createdRides = await Ride.insertMany(rides)
  console.log(`✅ Created ${createdRides.length} rides`)
  return createdRides
}

const seedOffers = async () => {
  console.log('🎟️  Seeding offers...')
  
  const offers = [
    {
      title: 'First Ride Free',
      slug: 'first-ride-free',
      description: 'New users get their first eco-ride completely free. Start your sustainable journey today!',
      discount: {
        type: 'percentage',
        value: 100.00,
        unit: 'percent'
      },
      code: 'WELCOME100',
      usage: {
        limit: 1000,
        count: 245,
        userLimit: 1
      },
      restrictions: {
        minimumAmount: 0.00,
        maximumDiscount: 50.00
      },
      validity: {
        from: new Date('2024-01-01'),
        until: new Date('2024-12-31')
      },
      targetAudience: 'new_users',
      isFeatured: true,
      isActive: true,
      termsConditions: 'Valid for new users only. One use per customer. Cannot be combined with other offers.'
    },
    {
      title: 'Weekend Warrior',
      slug: 'weekend-warrior',
      description: 'Save 25% on all weekend rides. Perfect for your eco-friendly weekend adventures.',
      discount: {
        type: 'percentage',
        value: 25.00,
        unit: 'percent'
      },
      code: 'WEEKEND25',
      usage: {
        count: 156,
        userLimit: 5
      },
      restrictions: {
        minimumAmount: 10.00,
        maximumDiscount: 20.00
      },
      validity: {
        from: new Date('2024-01-01'),
        until: new Date('2024-12-31')
      },
      targetAudience: 'all',
      isFeatured: true,
      isActive: true,
      termsConditions: 'Valid on weekends only (Saturday and Sunday). Maximum 5 uses per user.'
    }
  ]
  
  const createdOffers = await Offer.insertMany(offers)
  console.log(`✅ Created ${createdOffers.length} offers`)
  return createdOffers
}

const seedAbout = async () => {
  console.log('📄 Seeding about sections...')
  
  const aboutSections = [
    {
      section: 'mission',
      title: 'Our Mission',
      description: 'To make sustainable transportation accessible, affordable, and enjoyable for everyone. We connect eco-conscious travelers with verified green transportation options, creating a global network that reduces carbon emissions while enhancing travel experiences.',
      content: {
        goals: [
          'Reduce global transportation emissions by 50% by 2030',
          'Connect 1 million eco-conscious travelers worldwide',
          'Partner with 1000+ sustainable transportation providers',
          'Offset 10 million kg of CO2 through our platform'
        ],
        values: [
          'Environmental responsibility',
          'Community-driven innovation',
          'Transparency and trust',
          'Accessibility for all'
        ]
      },
      imageUrl: 'https://images.unsplash.com/photo-1569163139394-de4e4f43e4e3?w=800&h=600&fit=crop',
      sortOrder: 1,
      isActive: true
    },
    {
      section: 'impact',
      title: 'Our Impact',
      description: 'Since our founding, EcoTravel Connect has facilitated over 50,000 sustainable rides, helping travelers reduce their carbon footprint by more than 2.5 million kg of CO2 emissions.',
      content: {
        metrics: {
          totalRides: 50000,
          co2Saved: 2500000,
          citiesServed: 200,
          partners: 150,
          users: 50000,
          satisfactionRate: 98
        },
        achievements: [
          'Winner of Green Tech Innovation Award 2023',
          'Certified B-Corporation',
          'Carbon Neutral Platform Certification',
          'UN Sustainable Development Goals Partner'
        ]
      },
      imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&h=600&fit=crop',
      sortOrder: 3,
      isActive: true
    }
  ]
  
  const createdAbout = await About.insertMany(aboutSections)
  console.log(`✅ Created ${createdAbout.length} about sections`)
  return createdAbout
}

const seedReviews = async (users, rides, partners) => {
  console.log('⭐ Seeding reviews...')
  
  const reviews = [
    {
      userId: users[0]._id,
      rideId: rides[0]._id,
      partnerId: partners[0]._id,
      rating: 5,
      title: 'Amazing eco-friendly experience!',
      comment: 'The electric city tour was fantastic! Not only did we see all the major attractions, but we also felt good about reducing our carbon footprint. The guide was knowledgeable and the vehicle was comfortable. Highly recommend!',
      verifiedBooking: true,
      votes: {
        helpful: 12,
        total: 14
      },
      isFeatured: true,
      isApproved: true,
      rideDate: new Date('2024-01-10')
    },
    {
      userId: users[1]._id,
      rideId: rides[1]._id,
      partnerId: partners[1]._id,
      rating: 5,
      title: 'Perfect bike sharing experience',
      comment: 'The electric bikes were in excellent condition and the app made it so easy to find and unlock them. Great way to explore the city while staying eco-friendly. Will definitely use again!',
      verifiedBooking: true,
      votes: {
        helpful: 8,
        total: 9
      },
      isFeatured: true,
      isApproved: true,
      rideDate: new Date('2024-01-08')
    }
  ]
  
  const createdReviews = await Review.insertMany(reviews)
  console.log(`✅ Created ${createdReviews.length} reviews`)
  return createdReviews
}

const seedDatabase = async () => {
  try {
    await connectDB()
    await clearDatabase()
    
    const users = await seedUsers()
    const partners = await seedPartners()
    const rides = await seedRides(partners)
    const offers = await seedOffers()
    const about = await seedAbout()
    const reviews = await seedReviews(users, rides, partners)
    
    console.log('\n🎉 Database seeding completed successfully!')
    console.log(`📊 Summary:`)
    console.log(`   - Users: ${users.length}`)
    console.log(`   - Partners: ${partners.length}`)
    console.log(`   - Rides: ${rides.length}`)
    console.log(`   - Offers: ${offers.length}`)
    console.log(`   - About sections: ${about.length}`)
    console.log(`   - Reviews: ${reviews.length}`)
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

// Run seeding
seedDatabase()
