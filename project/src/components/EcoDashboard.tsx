import React from 'react';
import { ArrowLeft, Trophy, Leaf, TrendingUp, Award } from 'lucide-react';

interface EcoDashboardProps {
  user: any;
  onNavigate: (screen: string) => void;
}

const EcoDashboard: React.FC<EcoDashboardProps> = ({ user, onNavigate }) => {
  const leaderboard = [
    { rank: 1, name: 'Riya Sharma', points: 2400, avatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' },
    { rank: 2, name: 'Arun Kumar', points: 1980, avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' },
    { rank: 3, name: 'You', points: user?.ecoPoints || 1250, avatar: user?.photo },
    { rank: 4, name: 'Sneha Patel', points: 1120, avatar: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' },
    { rank: 5, name: 'Rohan Singh', points: 890, avatar: 'https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' }
  ];

  const monthlyStats = {
    co2Saved: 42,
    totalCo2: 126,
    ridesShared: 28,
    moneyBaved: 2840
  };

  const badgeProgress = [
    { name: 'Eco Ambassador', current: 80, target: 100, description: '100 shared rides' },
    { name: 'Carbon Crusher', current: 45, target: 50, description: '50kg CO₂ saved' },
    { name: 'Community Leader', current: 12, target: 20, description: '20 events hosted' }
  ];

  const achievements = [
    { icon: '🌱', title: 'First Ride', date: 'Nov 15, 2024' },
    { icon: '🏆', title: 'Top Saver', date: 'Nov 28, 2024' },
    { icon: '🦋', title: 'Social Butterfly', date: 'Dec 5, 2024' },
    { icon: '🌍', title: 'Eco Warrior', date: 'Dec 10, 2024' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => onNavigate('dashboard')}
              className="p-2 hover:bg-white/20 rounded-full transition-colors duration-200"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <h1 className="text-lg font-bold">Eco Dashboard</h1>
          </div>
          <div className="flex items-center space-x-1">
            <Leaf className="h-5 w-5" />
            <span className="font-bold">{user?.ecoScore}</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-2xl font-bold">{monthlyStats.co2Saved}kg</div>
            <div className="text-sm opacity-90">CO₂ This Month</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-2xl font-bold">₹{monthlyStats.moneyBaved}</div>
            <div className="text-sm opacity-90">Money Saved</div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Leaderboard */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <Trophy className="h-6 w-6 text-yellow-500" />
            <h2 className="text-lg font-bold text-gray-900">Leaderboard</h2>
          </div>
          <div className="space-y-3">
            {leaderboard.map((person, index) => (
              <div 
                key={person.rank} 
                className={`flex items-center space-x-4 p-3 rounded-xl transition-colors duration-200 ${
                  person.name === 'You' ? 'bg-emerald-50 border-2 border-emerald-200' : 'bg-gray-50'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  person.rank === 1 ? 'bg-yellow-400 text-white' :
                  person.rank === 2 ? 'bg-gray-400 text-white' :
                  person.rank === 3 ? 'bg-orange-400 text-white' :
                  'bg-gray-200 text-gray-700'
                }`}>
                  {person.rank}
                </div>
                <img
                  src={person.avatar}
                  alt={person.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                  <h3 className={`font-semibold ${person.name === 'You' ? 'text-emerald-700' : 'text-gray-900'}`}>
                    {person.name}
                  </h3>
                  <p className="text-sm text-gray-600">{person.points} points</p>
                </div>
                {person.rank <= 3 && (
                  <div className="text-xl">
                    {person.rank === 1 ? '🥇' : person.rank === 2 ? '🥈' : '🥉'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Environmental Impact */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <Leaf className="h-6 w-6 text-green-500" />
            <h2 className="text-lg font-bold text-gray-900">Environmental Impact</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <div className="text-3xl font-bold text-green-600">{monthlyStats.totalCo2}kg</div>
              <div className="text-sm text-green-700">Total CO₂ Saved</div>
              <div className="text-xs text-gray-600 mt-1">Equivalent to planting 3 trees</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-3xl font-bold text-blue-600">{monthlyStats.ridesShared}</div>
              <div className="text-sm text-blue-700">Rides Shared</div>
              <div className="text-xs text-gray-600 mt-1">This month</div>
            </div>
          </div>
          
          {/* Progress Chart Visualization */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-900 mb-3">Monthly CO₂ Savings</h3>
            <div className="flex items-end space-x-2 h-20">
              {[15, 28, 35, 42].map((value, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-emerald-500 rounded-t transition-all duration-500"
                    style={{ height: `${(value / 50) * 100}%` }}
                  />
                  <span className="text-xs text-gray-600 mt-1">Week {index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Badge Progress */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <Award className="h-6 w-6 text-purple-500" />
            <h2 className="text-lg font-bold text-gray-900">Badge Progress</h2>
          </div>
          <div className="space-y-4">
            {badgeProgress.map((badge, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-gray-900">{badge.name}</h3>
                  <span className="text-sm text-gray-600">{badge.current}/{badge.target}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(badge.current / badge.target) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600">{badge.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Achievements</h2>
          <div className="space-y-3">
            {achievements.map((achievement, index) => (
              <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-xl">
                <span className="text-2xl">{achievement.icon}</span>
                <div>
                  <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                  <p className="text-sm text-gray-600">{achievement.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EcoDashboard;