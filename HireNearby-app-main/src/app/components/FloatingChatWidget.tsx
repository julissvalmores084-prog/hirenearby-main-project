import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare } from 'lucide-react';
import { Button } from './ui/button';

interface FloatingChatWidgetProps {
  unreadCount?: number;
  onNavigateToMessages?: () => void;
}

export default function FloatingChatWidget({ 
  unreadCount = 0,
  onNavigateToMessages
}: FloatingChatWidgetProps) {
  // Only show the floating button/widget if we have unread messages
  if (unreadCount === 0) return null;

  return (
    <motion.div 
      className="fixed bottom-6 right-6 z-50"
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <Button
        onClick={() => onNavigateToMessages?.()}
        className="w-16 h-16 p-0 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-2xl border-4 border-white dark:border-gray-800 relative"
        size="icon"
      >
        <MessageSquare className="w-7 h-7 text-white" />
        
        {/* Notification Badge with Pop Animation */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={unreadCount}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800"
            initial={{ scale: 0, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.div>
        </AnimatePresence>
      </Button>
    </motion.div>
  );
}
