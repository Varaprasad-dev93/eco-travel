import React from 'react';
import {
  ArrowLeft, Edit, Star, Calendar, MessageCircle, Heart, Share2, Users, Award
} from 'lucide-react';

interface ProfileProps {
  user: any;
  onNavigate: (screen: string) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onNavigate }) => {
  const badges = [
    { id: 1, name: 'Green Commuter', description: '1000km shared', icon: '🌱', progress: 100 },
    { id: 2, name: 'Eco Warrior', description: '500kg CO₂ saved', icon: '🏆', progress: 100 },
    { id: 3, name: 'Social Butterfly', description: '50 connections made', icon: '🦋', progress: 85 },
    { id: 4, name: 'Event Host', description: '10 events created', icon: '🎉', progress: 70 }
  ];

  const pastRides = [
    { date: 'Dec 12, 2024', route: 'Andheri → BKC', partners: ['Rahul', 'Priya'], rating: 5 },
    { date: 'Dec 10, 2024', route: 'Powai → Fort', partners: ['Arjun'], rating: 4 },
    { date: 'Dec 8, 2024', route: 'Goregaon → Nariman Point', partners: ['Sneha', 'Rohan'], rating: 5 }
  ];

  const timelinePosts = [
    {
      id: 1,
      text: "Great ride to work today! Saved ₹150 and met awesome co-travelers 🚗💚",
      image: 'https://images.pexels.com/photos/1416736/pexels-photo-1416736.jpeg?auto=compress&cs=tinysrgb&w=400&h=250&dpr=2',
      likes: 24,
      comments: 5,
      time: '2 hours ago'
    },
    {
      id: 2,
      text: "Weekend trek to Lonavala was amazing! Thanks EcoTravel for connecting us 🏔️",
      image: 'https://images.pexels.com/photos/2662116/pexels-photo-2662116.jpeg?auto=compress&cs=tinysrgb&w=400&h=250&dpr=2',
      likes: 18,
      comments: 8,
      time: '1 day ago'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <button
          onClick={() => onNavigate('dashboard')}
          className="p-2 hover:bg-gray-100 rounded-full transition"
        >
          <ArrowLeft className="h-6 w-6 text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Profile</h1>
        <button className="p-2 hover:bg-gray-100 rounded-full transition">
          <Edit className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      {/* Banner */}
      <div className="relative">
        <div className="h-36 bg-gradient-to-r from-emerald-400 to-teal-500"></div>
        <div className="absolute bottom-0 left-6 transform translate-y-1/2">
          <img
            src={user?.photo}
            alt={user?.name}
            className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
          />
        </div>
      </div>

      {/* Profile Info */}
      <div className="pt-16 px-6 text-center">
        <h2 className="text-2xl font-bold">{user?.name}</h2>
        <p className="text-gray-600">{user?.location}</p>
        <div className="flex justify-center space-x-4 mt-4">
          <button className="bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition">Follow</button>
          <button className="border px-4 py-2 rounded-lg hover:bg-gray-100 transition">Message</button>
          <button className="border px-4 py-2 rounded-lg hover:bg-gray-100 transition">
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 px-6 mt-6">
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <Award className="h-6 w-6 mx-auto text-emerald-500" />
          <div className="text-xl font-bold">{user?.ecoPoints}</div>
          <p className="text-sm text-gray-600">EcoPoints</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <Users className="h-6 w-6 mx-auto text-blue-500" />
          <div className="text-xl font-bold">43</div>
          <p className="text-sm text-gray-600">Friends</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <Star className="h-6 w-6 mx-auto text-yellow-400 fill-current" />
          <div className="text-xl font-bold">{user?.rating}</div>
          <p className="text-sm text-gray-600">Rating</p>
        </div>
      </div>

      {/* Achievements */}
      <div className="mt-6 bg-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-bold mb-4">Achievements</h3>
        <div className="grid grid-cols-2 gap-4">
          {badges.map(badge => (
            <div key={badge.id} className="bg-gray-50 rounded-xl p-4 hover:shadow-md transition">
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-2xl">{badge.icon}</span>
                <div>
                  <h4 className="font-semibold text-sm">{badge.name}</h4>
                  <p className="text-xs text-gray-600">{badge.description}</p>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${badge.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Past Rides */}
      <div className="mt-6 bg-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-bold mb-4">Recent Rides</h3>
        <div className="space-y-3">
          {pastRides.map((ride, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:shadow-sm transition">
              <div>
                <p className="text-sm text-gray-500">{ride.date}</p>
                <p className="font-semibold">{ride.route}</p>
                <p className="text-sm text-gray-600">With: {ride.partners.join(', ')}</p>
              </div>
              <div className="flex">
                {[...Array(ride.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-6 bg-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-bold mb-4">Timeline</h3>
        <div className="space-y-6">
          {timelinePosts.map(post => (
            <div key={post.id} className="bg-gray-50 rounded-xl p-4 hover:shadow-md transition">
              <p className="text-gray-900">{post.text}</p>
              {post.image && (
                <img
                  src={post.image}
                  alt="Post image"
                  className="w-full h-48 object-cover rounded-xl mt-3"
                />
              )}
              <div className="flex items-center justify-between mt-3 text-gray-600">
                <p className="text-sm">{post.time}</p>
                <div className="flex space-x-4">
                  <button className="flex items-center space-x-1 hover:text-red-500 transition">
                    <Heart className="h-5 w-5" />
                    <span>{post.likes}</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-500 transition">
                    <MessageCircle className="h-5 w-5" />
                    <span>{post.comments}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="h-20"></div>
    </div>
  );
};

export default Profile;
