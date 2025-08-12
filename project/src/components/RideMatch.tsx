import React, { useState } from 'react';
import { ArrowLeft, Star, MapPin, MessageCircle, Phone, Shield } from 'lucide-react';

interface RideMatchProps {
  ride?: any;
  onNavigate: (screen: string) => void;
}

const RideMatch: React.FC<RideMatchProps> = ({ ride, onNavigate }) => {
  const [requestSent, setRequestSent] = useState(false);

  // Mock ride data if none provided
  const rideData = ride || {
    id: 1,
    name: 'Rahul Sharma',
    photo: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2',
    rating: 4.9,
    routeMatch: 85,
    ecoScore: 92,
    route: 'Andheri East → Bandra Kurla Complex',
    distance: '12.5 km',
    duration: '35 min',
    fare: '₹180',
    splitFare: '₹90',
    carModel: 'Honda City',
    carColor: 'White',
    carNumber: 'MH 02 AB 1234'
  };

  const handleRequestRide = () => {
    setRequestSent(true);
    setTimeout(() => {
      onNavigate('chat');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => onNavigate('dashboard')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
          >
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Ride Match</h1>
        </div>
      </div>

      {/* Map View */}
      <div className="relative h-64 bg-emerald-100">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <MapPin className="h-12 w-12 text-emerald-600 mx-auto mb-2" />
            <p className="text-emerald-700 font-medium">Interactive Route Map</p>
            <p className="text-emerald-600 text-sm">{rideData.route}</p>
          </div>
        </div>
        
        {/* Route Info Overlay */}
        <div className="absolute top-4 left-4 right-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Distance: {rideData.distance}</span>
              <span className="text-gray-600">Duration: {rideData.duration}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Card */}
      <div className="p-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm space-y-6">
          {/* User Info */}
          <div className="flex items-center space-x-4">
            <img
              src={rideData.photo}
              alt={rideData.name}
              className="w-16 h-16 rounded-full"
            />
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h2 className="text-xl font-bold text-gray-900">{rideData.name}</h2>
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-gray-600 font-medium">{rideData.rating}</span>
                </div>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span>Route match: {rideData.routeMatch}%</span>
                <span>EcoScore: {rideData.ecoScore}</span>
              </div>
            </div>
            <div className="flex space-x-2">
              <button className="p-2 bg-emerald-100 rounded-full hover:bg-emerald-200 transition-colors duration-200">
                <MessageCircle className="h-5 w-5 text-emerald-600" />
              </button>
              <button className="p-2 bg-blue-100 rounded-full hover:bg-blue-200 transition-colors duration-200">
                <Phone className="h-5 w-5 text-blue-600" />
              </button>
            </div>
          </div>

          {/* Car Details */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Vehicle Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Car:</span>
                <span className="font-medium">{rideData.carModel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Color:</span>
                <span className="font-medium">{rideData.carColor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Number:</span>
                <span className="font-medium">{rideData.carNumber}</span>
              </div>
            </div>
          </div>

          {/* Fare Details */}
          <div className="bg-emerald-50 rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Fare Breakdown</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Fare:</span>
                <span className="font-medium">{rideData.fare}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Your Share:</span>
                <span className="font-bold text-emerald-600 text-lg">{rideData.splitFare}</span>
              </div>
            </div>
          </div>

          {/* Safety Features */}
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Shield className="h-4 w-4 text-green-500" />
              <span>Verified Driver</span>
            </div>
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4 text-blue-500" />
              <span>Live Tracking</span>
            </div>
          </div>
        </div>
      </div>

      {/* Request Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200">
        <button
          onClick={handleRequestRide}
          disabled={requestSent}
          className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
            requestSent
              ? 'bg-green-500 text-white'
              : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg hover:shadow-xl'
          }`}
        >
          {requestSent ? '✓ Request Sent' : 'Request Ride Share'}
        </button>
      </div>

      {/* Request Sent Animation */}
      {requestSent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 text-center space-y-4 mx-4 max-w-sm">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <div className="w-8 h-8 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <h3 className="text-xl font-bold text-gray-900">Request Sent!</h3>
            <p className="text-gray-600">Rahul will receive your ride request. You'll be notified once they respond.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RideMatch;