import React, { useState } from 'react';
import { ArrowLeft, Send, Phone, Video, MoreVertical, Camera, Image, MapPin } from 'lucide-react';

interface ChatProps {
  contact: {
    name: string;
    photo: string;
    status: string;
    rating?: number;
  };
  onNavigate: () => void; // Back to Chat List
}

const Chat: React.FC<ChatProps> = ({ contact, onNavigate }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'received',
      content: 'Hey! I got your ride request. Happy to share the ride to BKC tomorrow!',
      time: '10:30 AM',
      sender: contact.name
    },
    {
      id: 2,
      type: 'sent',
      content: "That's awesome! What time are you planning to leave?",
      time: '10:32 AM'
    },
    {
      id: 3,
      type: 'received',
      content: 'Around 9:15 AM. I can pick you up from Andheri station?',
      time: '10:33 AM',
      sender: contact.name
    },
    {
      id: 4,
      type: 'sent',
      content: 'Perfect! That works for me. 👍',
      time: '10:35 AM'
    },
    {
      id: 5,
      type: 'system',
      content: 'Ride confirmed for tomorrow 9:15 AM • Andheri to BKC • Split fare: ₹90 each',
      time: '10:35 AM'
    },
    {
      id: 6,
      type: 'received',
      content: "Great! Here's my location when you're ready tomorrow",
      time: '10:40 AM',
      sender: contact.name,
      location: true
    }
  ]);

  const handleSendMessage = () => {
    if (message.trim()) {
      const newMessage = {
        id: messages.length + 1,
        type: 'sent' as const,
        content: message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([...messages, newMessage]);
      setMessage('');
    }
  };

  const handleSplitFare = () => {
    const fareMessage = {
      id: messages.length + 1,
      type: 'system' as const,
      content: 'Fare split request sent • Total: ₹180 • Your share: ₹90',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([...messages, fareMessage]);
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={onNavigate}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
          >
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <img
            src={contact.photo}
            alt={contact.name}
            className="w-10 h-10 rounded-full"
          />
          <div>
            <h2 className="font-semibold text-gray-900">{contact.name}</h2>
            <p className="text-sm text-emerald-600">{contact.status}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200">
            <Phone className="h-5 w-5 text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200">
            <Video className="h-5 w-5 text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200">
            <MoreVertical className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.type === 'sent'
                ? 'justify-end'
                : msg.type === 'system'
                ? 'justify-center'
                : 'justify-start'
            }`}
          >
            {msg.type === 'system' ? (
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm max-w-xs text-center">
                {msg.content}
              </div>
            ) : (
              <div className={`max-w-xs ${msg.type === 'sent' ? 'order-2' : 'order-1'}`}>
                {msg.type === 'received' && (
                  <div className="flex items-center space-x-2 mb-1">
                    <img
                      src={contact.photo}
                      alt={contact.name}
                      className="w-6 h-6 rounded-full"
                    />
                    <span className="text-xs text-gray-600">{msg.sender}</span>
                  </div>
                )}
                <div
                  className={`px-4 py-2 rounded-2xl ${
                    msg.type === 'sent'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white text-gray-900 shadow-sm'
                  }`}
                >
                  {msg.location ? (
                    <div className="space-y-2">
                      <p>{msg.content}</p>
                      <div className="bg-gray-100 rounded-lg p-3 flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-gray-600" />
                        <span className="text-sm text-gray-700">
                          Live location (expires in 1 hour)
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p>{msg.content}</p>
                  )}
                </div>
                <div
                  className={`text-xs text-gray-500 mt-1 ${
                    msg.type === 'sent' ? 'text-right' : 'text-left'
                  }`}
                >
                  {msg.time} {msg.type === 'sent' && '✓✓'}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white border-t border-gray-200 p-3">
        <div className="flex space-x-2 mb-3">
          <button
            onClick={handleSplitFare}
            className="bg-emerald-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-emerald-600 transition-colors duration-200"
          >
            Split Fare Now
          </button>
          <button className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-blue-200 transition-colors duration-200">
            Share Live Location
          </button>
        </div>
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <div className="flex space-x-2">
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors duration-200">
              <Camera className="h-5 w-5" />
            </button>
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors duration-200">
              <Image className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 relative">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message..."
              className="w-full px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!message.trim()}
            className={`p-2 rounded-full transition-colors duration-200 ${
              message.trim()
                ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
