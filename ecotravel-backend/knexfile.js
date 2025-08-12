require('dotenv').config()

const mongoConfig = {
  development: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ecotravel_db',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },

  staging: {
    uri: process.env.MONGODB_URI,
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },

  production: {
    uri: process.env.MONGODB_URI,
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  }
}

module.exports = mongoConfig
