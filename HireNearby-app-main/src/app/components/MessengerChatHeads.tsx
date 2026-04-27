import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion/react';
import { MessageSquare, X, Send, Loader2, Minus, Check, CheckCheck } from 'lucide-react';
import { api, type Message, type Conversation, type Worker } from '../api/client';
import { useChatRealtime } from '../hooks/useChatRealtime';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner';

// --- Types ---
interface ChatHeadData {
  conversationId: string;
  userId: string;
  userName: string;
  userImage?: string;
  unreadCount: number;
  lastMessage?: string;
  isOnline?: boolean;
}

// --- Sound ---
const playNotificationSound = () => {
  try {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
    audio.volume = 0.5;
    audio.play();
  } catch (e) {
    console.warn("Sound blocked by browser policy");
  }
};

export default function MessengerChatHeads({ currentUser }: { currentUser: any }) {
  const [activeHeads, setActiveHeads] = useState<ChatHeadData[]>([]);
  const [selectedHead, setSelectedHead] = useState<ChatHeadData | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  
  // Check for mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Listen for global unread messages to spawn chat heads
  useEffect(() => {
    if (!currentUser?.id) return;

    const poll = async () => {
      try {
        const convs = currentUser.userType === 'worker' 
          ? await api.getWorkerConversations(currentUser.id)
          : await api.getClientConversations(currentUser.id);
        
        // Find convs with unread messages
        const withUnread = convs.filter(c => (c.unread_count || 0) > 0);
        
        setActiveHeads(prev => {
          const newHeads = [...prev];
          let updated = false;

          withUnread.forEach(c => {
            const userId = currentUser.id === c.worker_id ? c.client_id : c.worker_id;
            const userName = currentUser.id === c.worker_id ? c.client_name : c.worker_name;
            
            if (!newHeads.find(h => h.conversationId === c.id)) {
              newHeads.push({
                conversationId: c.id,
                userId,
                userName,
                unreadCount: c.unread_count || 0,
                lastMessage: c.last_message,
                isOnline: true
              });
              playNotificationSound();
              updated = true;
            } else {
              // Update unread count if changed
              const existing = newHeads.find(h => h.conversationId === c.id);
              if (existing && existing.unreadCount !== c.unread_count) {
                existing.unreadCount = c.unread_count || 0;
                existing.lastMessage = c.last_message;
                updated = true;
              }
            }
          });

          return updated ? [...newHeads].slice(-5) : prev; // Limit to 5
        });
      } catch (e) {}
    };

    const interval = setInterval(poll, 15000);
    poll();
    return () => clearInterval(interval);
  }, [currentUser]);

  if (!isMobile || !currentUser) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]">
      {/* Individual Chat Heads */}
      <AnimatePresence>
        {activeHeads.map((head, index) => (
          <ChatHead 
            key={head.conversationId} 
            head={head} 
            index={index}
            onSelect={() => setSelectedHead(head)}
            onRemove={() => setActiveHeads(prev => prev.filter(h => h.conversationId !== head.conversationId))}
          />
        ))}
      </AnimatePresence>

      {/* Messenger Window Pop-up */}
      <AnimatePresence>
        {selectedHead && (
          <MessengerWindow 
            head={selectedHead} 
            currentUser={currentUser}
            onClose={() => setSelectedHead(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Draggable Chat Head ---
function ChatHead({ head, index, onSelect, onRemove }: { 
  head: ChatHeadData; 
  index: number; 
  onSelect: () => void; 
  onRemove: () => void;
}) {
  const [avatar, setAvatar] = useState<string | null>(null);
  const isDragging = useRef(false);

  useEffect(() => {
    api.getProfilePicture(head.userId).then(setAvatar);
  }, [head.userId]);

  const handleDragEnd = (event: any, info: any) => {
    // Snap to left or right
    const screenWidth = window.innerWidth;
    const endX = info.point.x;
    const snapX = endX > screenWidth / 2 ? screenWidth - 70 : 10;
    
    // Save position (simple demo logic)
    localStorage.setItem(`pos_${head.conversationId}`, JSON.stringify({ x: snapX, y: info.point.y }));
    
    setTimeout(() => { isDragging.current = false; }, 100);
  };

  return (
    <motion.div
      drag
      dragElastic={0.1}
      dragMomentum={false}
      onDragStart={() => { isDragging.current = true; }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 0.9 }}
      className="absolute pointer-events-auto cursor-pointer"
      style={{ left: 20, top: 100 + index * 80 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
    >
      <div 
        className="relative group"
        onClick={() => { if (!isDragging.current) onSelect(); }}
      >
        <div className="w-16 h-16 rounded-full border-4 border-white dark:border-gray-800 shadow-xl overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600">
          {avatar ? (
            <img src={avatar} alt={head.userName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white font-bold text-xl">
              {head.userName.charAt(0)}
            </div>
          )}
        </div>

        {/* Online Status Dot */}
        <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />

        {/* Unread Badge */}
        {head.unreadCount > 0 && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800"
          >
            {head.unreadCount}
          </motion.div>
        )}

        {/* Remove Button (Hover/Optional) */}
        <button 
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="absolute -top-2 -left-2 bg-gray-900/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  );
}

// --- Pop-up Chat Window ---
function MessengerWindow({ head, currentUser, onClose }: { 
  head: ChatHeadData; 
  currentUser: any;
  onClose: () => void; 
}) {
  const [text, setText] = useState('');
  const { messages, sendMessage, isLoading, isSending, otherTyping, scrollRef, startTyping, stopTyping } = useChatRealtime({ 
    conversationId: head.conversationId,
    currentUserId: currentUser.id
  });

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage(text);
    setText('');
    stopTyping();
  };

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 top-1/4 bg-white dark:bg-gray-950 rounded-t-[32px] shadow-2xl z-[10000] flex flex-col pointer-events-auto border-t dark:border-gray-800"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
    >
      {/* Header */}
      <div className="p-4 border-b dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center font-bold text-blue-600">
            {head.userName.charAt(0)}
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white leading-none">{head.userName}</h3>
            <p className="text-[10px] text-green-500 font-medium mt-1">Active now</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <Minus className="w-5 h-5 text-gray-400" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <X className="w-5 h-5 text-gray-400" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gray-300" /></div>
        ) : (
          messages.map((m, i) => {
            const isMe = m.sender_id && currentUser?.id && 
                         String(m.sender_id).toLowerCase().trim() === String(currentUser.id).toLowerCase().trim();
            return (
              <motion.div 
                key={m.id || i}
                initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm relative ${
                  isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-none'
                }`}>
                  {m.message}
                  {isMe && (
                    <span className="absolute bottom-1 right-1 text-[8px] opacity-70 italic font-medium">
                      {m.read ? 'Seen' : 'Sent'}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
        {otherTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-2xl text-xs text-gray-500">
              Typing...
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 flex gap-2 items-center">
        <Input 
          value={text}
          onChange={(e) => { setText(e.target.value); if (e.target.value) startTyping(); else stopTyping(); }}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className="rounded-full bg-white dark:bg-gray-800 border-none h-11"
        />
        <Button onClick={handleSend} size="icon" className="rounded-full h-11 w-11 bg-blue-600">
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </motion.div>
  );
}
