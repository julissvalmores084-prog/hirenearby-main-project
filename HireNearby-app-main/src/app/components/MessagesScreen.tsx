import { motion } from 'motion/react';
import { ArrowLeft, MessageSquare, Calendar, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { User, Conversation } from '../App';
import { api } from '../api/client';
import { useEffect, useState } from 'react';

const ConversationAvatar = ({ conversation, currentUser }: { conversation: Conversation; currentUser: User }) => {
  const [imgUrl, setImgUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchImage = async () => {
      const targetId = currentUser.userType === 'worker' ? conversation.client_id : conversation.worker_id;
      if (!targetId) return;
      try {
        const url = await api.getProfilePicture(targetId);
        if (url) setImgUrl(url);
      } catch (e) {}
    };
    fetchImage();
  }, [conversation, currentUser]);

  const fallbackLetter = ((currentUser?.userType === 'worker' ? conversation.client_name : conversation.worker_name) || 'U').charAt(0);

  return imgUrl ? (
    <img src={imgUrl} alt="Avatar" className="w-12 h-12 rounded-full object-cover flex-shrink-0 border-2 border-white dark:border-gray-800 shadow-sm" />
  ) : (
    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
      {fallbackLetter}
    </div>
  );
};

const UnreadBadge = ({ conversationId, currentUserId }: { conversationId: string; currentUserId: string }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    api.getUnreadCount(conversationId, currentUserId).then(setUnreadCount);
  }, [conversationId, currentUserId]);

  if (unreadCount === 0) return null;

  return (
    <span className="inline-flex items-center justify-center px-2 py-1 text-[10px] font-bold leading-none text-white bg-red-500 rounded-full mt-2 ml-2 shadow-sm">
      {unreadCount} {unreadCount === 1 ? 'new message' : 'new messages'}
    </span>
  );
};

interface MessagesScreenProps {
  currentUser: User | null;
  conversations: Conversation[];
  onBack: () => void;
  onOpenChat: (conversation: Conversation) => void;
}

export default function MessagesScreen({
  currentUser,
  conversations,
  onBack,
  onOpenChat,
}: MessagesScreenProps) {
  const [convList, setConvList] = useState<Conversation[]>([]);
  
  useEffect(() => {
    if (!currentUser?.id || currentUser.id.startsWith('demo-')) return;

    if (currentUser.userType === 'worker') {
      api.getWorkerConversations(currentUser.id).then(setConvList);
    } else {
      api.getClientConversations(currentUser.id).then(setConvList);
    }
  }, [currentUser]);

  const relevantConversations = convList.length > 0 ? convList : conversations;
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-purple-700 dark:to-indigo-800 text-white px-6 pt-8 pb-8 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <motion.button
            onClick={onBack}
            className="p-2 hover:bg-white/20 rounded-full backdrop-blur-sm"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowLeft className="w-6 h-6" />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Messages</h1>
            <p className="text-blue-100 dark:text-purple-200 text-sm">
              {relevantConversations.length} conversation{relevantConversations.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Conversations List */}
      <div className="max-w-4xl mx-auto px-6 mt-6">
        {relevantConversations.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
              No messages yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {currentUser?.userType === 'worker' 
                ? 'Your client conversations will appear here'
                : 'Your conversations with workers will appear here'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {relevantConversations.map((conversation, index) => {
              const lastMessage = conversation.last_message;
              const isAccepted = conversation.status === 'accepted' || conversation.status === 'confirmed';
              
              return (
                <motion.div
                  key={conversation.id || index}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 hover:shadow-md transition-all cursor-pointer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onOpenChat(conversation)}
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    {currentUser && <ConversationAvatar conversation={conversation} currentUser={currentUser} />}
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {currentUser?.userType === 'worker' 
                            ? conversation.client_name 
                            : conversation.worker_name || 'Worker'}
                        </h3>
                        {conversation.date && (
                          <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {conversation.date}
                          </span>
                        )}
                      </div>
                      
                      {/* Job Status Indicator */}
                      {isAccepted && (
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span className="text-xs font-medium text-green-600 dark:text-green-400">
                            Job Accepted
                          </span>
                        </div>
                      )}
                      
                      {/* Last Message */}
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {lastMessage || 'No messages yet'}
                      </p>
                      
                      {/* Service Type */}
                      {currentUser?.userType !== 'worker' && (
                        <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-full">
                          {conversation.service || 'Worker'}
                        </span>
                      )}
                      {currentUser && conversation.id && (
                        <UnreadBadge conversationId={conversation.id} currentUserId={currentUser.id} />
                      )}
                    </div>
                    
                    {/* Unread Indicator */}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
