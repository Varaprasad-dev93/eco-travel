import React, { useState } from 'react';
import { ArrowLeft, Plus, Calendar, MapPin, Users, Heart, MessageCircle } from 'lucide-react';

interface EventsProps {
  onNavigate: (screen: string) => void;
}

const Events: React.FC<EventsProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'joined'>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const events = [
    {
      id: 1,
      title: 'Weekend Trek to Lonavala',
      type: 'Trek',
      date: 'Dec 15, 2024',
      time: '6:00 AM',
      location: 'Lonavala, Maharashtra',
      attendees: 24,
      maxAttendees: 30,
      image: 'https://images.pexels.com/photos/2662116/pexels-photo-2662116.jpeg?auto=compress&cs=tinysrgb&w=400&h=200&dpr=2',
      description: 'Join us for an amazing trek to the beautiful hills of Lonavala. Perfect for beginners!',
      host: 'Rahul Sharma',
      isJoined: false,
      likes: 15,
      comments: 8
    },
    {
      id: 2,
      title: 'Eco-Friendly City Ride',
      type: 'BikeRide',
      date: 'Dec 18, 2024',
      time: '7:00 AM',
      location: 'Marine Drive, Mumbai',
      attendees: 12,
      maxAttendees: 20,
      image: 'https://images.pexels.com/photos/1416736/pexels-photo-1416736.jpeg?auto=compress&cs=tinysrgb&w=400&h=200&dpr=2',
      description: 'Morning bike ride along Marine Drive. Bring your own bike and helmet!',
      host: 'Priya Patel',
      isJoined: true,
      likes: 12,
      comments: 5
    },
    {
      id: 3,
      title: 'Green Travel Meetup',
      type: 'TravelMeet',
      date: 'Dec 20, 2024',
      time: '6:30 PM',
      location: 'Cafe Mocha, Bandra',
      attendees: 18,
      maxAttendees: 25,
      image: 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=400&h=200&dpr=2',
      description: 'Networking event for eco-conscious travelers. Share experiences and plan future trips!',
      host: 'Arjun Singh',
      isJoined: false,
      likes: 22,
      comments: 12
    }
  ];

  const filteredEvents = activeTab === 'all' ? events : events.filter(event => event.isJoined);

  const CreateEventForm = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Create Event</h2>
          <button 
            onClick={() => setShowCreateForm(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
              <option>Trek</option>
              <option>TravelMeet</option>
              <option>BikeRide</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input 
              type="text" 
              placeholder="Event title"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input 
                type="date" 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
              <input 
                type="time" 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input 
              type="text" 
              placeholder="Enter location"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              placeholder="Describe your event (max 200 characters)"
              maxLength={200}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent h-20 resize-none"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-700">Private Event</span>
            <button className="w-12 h-6 bg-gray-300 rounded-full relative">
              <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 transition-transform duration-200" />
            </button>
          </div>
        </div>
        
        <div className="flex space-x-3 pt-4">
          <button 
            onClick={() => setShowCreateForm(false)}
            className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            Cancel
          </button>
          <button 
            onClick={() => setShowCreateForm(false)}
            className="flex-1 py-2 px-4 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors duration-200"
          >
            Create Event
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => onNavigate('dashboard')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
            >
              <ArrowLeft className="h-6 w-6 text-gray-600" />
            </button>
            <h1 className="text-lg font-bold text-gray-900">Events</h1>
          </div>
          <button 
            onClick={() => setShowCreateForm(true)}
            className="bg-emerald-500 text-white p-2 rounded-full hover:bg-emerald-600 transition-colors duration-200"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 py-3 px-4 text-center font-medium transition-colors duration-200 ${
              activeTab === 'all' 
                ? 'text-emerald-600 border-b-2 border-emerald-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All Events
          </button>
          <button
            onClick={() => setActiveTab('joined')}
            className={`flex-1 py-3 px-4 text-center font-medium transition-colors duration-200 ${
              activeTab === 'joined' 
                ? 'text-emerald-600 border-b-2 border-emerald-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Joined Events
          </button>
        </div>
      </div>

      {/* Events List */}
      <div className="p-4 space-y-4">
        {filteredEvents.map(event => (
          <div key={event.id} className="bg-white rounded-2xl overflow-hidden shadow-sm">
            {/* Event Image */}
            <div className="relative h-48">
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3">
                <span className="bg-black/70 text-white px-2 py-1 rounded-full text-xs font-medium">
                  {event.type}
                </span>
              </div>
              <div className="absolute top-3 right-3">
                <button className="bg-white/90 p-2 rounded-full hover:bg-white transition-colors duration-200">
                  <Heart className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Event Details */}
            <div className="p-4 space-y-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{event.title}</h3>
                <p className="text-gray-600 text-sm">{event.description}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>{event.date} at {event.time}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <MapPin className="h-4 w-4" />
                  <span>{event.location}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Users className="h-4 w-4" />
                  <span>{event.attendees}/{event.maxAttendees} attending</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center space-x-4">
                  <button className="flex items-center space-x-1 text-gray-600 hover:text-red-500 transition-colors duration-200">
                    <Heart className="h-4 w-4" />
                    <span className="text-sm">{event.likes}</span>
                  </button>
                  <button className="flex items-center space-x-1 text-gray-600 hover:text-blue-500 transition-colors duration-200">
                    <MessageCircle className="h-4 w-4" />
                    <span className="text-sm">{event.comments}</span>
                  </button>
                </div>
                
                <button
                  className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    event.isJoined
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      : 'bg-emerald-500 text-white hover:bg-emerald-600'
                  }`}
                >
                  {event.isJoined ? 'Joined' : 'Join Event'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Event Form Modal */}
      {showCreateForm && <CreateEventForm />}
    </div>
  );
};

export default Events;