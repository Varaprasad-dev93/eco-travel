const mongoose = require('mongoose')

const aboutSchema = new mongoose.Schema({
  section: {
    type: String,
    required: true,
    unique: true,
    enum: ['mission', 'vision', 'impact', 'team', 'history', 'values'],
    maxlength: 50
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  content: {
    type: mongoose.Schema.Types.Mixed
  },
  imageUrl: {
    type: String,
    maxlength: 500
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

aboutSchema.index({ sortOrder: 1 })
aboutSchema.index({ isActive: 1 })

module.exports = mongoose.model('About', aboutSchema)
