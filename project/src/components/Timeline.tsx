import React, { useState } from 'react';
import { ArrowLeft, Heart, MessageCircle, Share, MoreHorizontal, Camera, MapPin, Award } from 'lucide-react';

interface TimelineProps {
  user: any;
  onNavigate: (screen: string) => void;
}

const Timeline: React.FC<TimelineProps> = ({ user, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'following'>('feed');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPost, setNewPost] = useState('');

  const postsData = [
    {
      id: 1,
      user: {
        name: 'Riya Sharma',
        photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2'
      },
      content: "Amazing weekend trek to Rajmachi! 🏔️ Shared the ride with 3 other eco-warriors and saved ₹400 each. #EcoTravel #TrekLife",
      image: 'https://images.pexels.com/photos/2662116/pexels-photo-2662116.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=2',
      time: '2 hours ago',
      likes: 42,
      comments: 12,
      isLiked: false
    },
    {
      id: 2,
      user: {
        name: 'Arjun Singh',
        photo: 'https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2'
      },
      content: "Daily commute made better! 🚗💚 Found the perfect carpool buddy. #GreenCommuter",
      image: 'https://images.pexels.com/photos/1416736/pexels-photo-1416736.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=2',
      time: '5 hours ago',
      likes: 28,
      comments: 8,
      isLiked: true
    }
  ];

  const [timelinePosts, setTimelinePosts] = useState(postsData);

  const handleLike = (postId: number) => {
    setTimelinePosts(prev =>
      prev.map(post =>
        post.id === postId
          ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 }
          : post
      )
    );
  };

  const handleCreatePost = () => {
    if (newPost.trim()) {
      const newPostObj = {
        id: timelinePosts.length + 1,
        user: { name: user?.name || 'You', photo: user?.photo || 'https://via.placeholder.com/150' },
        content: newPost,
        image: null,
        time: 'Just now',
        likes: 0,
        comments: 0,
        isLiked: false
      };
      setTimelinePosts([newPostObj, ...timelinePosts]);
      setNewPost('');
      setShowCreatePost(false);
    }
  };

  const formatCaption = (text: string) => {
    return text
      .replace(/#(\w+)/g, '<span class="text-emerald-600">#$1</span>')
      .replace(/@(\w+)/g, '<span class="text-blue-600">@$1</span>');
  };

  const CreatePostModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Create Post</h2>
          <button onClick={() => setShowCreatePost(false)} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        <textarea
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder="Write your caption with #hashtags or @mentions..."
          className="w-full h-32 p-3 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-emerald-500"
          maxLength={500}
        />
        <div className="flex justify-end space-x-3">
          <button onClick={() => setShowCreatePost(false)} className="border px-4 py-2 rounded-lg">Cancel</button>
          <button
            onClick={handleCreatePost}
            disabled={!newPost.trim()}
            className={`px-4 py-2 rounded-lg font-medium ${newPost.trim() ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'}`}
          >
            Post
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button onClick={() => onNavigate('dashboard')} className="p-2 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Timeline</h1>
        </div>
        <button onClick={() => setShowCreatePost(true)} className="bg-emerald-500 text-white p-2 rounded-full hover:bg-emerald-600">
          <Camera className="h-5 w-5" />
        </button>
      </div>

      {/* Posts */}
      <div className="p-4 space-y-6">
        {timelinePosts.map(post => (
          <div key={post.id} className="bg-white rounded-xl shadow overflow-hidden">
            {/* Post Header */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img src={post.user.photo} alt={post.user.name} className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-semibold">{post.user.name}</p>
                  <span className="text-xs text-gray-500">{post.time}</span>
                </div>
              </div>
              <MoreHorizontal className="h-5 w-5 text-gray-600" />
            </div>

            {/* Post Image */}
            {post.image && (
              <div className="relative">
                <img
                  src={post.image}
                  alt="Post"
                  className="w-full h-80 object-cover"
                  onDoubleClick={() => handleLike(post.id)}
                />
                {post.isLiked && (
                  <div className="absolute inset-0 flex items-center justify-center animate-ping">
                    <Heart className="h-16 w-16 text-white fill-current" />
                  </div>
                )}
              </div>
            )}

            {/* Post Actions */}
            <div className="flex justify-between p-4">
              <div className="flex space-x-4">
                <button onClick={() => handleLike(post.id)}>
                  <Heart className={`h-6 w-6 ${post.isLiked ? 'text-red-500 fill-current' : 'text-gray-600'}`} />
                </button>
                <button><MessageCircle className="h-6 w-6 text-gray-600" /></button>
                <button><Share className="h-6 w-6 text-gray-600" /></button>
              </div>
              <button>
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor">
                  <path d="M5 20l7-7 7 7" />
                </svg>
              </button>
            </div>

            {/* Likes & Caption */}
            <div className="px-4 pb-3">
              <p className="font-semibold">{post.likes} likes</p>
              <p className="text-gray-900" dangerouslySetInnerHTML={{ __html: formatCaption(post.content) }}></p>
              <button className="text-sm text-gray-500">View all {post.comments} comments</button>
            </div>

            {/* Add Comment */}
            <div className="flex items-center px-4 py-3 border-t border-gray-200">
              <input
                type="text"
                placeholder="Add a comment..."
                className="flex-1 border-none outline-none text-sm"
              />
              <button className="text-emerald-500 font-semibold">Post</button>
            </div>
          </div>
        ))}
      </div>

      {showCreatePost && <CreatePostModal />}
    </div>
  );
};

export default Timeline;
