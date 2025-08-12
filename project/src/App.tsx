import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import OnboardingFlow from './components/OnboardingFlow';
import Dashboard from './components/Dashboard';
import RideMatch from './components/RideMatch';
import Profile from './components/Profile';
import Events from './components/Events';
import EcoDashboard from './components/EcoDashboard';
import Chat from './components/Chat';
import ChatList from './components/ChatList';
import Timeline from './components/Timeline';

type AppState =
  | 'landing'
  | 'onboarding'
  | 'dashboard'
  | 'ride-match'
  | 'profile'
  | 'events'
  | 'eco-dashboard'
  | 'chat-list'
  | 'chat'
  | 'timeline';

interface User {
  id: string;
  name: string;
  photo: string;
  ecoScore: number;
  ecoPoints: number;
  rating: number;
  location: string;
  interests: string[];
  workAddress?: string;
  workHours?: string;
}

function App() {
  const [currentScreen, setCurrentScreen] = useState<AppState>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [selectedRide, setSelectedRide] = useState<any>(null);
  const [selectedChat, setSelectedChat] = useState<any>(null);

  const mockUser: User = {
    id: '1',
    name: 'Sarah Kumar',
    photo: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2',
    ecoScore: 92,
    ecoPoints: 1250,
    rating: 4.8,
    location: 'Mumbai, Maharashtra',
    interests: ['EcoLover', 'Trekker', 'Techie'],
    workAddress: 'Bandra Kurla Complex, Mumbai',
    workHours: '9AM - 6PM'
  };

  const handleAuthSuccess = () => {
    setCurrentScreen('onboarding');
  };

  const handleOnboardingComplete = (userData: any) => {
    setUser({ ...mockUser, ...userData });
    setCurrentScreen('dashboard');
  };

  const handleNavigation = (screen: AppState, data?: any) => {
    if (screen === 'ride-match' && data) {
      setSelectedRide(data);
    }
    if (screen === 'chat-list') {
      setSelectedChat(null); // Reset selected chat when returning to list
    }
    setCurrentScreen(screen);
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'landing':
        return <LandingPage onAuthSuccess={handleAuthSuccess} />;
      case 'onboarding':
        return <OnboardingFlow onComplete={handleOnboardingComplete} />;
      case 'dashboard':
        return <Dashboard user={user} onNavigate={handleNavigation} />;
      case 'ride-match':
        return <RideMatch ride={selectedRide} onNavigate={handleNavigation} />;
      case 'profile':
        return <Profile user={user} onNavigate={handleNavigation} />;
      case 'events':
        return <Events onNavigate={handleNavigation} />;
      case 'eco-dashboard':
        return <EcoDashboard user={user} onNavigate={handleNavigation} />;
      case 'chat-list':
        return (
          <ChatList
            onNavigate={handleNavigation}
            onOpenChat={(chat) => {
              setSelectedChat(chat);
              setCurrentScreen('chat');
            }}
          />
        );
      case 'chat':
        return selectedChat ? (
          <Chat
            contact={selectedChat}
            onNavigate={() => handleNavigation('chat-list')}
          />
        ) : (
          <ChatList
            onNavigate={handleNavigation}
            onOpenChat={(chat) => {
              setSelectedChat(chat);
              setCurrentScreen('chat');
            }}
          />
        );
      case 'timeline':
        return <Timeline user={user} onNavigate={handleNavigation} />;
      default:
        return <Dashboard user={user} onNavigate={handleNavigation} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderCurrentScreen()}
    </div>
  );
}

export default App;
