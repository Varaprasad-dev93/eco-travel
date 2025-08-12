import React, { useState } from 'react';
import { MapPin, Clock, Heart, CheckCircle } from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: (userData: any) => void;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [userData, setUserData] = useState({
    travelTypes: [] as string[],
    locationEnabled: true,
    workAddress: '',
    workHours: '9AM - 6PM',
    interests: [] as string[]
  });

  const travelTypes = [
    { id: 'solo', label: 'Solo', icon: '🚗' },
    { id: 'group', label: 'Group', icon: '👥' },
    { id: 'office', label: 'Office', icon: '🏢' },
    { id: 'outstation', label: 'Outstation', icon: '🚌' },
    { id: 'event', label: 'Event', icon: '🎉' }
  ];

  const interests = [
    '#EcoLover', '#Trekker', '#Techie', '#Foodie', '#Artist', 
    '#Photographer', '#Musician', '#Reader', '#Fitness', '#Traveler'
  ];

  const handleTravelTypeToggle = (type: string) => {
    setUserData(prev => ({
      ...prev,
      travelTypes: prev.travelTypes.includes(type)
        ? prev.travelTypes.filter(t => t !== type)
        : [...prev.travelTypes, type]
    }));
  };

  const handleInterestToggle = (interest: string) => {
    setUserData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete(userData);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">What's your travel style?</h2>
              <p className="text-gray-600">Select all that apply</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {travelTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => handleTravelTypeToggle(type.id)}
                  className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                    userData.travelTypes.includes(type.id)
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="text-3xl mb-2">{type.icon}</div>
                  <div className="font-semibold">{type.label}</div>
                </button>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <MapPin className="h-12 w-12 text-emerald-500 mx-auto" />
              <h2 className="text-2xl font-bold text-gray-900">Location Access</h2>
              <p className="text-gray-600">We need your location to find nearby ride partners</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">Enable Live Location</h3>
                  <p className="text-sm text-gray-600">Only shared during active rides</p>
                </div>
                <button
                  onClick={() => setUserData(prev => ({ ...prev, locationEnabled: !prev.locationEnabled }))}
                  className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                    userData.locationEnabled ? 'bg-emerald-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                    userData.locationEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
              <div className="h-32 bg-emerald-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                  <p className="text-emerald-700 font-medium">Interactive Map Preview</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <Clock className="h-12 w-12 text-emerald-500 mx-auto" />
              <h2 className="text-2xl font-bold text-gray-900">Office Commute</h2>
              <p className="text-gray-600">Help us find your perfect work buddy</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Office Address
                </label>
                <input
                  type="text"
                  value={userData.workAddress}
                  onChange={(e) => setUserData(prev => ({ ...prev, workAddress: e.target.value }))}
                  placeholder="Enter your office address"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Work Hours
                </label>
                <select
                  value={userData.workHours}
                  onChange={(e) => setUserData(prev => ({ ...prev, workHours: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="9AM - 6PM">9AM - 6PM</option>
                  <option value="10AM - 7PM">10AM - 7PM</option>
                  <option value="8AM - 5PM">8AM - 5PM</option>
                  <option value="Flexible">Flexible Hours</option>
                </select>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <Heart className="h-12 w-12 text-emerald-500 mx-auto" />
              <h2 className="text-2xl font-bold text-gray-900">Your Interests</h2>
              <p className="text-gray-600">Select tags to find like-minded travelers</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {interests.map(interest => (
                <button
                  key={interest}
                  onClick={() => handleInterestToggle(interest)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    userData.interests.includes(interest)
                      ? 'bg-emerald-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-medium text-gray-600">Step {currentStep} of 4</span>
            <span className="text-sm font-medium text-emerald-600">{Math.round((currentStep / 4) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          {renderStep()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex space-x-4">
          {currentStep > 1 && (
            <button
              onClick={prevStep}
              className="flex-1 py-3 px-6 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors duration-200"
            >
              Back
            </button>
          )}
          <button
            onClick={nextStep}
            className="flex-1 py-3 px-6 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            {currentStep === 4 ? (
              <>
                <CheckCircle className="h-5 w-5" />
                <span>Complete</span>
              </>
            ) : (
              <span>Next</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingFlow;