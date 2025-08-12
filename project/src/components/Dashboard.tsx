import React from 'react';
import { User, Menu, Star, MapPin, Calendar, Leaf, MessageCircle } from 'lucide-react';

interface DashboardProps {
  user: any;
  onNavigate: (screen: string, data?: any) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate }) => {
  const nearbyMatches = [
    {
      id: 1,
      name: 'Rahul Sharma',
      photo: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2',
      distance: 250,
      eta: 8,
      matchPercent: 94,
      route: 'Andheri → BKC',
      rating: 4.9
    },
    {
      id: 2,
      name: 'Priya Patel',
      photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2',
      distance: 400,
      eta: 12,
      matchPercent: 87,
      route: 'Powai → Lower Parel',
      rating: 4.7
    }
  ];

  const ecoTips = [
    "Save 200g CO₂ by sharing rides 3x/week",
    "Carpooling reduces traffic by 40% in peak hours",
    "Every shared ride saves ₹120 on average",
    "Join events to meet eco-conscious travelers"
  ];

  const upcomingEvents = [
    {
      id: 1,
      title: 'Weekend Trek to Lonavala',
      date: 'Dec 15, 2024',
      attendees: 24,
      image: 'https://images.pexels.com/photos/2662116/pexels-photo-2662116.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&dpr=2'
    },
    {
      id: 2,
      title: 'Eco-Friendly City Ride',
      date: 'Dec 18, 2024',
      attendees: 12,
      image: 'https://images.pexels.com/photos/1416736/pexels-photo-1416736.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&dpr=2'
    }
  ];

  const [currentTipIndex, setCurrentTipIndex] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % ecoTips.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-24"> {/* Extra bottom padding for fixed nav */}
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img
              src={user?.photo}
              alt={user?.name}
              className="w-10 h-10 rounded-full"
            />
            <div>
              <h1 className="font-semibold text-gray-900">Good morning, {user?.name?.split(' ')[0]}</h1>
              <p className="text-sm text-gray-500">{user?.location}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1 bg-emerald-50 px-3 py-1 rounded-full">
              <Leaf className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-semibold text-emerald-700">{user?.ecoScore}</span>
            </div>
            <button
              onClick={() => onNavigate('profile')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
            >
              <Menu className="h-6 w-6 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Nearby Matches Card */}
        <div className="bg-white rounded-2xl p-6 shadow hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Nearby Matches</h2>
            <button className="text-emerald-600 font-medium text-sm hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {nearbyMatches.map(match => (
              <div key={match.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                <img
                  src={match.photo}
                  alt={match.name}
                  className="w-12 h-12 rounded-full"
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-gray-900">{match.name}</h3>
                    <div className="flex items-center space-x-1">
                      <Star className="h-3 w-3 text-yellow-400 fill-current" />
                      <span className="text-xs text-gray-600">{match.rating}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{match.route}</p>
                  <div className="flex items-center space-x-3 mt-1 text-xs">
                    <span className="text-gray-500">{match.distance}m away</span>
                    <span className="text-gray-500">{match.eta} min ETA</span>
                    <span className="text-emerald-600 font-semibold">{match.matchPercent}% match</span>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('ride-match', match)}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition"
                >
                  Connect
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* EcoTips Carousel */}
        <div className="bg-gradient-to-r from-emerald-400 to-teal-500 rounded-2xl p-6 text-white shadow hover:shadow-md transition">
          <div className="flex items-center space-x-2 mb-3">
            <Leaf className="h-5 w-5" />
            <h2 className="font-bold">Eco Tip</h2>
          </div>
          <p className="text-lg font-medium">{ecoTips[currentTipIndex]}</p>
          <div className="flex space-x-2 mt-4">
            {ecoTips.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                  index === currentTipIndex ? 'bg-white' : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => onNavigate('ride-match')}
            className="bg-white p-4 rounded-xl shadow hover:shadow-md flex items-center space-x-3 transition"
          >
            <div className="bg-blue-100 p-2 rounded-lg">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Find Ride</h3>
              <p className="text-sm text-gray-600">Match now</p>
            </div>
          </button>
          <button
            onClick={() => onNavigate('events')}
            className="bg-white p-4 rounded-xl shadow hover:shadow-md flex items-center space-x-3 transition"
          >
            <div className="bg-purple-100 p-2 rounded-lg">
              <Calendar className="h-5 w-5 text-purple-600" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Events</h3>
              <p className="text-sm text-gray-600">Join now</p>
            </div>
          </button>
        </div>

        {/* Events Module */}
        <div className="bg-white rounded-2xl p-6 shadow hover:shadow-md transition">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Upcoming Events</h2>
            <button
              onClick={() => onNavigate('events')}
              className="text-emerald-600 font-medium text-sm hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-4">
            {upcomingEvents.map(event => (
              <div key={event.id} className="flex items-center space-x-4">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-16 h-16 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{event.title}</h3>
                  <p className="text-sm text-gray-600">{event.date}</p>
                  <p className="text-sm text-emerald-600">{event.attendees} attending</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fixed Bottom Navigation */}
      <div className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-lg border-t border-gray-200 shadow-lg">
        <div className="flex justify-around py-2">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex flex-col items-center text-emerald-600"
          >
            <div className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-emerald-100 transition">
              <div className="w-3 h-3 bg-emerald-600 rounded-full"></div>
            </div>
            <span className="text-xs font-medium">Home</span>
          </button>
          <button
            onClick={() => onNavigate('ride-match')}
            className="flex flex-col items-center text-gray-500 hover:text-emerald-600 transition"
          >
            <MapPin className="h-6 w-6" />
            <span className="text-xs">Rides</span>
          </button>
          <button
            onClick={() => onNavigate('chat')}
            className="flex flex-col items-center text-gray-500 hover:text-emerald-600 transition"
          >
            <MessageCircle className="h-6 w-6" />
            <span className="text-xs">Chat</span>
          </button>
          <button
            onClick={() => onNavigate('eco-dashboard')}
            className="flex flex-col items-center text-gray-500 hover:text-emerald-600 transition"
          >
            <Leaf className="h-6 w-6" />
            <span className="text-xs">Eco</span>
          </button>
          <button
            onClick={() => onNavigate('profile')}
            className="flex flex-col items-center text-gray-500 hover:text-emerald-600 transition"
          >
            <User className="h-6 w-6" />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
