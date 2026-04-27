import { motion } from 'motion/react';
import { Search, Zap, Droplet, GraduationCap, Hammer, Home, Bookmark, User as UserIcon, MessageSquare, Briefcase, Calendar, Star, Paintbrush, Wrench, Sparkles, Leaf, Wallet, CheckCircle2, ArrowDownToLine, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { User, Conversation } from '../App';
import React, { useEffect, useState } from 'react';
import { api } from '../api/client';

interface HomeScreenProps {
  currentUser: User | null;
  conversations: Conversation[];
  searchQuery: string;
  selectedConversationId?: string | null;
  onSetConversationId?: (id: string | null) => void;
  onSearchChange: (query: string) => void;
  onCategorySelect: (category: string) => void;
  onNavigateToProfile: () => void;
  onNavigateToMessages: () => void;
  onNavigateToWallet?: () => void;
  onSearch?: () => void;
  onOpenChat?: (conversation: Conversation) => void;
  onAcceptJob?: (conversation: Conversation) => void;
  onDeclineJob?: (conversation: Conversation) => void;
  totalUnread?: number;
}

const categories = [
  { id: 'electrician', name: 'Electrician', icon: Zap, color: 'bg-yellow-500 dark:bg-yellow-600' },
  { id: 'plumber', name: 'Plumber', icon: Droplet, color: 'bg-blue-500 dark:bg-blue-600' },
  { id: 'tutor', name: 'Tutor', icon: GraduationCap, color: 'bg-green-500 dark:bg-green-600' },
  { id: 'carpenter', name: 'Carpenter', icon: Hammer, color: 'bg-orange-500 dark:bg-orange-600' },
  { id: 'painter', name: 'Painter', icon: Paintbrush, color: 'bg-pink-500 dark:bg-pink-600' },
  { id: 'mechanic', name: 'Mechanic', icon: Wrench, color: 'bg-gray-600 dark:bg-gray-700' },
  { id: 'cleaner', name: 'Cleaner', icon: Sparkles, color: 'bg-teal-500 dark:bg-teal-600' },
  { id: 'gardener', name: 'Gardener', icon: Leaf, color: 'bg-emerald-500 dark:bg-emerald-600' },
];

const ConversationAvatar = ({ userId, initial }: { userId: string; initial: string }) => {
  const [imgUrl, setImgUrl] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const url = await api.getProfilePicture(userId);
        if (url) setImgUrl(url);
      } catch (e) {}
    };
    load();
  }, [userId]);

  if (imgUrl) {
    return <img src={imgUrl} alt={initial} className="w-12 h-12 rounded-full object-cover shadow-sm border border-gray-100 dark:border-gray-700" />;
  }

  return (
    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold shadow-sm">
      {initial}
    </div>
  );
};

export default function HomeScreen({
  currentUser,
  searchQuery,
  selectedConversationId,
  onSetConversationId,
  onSearchChange,
  onCategorySelect,
  onNavigateToProfile,
  onSearch,
  onOpenChat,
  onNavigateToWallet,
  onNavigateToMessages,
  onAcceptJob,
  onDeclineJob,
  totalUnread = 0,
}: HomeScreenProps) {
  const [convPreview, setConvPreview] = useState<Conversation[]>([]);

  useEffect(() => {
    if (currentUser?.userType === 'worker' && currentUser.id) {
      api.getWorkerConversations(currentUser.id).then(setConvPreview);
    }
  }, [currentUser]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.();
  };

  // -------------------------------------------------------------
    if (currentUser?.userType === 'worker') {
      const displayConvs = convPreview.slice(0, 3); // Preview top 3

      return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 transition-colors duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-700 dark:from-emerald-800 dark:to-teal-900 text-white px-6 pt-8 pb-12 rounded-b-3xl">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-3xl font-bold mb-1">Hi, {currentUser.name.split(' ')[0]}!</h1>
              <p className="text-green-100">Recent conversations</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="max-w-4xl mx-auto px-6 mt-6 grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-sm">
              <div className="text-2xl font-bold text-emerald-600">{convPreview.length}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Active Chats</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-sm">
              <Wallet className="w-8 h-8 mx-auto text-emerald-600 mb-2" />
              <div className="text-xl font-bold">{currentUser.coinBalance || 0} coins</div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Balance</p>
            </div>
          </div>

          {/* Conversation Preview */}
          <div className="max-w-4xl mx-auto px-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Recent Messages
              </h2>
              <Button variant="outline" onClick={onNavigateToMessages} size="sm">
                View All
              </Button>
            </div>

            {displayConvs.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No messages yet</h3>
                <p className="text-gray-500 dark:text-gray-400">New conversations will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayConvs.map((conv, index) => (
                  <motion.div
                    key={conv.id}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-5 hover:shadow-md transition-all cursor-pointer border border-gray-100 dark:border-gray-700"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => onOpenChat?.(conv)}
                  >
                    <div className="flex items-center gap-4">
                      <ConversationAvatar userId={conv.client_id} initial={conv.client_name.charAt(0)} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate">{conv.client_name}</h3>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            {new Date(conv.updated_at).toLocaleDateString()}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate mt-1">{conv.last_message}</p>
                        {conv.unread_count > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full mt-1">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Navigation */}
          <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-t z-50">
            <div className="max-w-4xl mx-auto flex justify-around items-center h-16 px-4">
              <Button variant="ghost" onClick={onNavigateToMessages} className="flex flex-col items-center gap-1 h-12 p-0 min-w-0 relative">
                <div className="relative">
                  <MessageSquare className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  {totalUnread > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">
                      {totalUnread > 9 ? '9+' : totalUnread}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium">Messages</span>
              </Button>
              <Button variant="ghost" onClick={onNavigateToProfile} className="flex flex-col items-center gap-1 h-12 p-0 min-w-0">
                <UserIcon className="w-6 h-6" />
                <span className="text-xs font-medium">Profile</span>
              </Button>
              <Button variant="ghost" onClick={onNavigateToWallet} className="flex flex-col items-center gap-1 h-12 p-0 min-w-0">
                <Wallet className="w-6 h-6" />
                <span className="text-xs font-medium">Wallet</span>
              </Button>
            </div>
          </div>
        </div>
      );
    }

  // -------------------------------------------------------------
  // CLIENT HOME VIEW (Default)
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-purple-700 dark:to-indigo-800 text-white px-6 pt-8 pb-12 rounded-b-3xl relative overflow-hidden">
        {/* 3D Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              x: [0, 20, 0],
              y: [0, -20, 0],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div
            className="flex justify-between items-start mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <motion.h1
                className="text-3xl font-bold mb-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                Welcome{currentUser ? `, ${currentUser.name.split(' ')[0]}` : ''}!
              </motion.h1>
              <motion.p
                className="text-blue-100 dark:text-purple-200"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Find the perfect service for you
              </motion.p>
            </div>
            <Button
              variant="ghost"
              onClick={onNavigateToWallet}
              className="bg-white/20 p-3 rounded-full backdrop-blur-sm hover:bg-white/30 flex items-center gap-2"
            >
              <Wallet className="w-6 h-6 text-white" />
              <span className="text-white text-sm font-semibold">{currentUser?.coinBalance || 0}</span>
            </Button>
          </motion.div>

          {/* Search Bar */}
          <motion.form
            onSubmit={handleSearchSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <motion.div
              className="relative"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Find Nearby Services"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-12 h-14 text-lg bg-white dark:bg-gray-800 dark:text-white border-0 shadow-lg hover:shadow-xl transition-shadow"
              />
            </motion.div>
          </motion.form>
        </div>
      </div>

      {/* Category Icons */}
      <div className="max-w-4xl mx-auto px-6 -mt-6">
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-300"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-xl font-semibold mb-4 dark:text-white">Browse by Category</h2>
          <div className="grid grid-cols-2 gap-4">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <motion.button
                  key={category.id}
                  onClick={() => onCategorySelect(category.id)}
                  className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-purple-500 hover:bg-blue-50 dark:hover:bg-gray-700 transition-all"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  whileHover={{ 
                    scale: 1.05,
                    y: -5,
                    rotateY: 5,
                  }}
                  whileTap={{ scale: 0.95 }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <motion.div
                    className={`${category.color} rounded-full p-4 shadow-lg`}
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Icon className="w-8 h-8 text-white" />
                  </motion.div>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{category.name}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Recent Services Section */}
      <div className="max-w-4xl mx-auto px-6 mt-8">
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 transition-colors duration-300"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <h2 className="text-xl font-semibold mb-4 dark:text-white">Popular Services</h2>
          <div className="space-y-3">
            {['Home Cleaning', 'Appliance Repair', 'Painting Services', 'Garden Maintenance'].map((service, index) => (
              <motion.div
                key={service}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 + index * 0.1 }}
                whileHover={{ x: 10, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="w-2 h-2 bg-blue-500 dark:bg-purple-500 rounded-full"></div>
                <span className="text-gray-700 dark:text-gray-300">{service}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Navigation for Client */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] transition-colors duration-300 z-50">
        <div className="max-w-4xl mx-auto flex justify-around items-center h-16 px-6">
          <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.9 }}>
            <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
              <Home className="w-6 h-6 text-blue-600 dark:text-purple-400" />
              <span className="text-xs text-blue-600 dark:text-purple-400 font-semibold">Home</span>
            </Button>
          </motion.div>
          
          <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.9 }}>
            <Button 
              variant="ghost" 
              onClick={onNavigateToMessages}
              className="flex flex-col items-center gap-1 h-auto py-2 relative"
            >
              <div className="relative">
                <MessageSquare className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                {totalUnread > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800">
                    {totalUnread > 9 ? '9+' : totalUnread}
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">Messages</span>
            </Button>
          </motion.div>
          
          <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.9 }}>
            <Button
              variant="ghost"
              onClick={onNavigateToProfile}
              className="flex flex-col items-center gap-1 h-auto py-2"
            >
              <UserIcon className="w-6 h-6 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
              <span className="text-xs text-gray-400">Profile</span>
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}