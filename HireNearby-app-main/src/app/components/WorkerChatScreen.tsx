import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Send, Loader2, MessageSquare, Phone, Info } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { api, type Message, type Conversation } from '../api/client';
import { User as UserType } from '../App';
import { toast } from 'sonner';
import ImageUploadButton from './chat/ImageUploadButton';
import { useChatRealtime } from '../hooks/useChatRealtime';

interface WorkerChatScreenProps {
  currentUser: UserType;
  conversation: Conversation;
  onBack: () => void;
}

export default function WorkerChatScreen({
  currentUser,
  conversation,
  onBack,
}: WorkerChatScreenProps) {
  const [newMessage, setNewMessage] = useState('');
  const [lastSeen, setLastSeen] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [avatarImg, setAvatarImg] = useState<string | null>(null);

  useEffect(() => {
    const fetchImage = async () => {
      const targetId = currentUser.userType === 'worker' ? conversation.client_id : conversation.worker_id;
      if (!targetId) return;
      try {
        const url = await api.getProfilePicture(targetId);
        if (url) setAvatarImg(url);
      } catch (e) {}
    };
    fetchImage();
  }, [conversation, currentUser]);
  
  const { 
    messages, 
    sendMessage, 
    isLoading, 
    isSending, 
    otherTyping, 
    scrollRef,
    startTyping,
    stopTyping 
  } = useChatRealtime({ 
    conversationId: conversation.id || null, 
    currentUserId: currentUser.id 
  });

  const getPresenceLabel = () => {
    if (!lastSeen) return 'Offline';
    const lastSeenDate = new Date(lastSeen).getTime();
    const diffMs = Date.now() - lastSeenDate;
    if (diffMs <= 3 * 60 * 1000) return 'Online';
    return `Last seen ${new Date(lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  useEffect(() => {
    api.getUserLastSeen(conversation.client_id).then(setLastSeen);
    api.markMessagesRead(conversation.id);
  }, [conversation.id, conversation.client_id]);

  const handleSend = async () => {
    if (!newMessage.trim() || isSending) return;
    await sendMessage(newMessage);
    setNewMessage('');
    stopTyping();
  };

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    try {
      setUploadingImage(true);
      await api.sendImageMessage(conversation.id, file, file.type.includes('png') ? 'png' : 'webp');
      toast.success('Image sent');
    } catch {
      toast.error('Failed to upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg border-b dark:border-gray-800 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowLeft className="w-6 h-6 dark:text-gray-300" />
            </motion.button>
            <div className="flex items-center gap-3">
              <div className="relative">
                {avatarImg ? (
                  <img src={avatarImg} alt="Avatar" className="w-10 h-10 rounded-full object-cover shadow-inner border border-white dark:border-gray-800" />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-inner">
                    {currentUser.userType === 'worker' ? conversation.client_name.charAt(0) : (conversation.worker_name || 'W').charAt(0)}
                  </div>
                )}
                {getPresenceLabel() === 'Online' && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full" />
                )}
              </div>
              <div className="flex flex-col">
                <h1 className="font-bold text-gray-900 dark:text-white leading-tight truncate max-w-[150px] md:max-w-none">
                  {currentUser.userType === 'worker' ? conversation.client_name : conversation.worker_name}
                </h1>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                  {getPresenceLabel()}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 text-gray-500 hover:text-blue-600">
              <Phone className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 text-gray-500 hover:text-blue-600">
              <Info className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50/50 dark:bg-gray-950/50">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="text-center py-8">
             <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
               System: You are now chatting with your client
             </span>
          </div>

          <AnimatePresence>
            {messages.map((message, index) => {
              const targetId = currentUser.userType === 'worker' ? conversation.client_id : conversation.worker_id;
              const isMe = String(message.sender_id) !== String(targetId);
              return (
                <motion.div
                  key={message.id || index}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  layout
                >
                  <div className={`group relative max-w-[85%] md:max-w-[70%] px-4 py-2.5 rounded-2xl shadow-sm ${
                    isMe 
                      ? 'bg-emerald-600 text-white rounded-tr-none' 
                      : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-none border border-gray-100 dark:border-gray-700'
                  }`}>
                    {message.image_url && (
                      <img src={message.image_url} alt="upload" className="rounded-lg mb-2 max-w-full" />
                    )}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.message}</p>
                    <div className={`text-[10px] mt-1 flex items-center gap-1 ${isMe ? 'text-emerald-100' : 'text-gray-400'}`}>
                      {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {otherTyping && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-gray-800 px-4 py-2 rounded-full shadow-sm border dark:border-gray-700">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white dark:bg-gray-900 p-4 border-t dark:border-gray-800">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <ImageUploadButton onFileSelect={handleImageUpload} disabled={uploadingImage} />
          <div className="flex-1 relative">
            <Input
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                if (e.target.value) startTyping();
                else stopTyping();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Type a message..."
              className="pr-12 h-11 bg-gray-100 dark:bg-gray-800 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-emerald-500"
              disabled={uploadingImage || isSending}
            />
            <Button
              onClick={handleSend}
              disabled={!newMessage.trim() || uploadingImage || isSending}
              size="icon"
              className="absolute right-1 top-1 h-9 w-9 rounded-xl bg-emerald-600 hover:bg-emerald-700"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
