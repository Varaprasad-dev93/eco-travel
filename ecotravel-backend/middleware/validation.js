const Joi = require('joi')

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false })
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
      
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      })
    }
    
    next()
  }
}

const schemas = {
  register: Joi.object({
    name: Joi.string()
      .min(2)
      .max(50)
      .required()
      .messages({
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot exceed 50 characters',
        'any.required': 'Name is required'
      }),
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(8)
      .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)'))
      .required()
      .messages({
        'string.min': 'Password must be at least 8 characters long',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        'any.required': 'Password is required'
      })
  }),

  // User login
  login: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  }),

  contact: Joi.object({
    name: Joi.string()
      .min(2)
      .max(50)
      .required()
      .messages({
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot exceed 50 characters',
        'any.required': 'Name is required'
      }),
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    subject: Joi.string()
      .min(5)
      .max(100)
      .required()
      .messages({
        'string.min': 'Subject must be at least 5 characters long',
        'string.max': 'Subject cannot exceed 100 characters',
        'any.required': 'Subject is required'
      }),
    message: Joi.string()
      .min(10)
      .max(1000)
      .required()
      .messages({
        'string.min': 'Message must be at least 10 characters long',
        'string.max': 'Message cannot exceed 1000 characters',
        'any.required': 'Message is required'
      }),
    type: Joi.string()
      .valid('general', 'support', 'partnership', 'feedback')
      .default('general')
  }),

  review: Joi.object({
    rideId: Joi.number()
      .integer()
      .positive()
      .required()
      .messages({
        'number.base': 'Ride ID must be a number',
        'number.integer': 'Ride ID must be an integer',
        'number.positive': 'Ride ID must be positive',
        'any.required': 'Ride ID is required'
      }),
    rating: Joi.number()
      .integer()
      .min(1)
      .max(5)
      .required()
      .messages({
        'number.base': 'Rating must be a number',
        'number.integer': 'Rating must be an integer',
        'number.min': 'Rating must be at least 1',
        'number.max': 'Rating cannot exceed 5',
        'any.required': 'Rating is required'
      }),
    comment: Joi.string()
      .min(10)
      .max(500)
      .required()
      .messages({
        'string.min': 'Comment must be at least 10 characters long',
        'string.max': 'Comment cannot exceed 500 characters',
        'any.required': 'Comment is required'
      })
  }),

  booking: Joi.object({
    rideId: Joi.number()
      .integer()
      .positive()
      .required(),
    passengers: Joi.number()
      .integer()
      .min(1)
      .max(10)
      .required(),
    date: Joi.date()
      .min('now')
      .required()
      .messages({
        'date.min': 'Booking date cannot be in the past'
      }),
    specialRequests: Joi.string()
      .max(200)
      .allow('')
  })
}

module.exports = {
  validate,
  schemas
}
