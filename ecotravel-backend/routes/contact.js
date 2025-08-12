const express = require('express')
const { validate, schemas } = require('../middleware/validation')
const { optionalAuth } = require('../middleware/auth')
const { ContactMessage } = require('../models')

const router = express.Router()

// @route   POST /api/contact
// @desc    Submit contact form
// @access  Public
router.post('/', optionalAuth, validate(schemas.contact), async (req, res, next) => {
  try {
    const { name, email, subject, message, type = 'general' } = req.body
    const ipAddress = req.ip || req.connection.remoteAddress
    const userAgent = req.get('User-Agent')

    // Create contact message
    const contactMessage = new ContactMessage({
      name,
      email,
      subject,
      message,
      type,
      status: 'new',
      metadata: {
        ipAddress,
        userAgent
      }
    })

    await contactMessage.save()

    // In a real application, you would:
    // 1. Send email notification to admin team
    // 2. Send confirmation email to user
    // 3. Add to support ticket system
    // 4. Log the contact attempt

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully. We\'ll get back to you soon!',
      data: {
        id: contactMessage._id,
        reference: `ECO-${contactMessage._id.toString().slice(-6).toUpperCase()}`,
        estimatedResponse: getEstimatedResponseTime(type)
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/contact/types
// @desc    Get contact form types and their descriptions
// @access  Public
router.get('/types', async (req, res, next) => {
  try {
    const contactTypes = [
      {
        value: 'general',
        label: 'General Inquiry',
        description: 'General questions about our platform and services',
        estimatedResponse: '24 hours',
        icon: 'message-circle'
      },
      {
        value: 'support',
        label: 'Technical Support',
        description: 'Help with technical issues, bugs, or account problems',
        estimatedResponse: '4 hours',
        icon: 'help-circle'
      },
      {
        value: 'partnership',
        label: 'Partnership Inquiry',
        description: 'Interested in becoming a transportation partner',
        estimatedResponse: '48 hours',
        icon: 'users'
      },
      {
        value: 'feedback',
        label: 'Feedback & Suggestions',
        description: 'Share your thoughts on how we can improve',
        estimatedResponse: '24 hours',
        icon: 'mail'
      }
    ]

    res.json({
      success: true,
      data: contactTypes
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/contact/faq
// @desc    Get frequently asked questions
// @access  Public
router.get('/faq', async (req, res, next) => {
  try {
    const faqs = [
      {
        id: 1,
        category: 'booking',
        question: 'How do I book an eco-friendly ride?',
        answer: 'Simply browse our rides page, select your preferred sustainable transportation option, choose your date and time, and complete the booking process. All payments are secure and you\'ll receive instant confirmation.',
        popularity: 95
      },
      {
        id: 2,
        category: 'verification',
        question: 'Are all transportation options verified for sustainability?',
        answer: 'Yes, all our partners undergo strict environmental certification to ensure they meet our sustainability standards. We verify their eco-credentials, vehicle types, and environmental practices before listing them on our platform.',
        popularity: 88
      },
      {
        id: 3,
        category: 'partnership',
        question: 'How can I become a transportation partner?',
        answer: 'Contact us through the partnership inquiry form above. Our team will guide you through the certification process, which includes environmental verification, vehicle inspection, and compliance with our sustainability standards.',
        popularity: 76
      },
      {
        id: 4,
        category: 'carbon',
        question: 'How do carbon offset credits work?',
        answer: 'Every ride you book earns carbon offset credits based on the emissions saved compared to traditional transportation. These credits can be tracked in your account and represent your positive environmental impact.',
        popularity: 82
      },
      {
        id: 5,
        category: 'payment',
        question: 'What payment methods do you accept?',
        answer: 'We accept all major credit cards, PayPal, and digital wallets. All transactions are processed securely through our encrypted payment system.',
        popularity: 71
      },
      {
        id: 6,
        category: 'cancellation',
        question: 'What is your cancellation policy?',
        answer: 'You can cancel most bookings up to 24 hours before your ride for a full refund. Some partners may have different policies, which will be clearly stated during booking.',
        popularity: 69
      },
      {
        id: 7,
        category: 'safety',
        question: 'How do you ensure ride safety?',
        answer: 'All our partners are licensed, insured, and regularly inspected. We also have a 24/7 support system and real-time tracking for your safety and peace of mind.',
        popularity: 85
      },
      {
        id: 8,
        category: 'accessibility',
        question: 'Do you offer wheelchair accessible options?',
        answer: 'Yes, many of our partners offer wheelchair accessible vehicles. You can filter for accessibility options when searching for rides, and this information is clearly marked on each listing.',
        popularity: 64
      }
    ]

    const { category, limit = 10 } = req.query

    let filteredFaqs = faqs
    if (category) {
      filteredFaqs = faqs.filter(faq => faq.category === category)
    }

    // Sort by popularity and limit results
    filteredFaqs = filteredFaqs
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, parseInt(limit))

    // Get categories for filtering
    const categories = [...new Set(faqs.map(faq => faq.category))]
      .map(cat => ({
        value: cat,
        label: cat.charAt(0).toUpperCase() + cat.slice(1),
        count: faqs.filter(faq => faq.category === cat).length
      }))

    res.json({
      success: true,
      data: filteredFaqs,
      meta: {
        total: filteredFaqs.length,
        categories: categories,
        filters: { category: category || 'all' }
      }
    })
  } catch (error) {
    next(error)
  }
})

// @route   GET /api/contact/stats
// @desc    Get contact statistics (for admin dashboard)
// @access  Public (limited info)
router.get('/stats', async (req, res, next) => {
  try {
    // Get basic stats without sensitive information
    const totalMessages = await ContactMessage.countDocuments()

    const statusStats = await ContactMessage.aggregate([
      {
        $group: {
          _id: null,
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] } }
        }
      }
    ])

    const responseTimeStats = await ContactMessage.aggregate([
      {
        $match: { respondedAt: { $ne: null } }
      },
      {
        $project: {
          responseHours: {
            $divide: [
              { $subtract: ['$respondedAt', '$createdAt'] },
              3600000 // Convert milliseconds to hours
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          avgResponseHours: { $avg: '$responseHours' }
        }
      }
    ])

    const typeStats = await ContactMessage.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])

    const stats = statusStats[0] || { resolved: 0, pending: 0 }
    const avgResponseHours = responseTimeStats.length > 0 ? responseTimeStats[0].avgResponseHours : 0

    res.json({
      success: true,
      data: {
        totalMessages: totalMessages,
        resolved: stats.resolved,
        pending: stats.pending,
        averageResponseHours: Math.round(avgResponseHours || 0),
        messageTypes: typeStats.map(stat => ({
          type: stat._id,
          count: stat.count
        }))
      }
    })
  } catch (error) {
    next(error)
  }
})

// Helper function to get estimated response time
function getEstimatedResponseTime(type) {
  const responseTimes = {
    general: '24 hours',
    support: '4 hours',
    partnership: '48 hours',
    feedback: '24 hours'
  }
  return responseTimes[type] || '24 hours'
}

// @route   GET /api/contact/office-hours
// @desc    Get office hours and contact information
// @access  Public
router.get('/office-hours', async (req, res, next) => {
  try {
    const contactInfo = {
      officeHours: {
        weekdays: {
          days: 'Monday - Friday',
          hours: '9:00 AM - 6:00 PM PST',
          timezone: 'Pacific Standard Time'
        },
        weekends: {
          days: 'Saturday - Sunday',
          hours: 'Limited support available',
          note: 'Emergency support only'
        }
      },
      contactMethods: [
        {
          method: 'Email',
          value: 'hello@ecotravelconnect.com',
          description: 'Best for general inquiries',
          responseTime: '24 hours'
        },
        {
          method: 'Phone',
          value: '+1 (555) 123-4567',
          description: 'Business hours only',
          responseTime: 'Immediate'
        },
        {
          method: 'Emergency Support',
          value: 'support@ecotravelconnect.com',
          description: 'For urgent technical issues',
          responseTime: '4 hours'
        }
      ],
      address: {
        street: '123 Green Street',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94102',
        country: 'United States'
      },
      socialMedia: [
        {
          platform: 'Facebook',
          url: 'https://facebook.com/ecotravelconnect',
          handle: '@ecotravelconnect'
        },
        {
          platform: 'Twitter',
          url: 'https://twitter.com/ecotravelconnect',
          handle: '@ecotravelconnect'
        },
        {
          platform: 'Instagram',
          url: 'https://instagram.com/ecotravelconnect',
          handle: '@ecotravelconnect'
        },
        {
          platform: 'LinkedIn',
          url: 'https://linkedin.com/company/ecotravelconnect',
          handle: 'EcoTravel Connect'
        }
      ]
    }

    res.json({
      success: true,
      data: contactInfo
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
