import React, { useState } from "react";
import { ArrowLeft, MessageCircle, Search } from "lucide-react";

interface ChatListProps {
  onOpenChat: (chat: any) => void;
  onNavigate: (screen: string) => void;
}

const ChatList: React.FC<ChatListProps> = ({ onOpenChat, onNavigate }) => {
  const [search, setSearch] = useState("");

  const stories = [
    { id: 1, name: "You", photo: "https://randomuser.me/api/portraits/men/1.jpg" },
    { id: 2, name: "Rahul", photo: "https://randomuser.me/api/portraits/men/32.jpg" },
    { id: 3, name: "Priya", photo: "https://randomuser.me/api/portraits/women/12.jpg" },
    { id: 4, name: "Arjun", photo: "https://randomuser.me/api/portraits/men/45.jpg" },
    { id: 5, name: "Sneha", photo: "https://randomuser.me/api/portraits/women/21.jpg" }
  ];

  const chats = [
    {
      id: 1,
      name: "Rahul Sharma",
      photo: "https://randomuser.me/api/portraits/men/32.jpg",
      lastMessage: "Hey! I got your ride request.",
      time: "10:30 AM",
      unread: 2
    },
    {
      id: 2,
      name: "Priya Verma",
      photo: "https://randomuser.me/api/portraits/women/12.jpg",
      lastMessage: "See you at 7 for the carpool.",
      time: "9:15 AM",
      unread: 0
    }
  ];

  const filteredChats = chats.filter(chat =>
    chat.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <button
          onClick={() => onNavigate("dashboard")}
          className="p-2 hover:bg-gray-100 rounded-full transition"
        >
          <ArrowLeft className="h-6 w-6 text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Messages</h1>
        <button className="p-2 hover:bg-gray-100 rounded-full">
          <MessageCircle className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      {/* Stories */}
      <div className="flex space-x-4 overflow-x-auto px-4 py-3 bg-white">
        {stories.map(story => (
          <div key={story.id} className="flex flex-col items-center space-y-1">
            <div className="w-16 h-16 rounded-full p-1 bg-gradient-to-tr from-pink-500 to-yellow-500">
              <img
                src={story.photo}
                alt={story.name}
                className="w-full h-full rounded-full border-2 border-white"
              />
            </div>
            <span className="text-xs text-gray-600">{story.name}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="flex items-center bg-gray-100 rounded-full px-4 py-2">
          <Search className="h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none ml-2 w-full"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="px-4 space-y-4">
        {filteredChats.map(chat => (
          <div
            key={chat.id}
            onClick={() => onOpenChat(chat)}
            className="flex items-center justify-between bg-white p-3 rounded-2xl shadow hover:bg-gray-100 transition cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <img
                src={chat.photo}
                alt={chat.name}
                className="w-12 h-12 rounded-full"
              />
              <div>
                <h3 className="font-semibold text-gray-900">{chat.name}</h3>
                <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">{chat.time}</p>
              {chat.unread > 0 && (
                <span className="bg-emerald-500 text-white text-xs px-2 py-1 rounded-full">
                  {chat.unread}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatList;
