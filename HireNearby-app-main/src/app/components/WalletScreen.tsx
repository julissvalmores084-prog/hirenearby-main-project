import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Coins, 
  Plus, 
  ArrowDownToLine, 
  History, 
  CreditCard, 
  Smartphone,
  Building2,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { User, Transaction } from '../App';
import { api } from '../api/client';
import { toast } from 'sonner';

interface WalletScreenProps {
  user: User;
  onBack: () => void;
  onBalanceUpdate?: (newBalance: number) => void;
}

const paymentMethods = [
  { id: 'gcash', name: 'GCash', icon: Smartphone, color: 'bg-blue-500' },
  { id: 'maya', name: 'Maya', icon: CreditCard, color: 'bg-green-500' },
  { id: 'bpi', name: 'BPI', icon: Building2, color: 'bg-red-500' },
  { id: 'bdo', name: 'BDO', icon: Building2, color: 'bg-blue-600' },
  { id: 'unionbank', name: 'UnionBank', icon: Building2, color: 'bg-red-600' },
  { id: 'card', name: 'Credit/Debit Card', icon: CreditCard, color: 'bg-purple-500' },
];

// Coin packages for recharge
const coinPackages = [
  { coins: 100, price: 100, bonus: 0 },
  { coins: 500, price: 500, bonus: 25 },
  { coins: 1000, price: 1000, bonus: 100 },
  { coins: 2000, price: 2000, bonus: 300 },
  { coins: 5000, price: 5000, bonus: 1000 },
];

export default function WalletScreen({ user, onBack, onBalanceUpdate }: WalletScreenProps) {
  const [balance, setBalance] = useState(user.coinBalance || 0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Recharge state
  const [selectedPackage, setSelectedPackage] = useState<typeof coinPackages[0] | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  
  // Withdrawal state
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('');
  const [accountNumber, setAccountNumber] = useState('');

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    // For demo users, use local data
    if (user.id.startsWith('demo-')) {
      setBalance(user.coinBalance || 0);
      setTransactions([]);
      return;
    }

    setLoading(true);
    try {
      const data = await api.getWalletData();
      setBalance(data.balance || 0);
      setTransactions(data.transactions || []);
    } catch (error) {
      console.error('Failed to load wallet data:', error);
      toast.error('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const handleRecharge = async () => {
    if (!selectedPackage && !customAmount) {
      toast.error('Please select a package or enter an amount');
      return;
    }
    if (!selectedPaymentMethod) {
      toast.error('Please select a payment method');
      return;
    }

    const amount = selectedPackage ? selectedPackage.coins + selectedPackage.bonus : parseInt(customAmount);
    const price = selectedPackage ? selectedPackage.price : parseInt(customAmount);

    if (user.id.startsWith('demo-')) {
      // Demo mode - instant success
      setBalance(balance + amount);
      toast.success(`Successfully recharged ${amount} coins!`);
      setActiveTab('overview');
      setSelectedPackage(null);
      setCustomAmount('');
      setSelectedPaymentMethod('');
      return;
    }

    setLoading(true);
    try {
      const result = await api.rechargeCoins({
        amount,
        price,
        paymentMethod: selectedPaymentMethod,
      });
      setBalance(result.balance);
      toast.success(`Successfully recharged ${amount} coins!`);
      loadWalletData();
      setActiveTab('overview');
      setSelectedPackage(null);
      setCustomAmount('');
      setSelectedPaymentMethod('');
      if (onBalanceUpdate) {
        onBalanceUpdate(result.balance);
      }
    } catch (error: any) {
      toast.error(error.message || 'Recharge failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const amount = parseInt(withdrawAmount);
    
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (amount > balance) {
      toast.error('Insufficient balance');
      return;
    }
    if (!withdrawMethod) {
      toast.error('Please select a withdrawal method');
      return;
    }
    if (!accountNumber) {
      toast.error('Please enter your account number');
      return;
    }

    if (user.id.startsWith('demo-')) {
      // Demo mode - instant success
      setBalance(balance - amount);
      toast.success(`Withdrawal request for ${amount} coins submitted!`);
      setActiveTab('overview');
      setWithdrawAmount('');
      setWithdrawMethod('');
      setAccountNumber('');
      return;
    }

    setLoading(true);
    try {
      const result = await api.withdrawCoins({
        amount,
        method: withdrawMethod,
        accountNumber,
      });
      setBalance(result.balance);
      toast.success('Withdrawal request submitted successfully!');
      loadWalletData();
      setActiveTab('overview');
      setWithdrawAmount('');
      setWithdrawMethod('');
      setAccountNumber('');
      if (onBalanceUpdate) {
        onBalanceUpdate(result.balance);
      }
    } catch (error: any) {
      toast.error(error.message || 'Withdrawal failed');
    } finally {
      setLoading(false);
    }
  };

  const getTransactionIcon = (type: string, status: string) => {
    if (status === 'failed') return <XCircle className="w-5 h-5 text-red-500" />;
    if (status === 'pending') return <Clock className="w-5 h-5 text-yellow-500" />;
    
    switch (type) {
      case 'recharge':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'payment':
        return <TrendingDown className="w-5 h-5 text-red-500" />;
      case 'received':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'withdrawal':
        return <TrendingDown className="w-5 h-5 text-orange-500" />;
      default:
        return <CheckCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 pt-12 pb-32 px-6">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-white hover:bg-white/20 mb-6"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm mb-4">
              <Coins className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">My Wallet</h1>
            <p className="text-white/80">Manage your coin balance and transactions</p>
          </motion.div>
        </div>
      </div>

      {/* Balance Card */}
      <div className="max-w-4xl mx-auto px-6 -mt-20 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="p-8 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl border-0 shadow-2xl">
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-2">Available Balance</p>
              <div className="flex items-center justify-center gap-3 mb-6">
                <Coins className="w-10 h-10 text-yellow-500" />
                <span className="text-5xl font-bold bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
                  {balance.toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                1 Coin = ₱1 PHP
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="max-w-4xl mx-auto px-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className={`grid w-full ${user.userType === 'worker' ? 'grid-cols-3' : 'grid-cols-3'} mb-6`}>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="recharge">
              <Plus className="w-4 h-4 mr-2" />
              Recharge
            </TabsTrigger>
            {user.userType === 'worker' ? (
              <TabsTrigger value="withdraw">
                <ArrowDownToLine className="w-4 h-4 mr-2" />
                Withdraw
              </TabsTrigger>
            ) : (
              <TabsTrigger value="history">
                <History className="w-4 h-4 mr-2" />
                History
              </TabsTrigger>
            )}
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Button
                size="lg"
                onClick={() => setActiveTab('recharge')}
                className="h-24 flex-col bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              >
                <Plus className="w-6 h-6 mb-2" />
                Recharge Coins
              </Button>
              {user.userType === 'worker' && (
                <Button
                  size="lg"
                  onClick={() => setActiveTab('withdraw')}
                  className="h-24 flex-col bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                >
                  <ArrowDownToLine className="w-6 h-6 mb-2" />
                  Withdraw Funds
                </Button>
              )}
            </div>

            {/* Recent Transactions */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <History className="w-5 h-5" />
                Recent Transactions
              </h3>
              <div className="space-y-3">
                {transactions.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No transactions yet</p>
                ) : (
                  transactions.slice(0, 5).map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {getTransactionIcon(transaction.type, transaction.status)}
                        <div>
                          <p className="font-medium">{transaction.description}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(transaction.timestamp).toLocaleDateString('en-PH', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.type === 'received' || transaction.type === 'recharge'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {transaction.type === 'received' || transaction.type === 'recharge' ? '+' : '-'}
                          {transaction.amount} coins
                        </p>
                        <p className="text-xs text-gray-500 capitalize">{transaction.status}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Recharge Tab */}
          <TabsContent value="recharge" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Select a Package</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {coinPackages.map((pkg) => (
                  <motion.button
                    key={pkg.coins}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectedPackage(pkg);
                      setCustomAmount('');
                    }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedPackage?.coins === pkg.coins
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center justify-center mb-2">
                      <Coins className="w-6 h-6 text-yellow-500 mr-2" />
                      <span className="text-2xl font-bold">{pkg.coins}</span>
                    </div>
                    {pkg.bonus > 0 && (
                      <div className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full mb-2">
                        +{pkg.bonus} bonus!
                      </div>
                    )}
                    <p className="text-sm text-gray-600 dark:text-gray-400">₱{pkg.price}</p>
                  </motion.button>
                ))}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Or enter custom amount</label>
                <Input
                  type="number"
                  placeholder="Enter amount in coins"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setSelectedPackage(null);
                  }}
                  className="text-lg"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-3">Select Payment Method</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {paymentMethods.map((method) => {
                    const Icon = method.icon;
                    return (
                      <motion.button
                        key={method.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedPaymentMethod(method.id)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedPaymentMethod === method.id
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full ${method.color} flex items-center justify-center mx-auto mb-2`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <p className="text-sm font-medium">{method.name}</p>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <Button
                size="lg"
                onClick={handleRecharge}
                disabled={loading || (!selectedPackage && !customAmount) || !selectedPaymentMethod}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                {loading ? 'Processing...' : 'Recharge Now'}
              </Button>
            </Card>
          </TabsContent>

          {/* Withdraw Tab */}
          {user.userType === 'worker' && (
            <TabsContent value="withdraw" className="space-y-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Withdraw Funds</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                  Convert your coins to PHP and withdraw to your account. Processing time: 1-3 business days.
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Amount (Coins)</label>
                    <Input
                      type="number"
                      placeholder="Enter amount to withdraw"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      max={balance}
                      className="text-lg"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Available: {balance} coins (₱{balance})
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-3">Withdrawal Method</label>
                    <div className="grid grid-cols-2 gap-3">
                      {paymentMethods.map((method) => {
                        const Icon = method.icon;
                        return (
                          <motion.button
                            key={method.id}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setWithdrawMethod(method.id)}
                            className={`p-3 rounded-lg border-2 transition-all ${
                              withdrawMethod === method.id
                                ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                                : 'border-gray-200 dark:border-gray-700 hover:border-orange-300'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className={`w-8 h-8 rounded-full ${method.color} flex items-center justify-center`}>
                                <Icon className="w-4 h-4 text-white" />
                              </div>
                              <p className="text-sm font-medium">{method.name}</p>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Account Number / Mobile Number</label>
                    <Input
                      type="text"
                      placeholder="Enter your account number"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                    />
                  </div>
                </div>

                <Button
                  size="lg"
                  onClick={handleWithdraw}
                  disabled={loading || !withdrawAmount || !withdrawMethod || !accountNumber}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                >
                  {loading ? 'Processing...' : 'Request Withdrawal'}
                </Button>
              </Card>
            </TabsContent>
          )}

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
              <div className="space-y-3">
                {transactions.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No transactions yet</p>
                ) : (
                  transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                    >
                      <div className="flex items-center gap-3">
                        {getTransactionIcon(transaction.type, transaction.status)}
                        <div>
                          <p className="font-medium">{transaction.description}</p>
                          {transaction.relatedUserName && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {transaction.type === 'payment' ? 'To: ' : 'From: '}
                              {transaction.relatedUserName}
                            </p>
                          )}
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(transaction.timestamp).toLocaleDateString('en-PH', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.type === 'received' || transaction.type === 'recharge'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {transaction.type === 'received' || transaction.type === 'recharge' ? '+' : '-'}
                          {transaction.amount} coins
                        </p>
                        <p className="text-xs text-gray-500 capitalize">{transaction.status}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}