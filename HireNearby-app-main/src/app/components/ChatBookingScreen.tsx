import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Send, Calendar, Clock, Wallet, Loader2, MessageSquare, Check, CheckCheck } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Worker, User, Booking } from '../App';
import CoinPayment from './CoinPayment';
import { api, type Message } from '../api/client';
import { toast } from 'sonner';
import ImageUploadButton from './chat/ImageUploadButton';
import { useChatRealtime } from '../hooks/useChatRealtime';

interface ChatBookingScreenProps {
  worker: Worker;
  currentUser: User;
  booking: Booking;
  onUpdateBooking: (booking: Booking) => void;
  onConfirmBooking: () => void;
  onBack: () => void;
}

function ErrorBoundary({ children }: { children: React.ReactNode }) {
  try {
    return <>{children}</>;
  } catch (err) {
    return <div className="p-4 text-red-500">Something went wrong in the chat.</div>;
  }
}

export default function ChatBookingScreen({
  worker,
  currentUser,
  booking,
  onUpdateBooking,
  onConfirmBooking,
  onBack,
}: ChatBookingScreenProps) {
  const [hours, setHours] = useState(booking.hours?.toString() || '1');
  const [messageText, setMessageText] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [avatarImg, setAvatarImg] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const fetchImage = async () => {
      // In our setup, 'worker' prop always represents the counterpart (Other user)
      const targetId = worker.id;
      if (!targetId) return;
      try {
        const url = await api.getProfilePicture(targetId);
        if (url) setAvatarImg(url);
      } catch (e) {}
    };
    fetchImage();
  }, [worker]);

  // Use real-time chat hook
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
    conversationId: booking.id || null,
    currentUserId: currentUser.id 
  });

  const formatPHP = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
    }).format(value);
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;

    if (!booking.id) {
       toast.error("Conversation not initialized yet.");
       return;
    }

    await sendMessage(messageText);
    setMessageText('');
    stopTyping();
  };

  const handleUploadImage = async (file: File) => {
    if (!file || !booking.id) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPG, PNG, or WEBP allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be below 5MB.');
      return;
    }
    
    try {
      setUploadingImage(true);
      await api.sendImageMessage(booking.id, file, file.type.includes('png') ? 'png' : 'webp');
      toast.success('Image sent');
    } catch {
      toast.error('Failed to upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDateSelect = (date: string) => {
    onUpdateBooking({
      ...booking,
      date,
    });
    setShowDatePicker(false);
  };

  const handleTimeSelect = (time: string) => {
    onUpdateBooking({
      ...booking,
      time,
    });
    setShowTimePicker(false);
  };

  const handlePaymentComplete = (paymentData: any) => {
    onUpdateBooking({
      ...booking,
      isPaid: true,
      paymentMethod: paymentData.method,
      totalAmount: parseFloat(hours) * worker.hourlyRate,
      hours: parseFloat(hours),
    });
    setShowPayment(false);
    onConfirmBooking();
  };

  const totalAmount = parseFloat(hours || '0') * worker.hourlyRate;
  const isClient = currentUser.userType === 'client';
  const canConfirmBooking = isClient && booking.date && booking.time && hours && parseFloat(hours) > 0;

  if (showPayment) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
            <motion.button
              onClick={() => setShowPayment(false)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowLeft className="w-6 h-6 dark:text-white" />
            </motion.button>
            <h1 className="text-xl font-bold dark:text-white">Complete Booking</h1>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-6 py-8">
          <CoinPayment
            amount={totalAmount}
            workerName={worker.name}
            workerId={worker.id}
            hours={parseFloat(hours)}
            currentUserBalance={currentUser.coinBalance || 0}
            onPaymentComplete={handlePaymentComplete}
            onCancel={() => setShowPayment(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b dark:border-gray-800 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-4">
          <motion.button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowLeft className="w-6 h-6 dark:text-white" />
          </motion.button>
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="relative">
              {avatarImg ? (
                <img src={avatarImg} alt="Avatar" className="w-10 h-10 rounded-full object-cover shadow-inner border border-white dark:border-gray-800" />
              ) : (
                <motion.div
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold flex-shrink-0"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                >
                  {worker.name.charAt(0)}
                </motion.div>
              )}
            </div>
            <div className="min-w-0">
              <h1 className="font-bold dark:text-white leading-none truncate">{worker.name}</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{worker.service}</p>
            </div>
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-full">
              {formatPHP(worker.hourlyRate)}/hr
            </p>
          </div>
        </div>
      </div>

      {/* Booking Details Compact */}
      {isClient && (
        <div className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-800 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={booking.date ? "default" : "outline"}
              size="sm"
              onClick={() => isClient && setShowDatePicker(!showDatePicker)}
              className="rounded-full text-xs h-8"
              disabled={!isClient}
            >
              <Calendar className="w-3 h-3 mr-1" />
              {booking.date || 'Pick Date'}
            </Button>
            
            <Button
              variant={booking.time ? "default" : "outline"}
              size="sm"
              onClick={() => isClient && setShowTimePicker(!showTimePicker)}
              className="rounded-full text-xs h-8"
              disabled={!isClient}
            >
              <Clock className="w-3 h-3 mr-1" />
              {booking.time || 'Pick Time'}
            </Button>

            <div className="flex-1 min-w-[120px]">
              <div className="flex items-center bg-white dark:bg-gray-800 rounded-full px-3 py-1 border dark:border-gray-700 h-8">
                <span className="text-xs text-gray-500 mr-2">Hrs:</span>
                <input
                  type="number"
                  value={hours}
                  onChange={(e) => {
                    const val = typeof e.target.value === 'string' ? e.target.value : '0';
                    setHours(val);
                    onUpdateBooking({
                      ...booking,
                      hours: parseFloat(val) || 0,
                      totalAmount: (parseFloat(val) || 0) * worker.hourlyRate
                    });
                  }}
                  className="bg-transparent border-none outline-none w-full text-xs font-semibold dark:text-white disabled:opacity-70 disabled:cursor-not-allowed"
                  placeholder="0"
                  min="1"
                  disabled={!isClient}
                />
              </div>
            </div>

            {hours && parseFloat(hours) > 0 && (
              <div className="flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 px-3 h-8 bg-blue-50 dark:bg-blue-900/30 rounded-full border border-blue-100 dark:border-blue-900">
                Total: {formatPHP(totalAmount)}
              </div>
            )}
          </div>

          <AnimatePresence>
            {(showDatePicker || showTimePicker) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3"
              >
                {showDatePicker && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
                    {Array.from({ length: 6 }).map((_, i) => {
                      const date = new Date();
                      date.setDate(date.getDate() + i + 1);
                      const dateStr = date.toISOString().split('T')[0];
                      return (
                        <button
                          key={dateStr}
                          onClick={() => handleDateSelect(dateStr)}
                          className="text-[10px] py-2 px-1 rounded-lg border dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors dark:text-gray-300"
                        >
                          {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </button>
                      );
                    })}
                  </div>
                )}
                {showTimePicker && (
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pt-2">
                    {['9 AM', '10 AM', '11 AM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'].map((t) => (
                      <button
                        key={t}
                        onClick={() => handleTimeSelect(t)}
                        className="text-[10px] py-2 px-1 rounded-lg border dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors dark:text-gray-300"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50/30 dark:bg-gray-950/30">
        <div className="max-w-4xl mx-auto space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin mb-2" />
              <p className="text-sm">Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400 dark:text-gray-600">
              <MessageSquare className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm">No messages yet. Say hi!</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isMe = message.sender_id && currentUser?.id && 
                           String(message.sender_id).toLowerCase().trim() === String(currentUser.id).toLowerCase().trim();
              return (
                <motion.div
                  key={message.id || index}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                >
                  <div className={`group relative max-w-[85%] md:max-w-[70%] px-4 py-2.5 rounded-2xl shadow-sm ${
                    isMe 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-none border border-gray-100 dark:border-gray-700'
                  }`}>
                    {message.image_url && (
                      <img src={message.image_url} alt="upload" className="rounded-lg mb-2 max-w-full hover:opacity-90 transition-opacity" />
                    )}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.message}</p>
                    <div className={`text-[10px] mt-1 flex items-center justify-between gap-1 ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                      <span>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {isMe && (
                        <span className="ml-1 opacity-70 italic font-medium">
                          {message.read ? 'Seen' : 'Sent'}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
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

      {/* Footer / Input Area */}
      <div className="p-4 border-t dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto flex flex-col gap-3">
          {canConfirmBooking && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-1"
            >
              <Button
                onClick={() => setShowPayment(true)}
                className="w-full bg-green-600 hover:bg-green-700 text-white rounded-xl h-11 shadow-lg shadow-green-600/20"
              >
                <Wallet className="w-4 h-4 mr-2" />
                Confirm & Pay {formatPHP(totalAmount)}
              </Button>
            </motion.div>
          )}

          <div className="flex items-center gap-2">
            <ImageUploadButton onFileSelect={handleUploadImage} disabled={uploadingImage} />
            <div className="flex-1 relative">
              <Input
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  if (e.target.value) startTyping();
                  else stopTyping();
                }}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                placeholder="Type a message..."
                className="pr-12 h-11 bg-gray-100 dark:bg-gray-800 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-blue-500"
                disabled={isSending || uploadingImage}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!messageText.trim() || isSending || uploadingImage}
                size="icon"
                className="absolute right-1 top-1 h-9 w-9 rounded-xl bg-blue-600 hover:bg-blue-700"
              >
                {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </ErrorBoundary>
  );
}