const User = require('./User')
const Partner = require('./Partner')
const Ride = require('./Ride')
const Review = require('./Review')
const Offer = require('./Offer')
const Booking = require('./Booking')
const About = require('./About')
const ContactMessage = require('./ContactMessage')

// New models
const Profile = require('./Profile')
const RideRequest = require('./RideRequest')
const Chat = require('./Chat')
const Message = require('./Message')
const EcoStats = require('./EcoStats')
const Friend = require('./Friend')
const Payment = require('./Payment')
const Notification = require('./Notification')
const Badge = require('./Badge')
const Post = require('./Post')
const PostComment = require('./PostComment')
const PostLike = require('./PostLike')
const Event = require('./Event')
const EventAttendee = require('./EventAttendee')
const Place = require('./Place')
const SavedPlace = require('./SavedPlace')
const Community = require('./Community')
const CommunityMember = require('./CommunityMember')
const CommunityPost = require('./CommunityPost')

module.exports = {
  // Original models
  User,
  Partner,
  Ride,
  Review,
  Offer,
  Booking,
  About,
  ContactMessage,

  // New models
  Profile,
  RideRequest,
  Chat,
  Message,
  EcoStats,
  Friend,
  Payment,
  Notification,
  Badge,
  Post,
  PostComment,
  PostLike,
  Event,
  EventAttendee,
  Place,
  SavedPlace,
  Community,
  CommunityMember,
  CommunityPost
}
