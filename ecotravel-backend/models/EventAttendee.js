const mongoose = require('mongoose')

const eventAttendeeSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['interested', 'going', 'maybe', 'not_going', 'waitlist', 'checked_in'],
    default: 'interested'
  },
  registrationData: {
    registeredAt: {
      type: Date,
      default: Date.now
    },
    source: {
      type: String,
      enum: ['direct', 'invitation', 'social_share', 'search', 'recommendation']
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    customFields: mongoose.Schema.Types.Mixed
  },
  ticketInfo: {
    ticketType: {
      type: String,
      enum: ['free', 'paid', 'early_bird', 'group', 'vip']
    },
    ticketNumber: String,
    qrCode: String,
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'failed']
    },
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment'
    },
    amountPaid: Number
  },
  preferences: {
    dietaryRestrictions: [String],
    accessibilityNeeds: [String],
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String
    },
    transportationNeeds: {
      needsRide: {
        type: Boolean,
        default: false
      },
      canProvideRide: {
        type: Boolean,
        default: false
      },
      availableSeats: Number,
      departureLocation: String
    }
  },
  attendance: {
    checkedIn: {
      type: Boolean,
      default: false
    },
    checkInTime: Date,
    checkInMethod: {
      type: String,
      enum: ['qr_code', 'manual', 'nfc', 'facial_recognition']
    },
    checkedOut: {
      type: Boolean,
      default: false
    },
    checkOutTime: Date,
    actualAttendance: {
      type: Boolean,
      default: false
    }
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    wouldRecommend: Boolean,
    submittedAt: Date
  },
  notifications: {
    emailReminders: {
      type: Boolean,
      default: true
    },
    pushNotifications: {
      type: Boolean,
      default: true
    },
    smsReminders: {
      type: Boolean,
      default: false
    }
  },
  socialSharing: {
    sharedOnSocial: {
      type: Boolean,
      default: false
    },
    platforms: [String],
    shareCount: {
      type: Number,
      default: 0
    }
  },
  waitlistPosition: Number,
  waitlistJoinedAt: Date,
  cancelledAt: Date,
  cancellationReason: String,
  refundRequested: {
    type: Boolean,
    default: false
  },
  refundProcessed: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Ensure unique attendance per user per event
eventAttendeeSchema.index({ eventId: 1, userId: 1 }, { unique: true })

// Other indexes
eventAttendeeSchema.index({ eventId: 1, status: 1 })
eventAttendeeSchema.index({ userId: 1, createdAt: -1 })
eventAttendeeSchema.index({ status: 1 })
eventAttendeeSchema.index({ 'attendance.checkedIn': 1 })
eventAttendeeSchema.index({ waitlistPosition: 1 })
eventAttendeeSchema.index({ isActive: 1 })

// Compound indexes
eventAttendeeSchema.index({ eventId: 1, status: 1, createdAt: -1 })
eventAttendeeSchema.index({ userId: 1, status: 1, createdAt: -1 })

module.exports = mongoose.model('EventAttendee', eventAttendeeSchema)
