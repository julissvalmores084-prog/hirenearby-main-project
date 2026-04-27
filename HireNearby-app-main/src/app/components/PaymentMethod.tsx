import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, Wallet, Building2, Smartphone, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

interface PaymentMethodProps {
  amount: number;
  workerName: string;
  hours: number;
  onPaymentComplete: (paymentData: {
    method: string;
    amount: number;
    currency: 'PHP';
    timestamp: Date;
  }) => void;
  onCancel: () => void;
}

const paymentMethods = [
  {
    id: 'gcash',
    name: 'GCash',
    icon: Smartphone,
    description: 'Pay using GCash wallet',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
  },
  {
    id: 'paymaya',
    name: 'PayMaya',
    icon: CreditCard,
    description: 'Pay using PayMaya',
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
  },
  {
    id: 'bank',
    name: 'Bank Transfer',
    icon: Building2,
    description: 'Direct bank transfer',
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
  },
  {
    id: 'cash',
    name: 'Cash',
    icon: Wallet,
    description: 'Pay in cash upon service',
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
  },
];

export default function PaymentMethod({
  amount,
  workerName,
  hours,
  onPaymentComplete,
  onCancel,
}: PaymentMethodProps) {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [accountNumber, setAccountNumber] = useState('');

  const formatPHP = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
    }).format(value);
  };

  const handlePayment = () => {
    if (!selectedMethod) {
      alert('Please select a payment method');
      return;
    }

    if ((selectedMethod === 'gcash' || selectedMethod === 'paymaya') && !accountNumber) {
      alert('Please enter your account number');
      return;
    }

    setIsProcessing(true);
    setPaymentStatus('processing');

    // Simulate payment processing
    setTimeout(() => {
      setPaymentStatus('success');
      setIsProcessing(false);

      setTimeout(() => {
        onPaymentComplete({
          method: selectedMethod,
          amount,
          currency: 'PHP',
          timestamp: new Date(),
        });
      }, 2000);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      {/* Payment Summary */}
      <motion.div
        className="bg-gradient-to-br from-blue-500 to-purple-600 dark:from-purple-700 dark:to-indigo-900 rounded-2xl p-6 text-white"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ transformStyle: 'preserve-3d' }}
        whileHover={{ scale: 1.02, rotateY: 2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm opacity-90 mb-1">Total Amount</p>
            <motion.p
              className="text-4xl font-bold"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            >
              {formatPHP(amount)}
            </motion.p>
          </div>
          <motion.div
            className="bg-white/20 rounded-full p-4"
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6 }}
          >
            <Wallet className="w-8 h-8" />
          </motion.div>
        </div>
        
        <div className="space-y-2 pt-4 border-t border-white/20">
          <div className="flex justify-between text-sm">
            <span className="opacity-90">Worker:</span>
            <span className="font-semibold">{workerName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="opacity-90">Hours:</span>
            <span className="font-semibold">{hours} {hours === 1 ? 'hour' : 'hours'}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="opacity-90">Rate per hour:</span>
            <span className="font-semibold">{formatPHP(amount / hours)}</span>
          </div>
        </div>
      </motion.div>

      {/* Payment Methods */}
      <div className="space-y-3">
        <Label className="text-lg font-semibold dark:text-white">Select Payment Method</Label>
        <RadioGroup value={selectedMethod} onValueChange={setSelectedMethod}>
          {paymentMethods.map((method, index) => {
            const Icon = method.icon;
            return (
              <motion.div
                key={method.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <motion.label
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedMethod === method.id
                      ? 'border-blue-500 dark:border-purple-500 bg-blue-50 dark:bg-purple-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-purple-600'
                  }`}
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <RadioGroupItem value={method.id} id={method.id} />
                  
                  <div className={`${method.bgColor} rounded-full p-3`}>
                    <Icon className={`w-6 h-6 ${method.color}`} />
                  </div>

                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {method.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {method.description}
                    </p>
                  </div>

                  {selectedMethod === method.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200 }}
                    >
                      <CheckCircle2 className="w-6 h-6 text-blue-600 dark:text-purple-400" />
                    </motion.div>
                  )}
                </motion.label>
              </motion.div>
            );
          })}
        </RadioGroup>
      </div>

      {/* Account Number Input (for GCash and PayMaya) */}
      <AnimatePresence>
        {(selectedMethod === 'gcash' || selectedMethod === 'paymaya') && (
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Label htmlFor="accountNumber" className="dark:text-gray-200">
              {selectedMethod === 'gcash' ? 'GCash' : 'PayMaya'} Mobile Number
            </Label>
            <Input
              id="accountNumber"
              type="tel"
              placeholder="09XX XXX XXXX"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Status */}
      <AnimatePresence>
        {paymentStatus !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl border ${
              paymentStatus === 'success'
                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                : paymentStatus === 'error'
                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
            }`}
          >
            <div className="flex items-center gap-3">
              {paymentStatus === 'processing' && (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Loader2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </motion.div>
                  <div>
                    <p className="font-semibold text-blue-900 dark:text-blue-300">
                      Processing Payment...
                    </p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Please wait while we process your payment
                    </p>
                  </div>
                </>
              )}
              {paymentStatus === 'success' && (
                <>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                  >
                    <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </motion.div>
                  <div>
                    <p className="font-semibold text-green-900 dark:text-green-300">
                      Payment Successful!
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Your booking has been confirmed
                    </p>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isProcessing}
            className="w-full h-12 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Cancel
          </Button>
        </motion.div>
        
        <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            onClick={handlePayment}
            disabled={isProcessing || !selectedMethod}
            className="w-full h-12 relative overflow-hidden"
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Loader2 className="w-5 h-5" />
                </motion.div>
                Processing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Wallet className="w-5 h-5" />
                Pay {formatPHP(amount)}
              </span>
            )}

            {/* Animated Background */}
            {paymentStatus === 'processing' && (
              <motion.div
                className="absolute inset-0 bg-blue-400 dark:bg-blue-600 opacity-20"
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
            )}
          </Button>
        </motion.div>
      </div>

      {/* Security Notice */}
      <motion.div
        className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <AlertCircle className="w-5 h-5 text-gray-600 dark:text-gray-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Your payment information is secure and encrypted. We never store your payment details.
        </p>
      </motion.div>
    </div>
  );
}
