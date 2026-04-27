import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api/client';
import type { Message } from '../api/client';
import { toast } from 'sonner';

interface UseChatRealtimeProps {
  conversationId: string | null;
  currentUserId: string | null;
}

export function useChatRealtime({ conversationId, currentUserId }: UseChatRealtimeProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const subscriptionRef = useRef<(() => void) | null>(null);
  const typingSubscriptionRef = useRef<(() => void) | null>(null);

  // Scroll to bottom
  const scrollToBottom = React.useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Set up subscription
  useEffect(() => {
    if (!conversationId || !currentUserId) {
      setMessages([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    let isMounted = true;

    // Clean up previous subscriptions
    if (subscriptionRef.current) subscriptionRef.current();
    if (typingSubscriptionRef.current) typingSubscriptionRef.current();

    api.subscribeToMessages(conversationId, (newMessages) => {
      if (isMounted) {
        setMessages(newMessages);
        setIsLoading(false);
      }
    }).then((cleanup) => {
      if (isMounted) {
        subscriptionRef.current = cleanup;
      } else {
        cleanup();
      }
    }).catch(err => {
      if (isMounted) {
        setError('Failed to subscribe to messages');
        setIsLoading(false);
      }
    });

    api.subscribeToTyping(conversationId, currentUserId, (typing) => {
      if (isMounted) setOtherTyping(typing);
    }).then(cleanup => {
      if (isMounted) {
        typingSubscriptionRef.current = cleanup;
      } else {
        cleanup();
      }
    });

    return () => {
      isMounted = false;
      if (subscriptionRef.current) {
        subscriptionRef.current();
        subscriptionRef.current = null;
      }
      if (typingSubscriptionRef.current) {
        typingSubscriptionRef.current();
        typingSubscriptionRef.current = null;
      }
    };
  }, [conversationId, currentUserId]);

  const sendMessage = async (message: string) => {
    if (!message.trim() || !conversationId) return;

    setIsSending(true);
    try {
      await api.sendMessage(conversationId, message);
      // We don't need optimistic update here because subscription will handle it
      // and re-fetching is fast enough. But if we want it "instant":
      /*
      const optMsg: Message = {
        id: `temp-${Date.now()}`,
        conversation_id: conversationId,
        message,
        sender_id: 'me',
        sender_name: 'You',
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, optMsg]);
      */
    } catch (err: any) {
      console.error('SEND MESSAGE ERROR:', err);
      const dbErrorMsg = err?.message || 'Failed to send message';
      setError(dbErrorMsg);
      toast.error(`Database Error: ${dbErrorMsg}`);
    } finally {
      setIsSending(false);
    }
  };

  const startTyping = () => {
    if (!conversationId) return;
    api.sendTypingEvent(conversationId, true);
  };
  
  const stopTyping = () => {
    if (!conversationId) return;
    api.sendTypingEvent(conversationId, false);
  };

  return {
    messages,
    sendMessage,
    isLoading,
    isSending,
    otherTyping,
    error,
    scrollRef: messagesEndRef,
    startTyping,
    stopTyping,
    setMessages,
  };
}

