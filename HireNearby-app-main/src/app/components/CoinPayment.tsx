import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Coins, Check, AlertCircle, Wallet } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { api } from '../api/client';
import { toast } from 'sonner';

interface CoinPaymentProps {
  amount: number; // in coins
  workerName: string;
  workerId: string;
  hours: number;
  currentUserBalance: number;
  onPaymentComplete: (paymentData: any) => void;
  onCancel: () => void;
}

export default function CoinPayment({
  amount,
  workerName,
  workerId,
  hours,
  currentUserBalance,
  onPaymentComplete,
  onCancel,
}: CoinPaymentProps) {
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const hasEnoughBalance = currentUserBalance >= amount;

  const handlePayment = async () => {
    if (!hasEnoughBalance) {
      toast.error('Insufficient coin balance. Please recharge your wallet.');
      return;
    }

    setLoading(true);
    try {
      // Handle demo users
      if (workerId.startsWith('demo-')) {
        toast.success(`Successfully paid ${amount} coins to ${workerName}!`);
        setShowConfirmation(true);
        setLoading(false);
        return;
      }

      // Send coins to the worker
      await api.sendCoins({
        recipientId: workerId,
        amount,
        description: `Payment for ${hours} hour(s) of service`,
      });

      toast.success(`Successfully paid ${amount} coins to ${workerName}!`);
      setShowConfirmation(true);
    } catch (error: any) {
      console.error('Payment failed:', error);
      toast.error(error.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (showConfirmation) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex items-center justify-center"
        >
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
        </motion.div>

        <div className="text-center">
          <h3 className="text-2xl font-bold mb-2 dark:text-white">Payment Successful!</h3>
          <p className="text-gray-600 dark:text-gray-400">
            You have successfully paid {amount} coins to {workerName}
          </p>
        </div>

        <Button onClick={() => onPaymentComplete({ method: 'coins', amount })} className="w-full">
          Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
            <Coins className="w-8 h-8 text-white" />
          </div>
        </div>

        <h3 className="text-xl font-semibold text-center mb-2 dark:text-white">
          Pay with Coins
        </h3>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
          Send coins directly to {workerName}
        </p>

        <div className="space-y-4">
          {/* Current Balance */}
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Your Balance</span>
            </div>
            <span className="font-semibold dark:text-white flex items-center gap-1">
              <Coins className="w-4 h-4 text-yellow-500" />
              {currentUserBalance.toLocaleString()}
            </span>
          </div>

          {/* Payment Amount */}
          <div className="border-2 border-purple-500 dark:border-purple-400 rounded-lg p-6 bg-purple-50 dark:bg-purple-900/20">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Amount to Pay</p>
              <div className="flex items-center justify-center gap-2">
                <Coins className="w-8 h-8 text-yellow-500" />
                <span className="text-4xl font-bold bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
                  {amount.toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {hours} hour(s) × {(amount / hours).toLocaleString()} coins/hr
              </p>
            </div>
          </div>

          {/* Balance After Payment */}
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-sm text-gray-600 dark:text-gray-400">Balance After Payment</span>
            <span className={`font-semibold flex items-center gap-1 ${
              hasEnoughBalance ? 'dark:text-white' : 'text-red-600 dark:text-red-400'
            }`}>
              <Coins className="w-4 h-4 text-yellow-500" />
              {hasEnoughBalance 
                ? (currentUserBalance - amount).toLocaleString()
                : '0'
              }
            </span>
          </div>

          {/* Insufficient Balance Warning */}
          {!hasEnoughBalance && (
            <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-300">
                  Insufficient Balance
                </p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  You need {(amount - currentUserBalance).toLocaleString()} more coins. 
                  Please recharge your wallet first.
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={onCancel}
          className="flex-1"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          onClick={handlePayment}
          className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
          disabled={loading || !hasEnoughBalance}
        >
          {loading ? 'Processing...' : `Pay ${amount.toLocaleString()} Coins`}
        </Button>
      </div>

      {/* Info Text */}
      <p className="text-xs text-center text-gray-500 dark:text-gray-400">
        By confirming this payment, you agree to send {amount} coins to {workerName}. 
        This transaction cannot be reversed.
      </p>
    </div>
  );
}