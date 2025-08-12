import React, { useState, useEffect } from "react";
import { Leaf, Users, DollarSign, Award } from "lucide-react";

interface LandingPageProps {
  onAuthSuccess: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onAuthSuccess }) => {
  const [co2Saved, setCo2Saved] = useState(15420);

  useEffect(() => {
    const interval = setInterval(() => {
      setCo2Saved((prev) => prev + Math.floor(Math.random() * 3));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="max-w-sm w-full text-center space-y-10">
        {/* Logo & Title */}
        <div className="space-y-3">
          <div className="flex justify-center">
            <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 p-4 rounded-full">
              <Leaf className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">EcoTravel Connect</h1>
          <p className="text-gray-500 text-base">Ride Together. Pay Less. Save Earth.</p>
        </div>

        {/* Live Stats */}
        <div className="bg-white shadow-lg rounded-2xl p-6 space-y-2 border border-gray-100">
          <h3 className="text-gray-600 text-sm font-medium">Live Impact</h3>
          <div className="text-4xl font-extrabold text-gray-900">
            {co2Saved.toLocaleString()} kg
          </div>
          <p className="text-gray-500 text-sm">CO₂ saved this month by our community</p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Users, text: "Smart Matching" },
            { icon: DollarSign, text: "Cost Splitting" },
            { icon: Leaf, text: "Eco Rewards" },
            { icon: Award, text: "Achievements" },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow hover:shadow-md p-4 text-gray-700 transition-transform transform hover:scale-105 border border-gray-100"
            >
              <item.icon className="h-6 w-6 mb-2 mx-auto text-purple-500" />
              <p className="text-sm">{item.text}</p>
            </div>
          ))}
        </div>

        {/* Auth Buttons */}
        <div className="space-y-3">
          <button
            onClick={onAuthSuccess}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
          >
            Login with Facebook
          </button>
          <button
            onClick={onAuthSuccess}
            className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 hover:opacity-90 text-white font-semibold py-3 rounded-lg transition"
          >
            Login with Instagram
          </button>
        </div>

        {/* Bottom Animation */}
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
          <div className="h-2 w-1/3 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 animate-pulse"></div>
        </div>
        <p className="text-xs text-gray-500">Connecting eco-riders worldwide</p>
      </div>
    </div>
  );
};

export default LandingPage;
