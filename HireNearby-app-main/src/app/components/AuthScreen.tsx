import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Wrench, LogIn, UserPlus, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { UserType } from '../App';
import ThreeDBackground from './ThreeDBackground';
import { api } from '../api/client';

interface AuthScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onNavigateToSignUp: (userType: UserType) => void;
  onDemoLogin?: (type: UserType) => void;
}

export default function AuthScreen({ onLogin, onNavigateToSignUp, onDemoLogin }: AuthScreenProps) {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignUpOptions, setShowSignUpOptions] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onLogin(email, password);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthMessage('');
    try {
      await api.requestPasswordReset(forgotEmail.trim());
      setAuthMessage('Password reset link sent. Check your email.');
    } catch (error: any) {
      setAuthMessage(error?.message || 'Failed to send reset email.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPassword || resetPassword.length < 8) {
      setAuthMessage('Password must contain at least 8 characters.');
      return;
    }
    if (resetPassword !== resetConfirm) {
      setAuthMessage('Password confirmation does not match.');
      return;
    }
    setIsLoading(true);
    setAuthMessage('');
    try {
      await api.updatePassword(resetPassword);
      setAuthMessage('Password updated successfully. You can now log in.');
    } catch (error: any) {
      setAuthMessage(error?.message || 'Failed to update password.');
    } finally {
      setIsLoading(false);
    }
  };

  // Sign Up Options Screen (Client or Skilled Worker)
  if (showSignUpOptions) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 dark:from-purple-900 dark:to-indigo-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <ThreeDBackground />

        <motion.div
          className="bg-white dark:bg-gray-800 rounded-full p-8 shadow-2xl mb-8 relative z-10"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", duration: 1 }}
          whileHover={{ 
            scale: 1.1,
            rotateY: 180,
            transition: { duration: 0.6 }
          }}
          whileTap={{ scale: 0.95 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <Wrench className="w-24 h-24 text-blue-600 dark:text-purple-400" />
        </motion.div>

        <motion.h1
          className="text-5xl font-bold text-black mb-3 relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          HireNearby
        </motion.h1>
        
        <motion.p
          className="text-xl text-gray-900 dark:text-white mb-4 relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Your Local Skill Hub
        </motion.p>

        <motion.p
          className="text-lg text-gray-900 dark:text-white mb-12 relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Choose your account type
        </motion.p>
        
        <div className="w-full max-w-md space-y-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.02, rotateX: 5 }}
            whileTap={{ scale: 0.98 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <Button
              onClick={() => onNavigateToSignUp('client')}
              className="w-full h-14 text-lg bg-blue-500 dark:bg-purple-600 hover:bg-blue-400 dark:hover:bg-purple-500 text-white shadow-lg hover:shadow-xl transition-shadow"
            >
              <UserPlus className="w-6 h-6 mr-2" />
              Client
            </Button>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            whileHover={{ scale: 1.02, rotateX: 5 }}
            whileTap={{ scale: 0.98 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <Button
              onClick={() => onNavigateToSignUp('worker')}
              className="w-full h-14 text-lg bg-blue-500 dark:bg-purple-600 hover:bg-blue-400 dark:hover:bg-purple-500 text-white shadow-lg hover:shadow-xl transition-shadow"
            >
              <UserPlus className="w-6 h-6 mr-2" />
              Skilled Worker
            </Button>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              onClick={() => setShowSignUpOptions(false)}
              variant="outline"
              className="w-full h-14 text-lg bg-transparent border-2 border-white text-white hover:bg-white/10 dark:border-purple-300 dark:text-purple-200 shadow-lg hover:shadow-xl transition-all"
            >
              Back
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  // Login Form Screen
  if (showLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 dark:from-purple-900 dark:to-indigo-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <ThreeDBackground />
        <motion.div
          className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 relative z-10"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
        >
          <div className="flex justify-center mb-6">
            <motion.div
              className="bg-blue-100 dark:bg-gray-700 rounded-full p-4"
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6 }}
            >
              <Wrench className="w-12 h-12 text-blue-600 dark:text-purple-400" />
            </motion.div>
          </div>
          
          <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">Welcome Back</h2>
          <p className="text-center text-gray-600 dark:text-gray-300 mb-8">Log in to your account</p>
          
          {showForgot ? (
            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="forgot-email" className="dark:text-gray-200">Email</Label>
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                  className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>
              <Button type="submit" className="w-full h-12 text-lg dark:bg-purple-600 dark:hover:bg-purple-500">
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForgot(false)}
                className="w-full h-12 text-lg dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Back to Login
              </Button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="dark:text-gray-200">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="dark:text-gray-200">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="dark:bg-gray-700 dark:text-white dark:border-gray-600 pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:opacity-70 transition-opacity"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5 text-gray-500 dark:text-gray-400" /> : <Eye className="w-5 h-5 text-gray-500 dark:text-gray-400" />}
                </button>
              </div>
            </div>
            
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button type="submit" className="w-full h-12 text-lg dark:bg-purple-600 dark:hover:bg-purple-500">
                <LogIn className="w-5 h-5 mr-2" />
                {isLoading ? 'Logging in...' : 'Log In'}
              </Button>
            </motion.div>
            <button
              type="button"
              onClick={() => setShowForgot(true)}
              className="w-full text-sm text-blue-600 dark:text-purple-300 hover:underline"
            >
              Forgot password?
            </button>
            
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowLogin(false)}
                className="w-full h-12 text-lg dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Back
              </Button>
            </motion.div>
          </form>
          )}
          <form onSubmit={handleResetPassword} className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-3">
            <p className="text-xs text-gray-500 dark:text-gray-400">If you opened this page from a reset link, set a new password:</p>
            <Input
              type="password"
              placeholder="New password"
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
            />
            <Input
              type="password"
              placeholder="Confirm new password"
              value={resetConfirm}
              onChange={(e) => setResetConfirm(e.target.value)}
              className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
            />
            <Button type="submit" variant="secondary" className="w-full">
              {isLoading ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
          {authMessage && (
            <p className="mt-4 text-sm text-center text-blue-700 dark:text-blue-300">{authMessage}</p>
          )}

          {/* Demo Login Options for Testing */}
          {onDemoLogin && (
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-4">Or use demo accounts for testing:</p>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => onDemoLogin('client')}
                  className="flex-1 text-xs"
                >
                  Demo Client
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => onDemoLogin('worker')}
                  className="flex-1 text-xs"
                >
                  Demo Worker
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  // Initial Screen - Log In and Sign Up only
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 dark:from-purple-900 dark:to-indigo-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <ThreeDBackground />

      <motion.div
        className="bg-white dark:bg-gray-800 rounded-full p-8 shadow-2xl mb-8 relative z-10"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", duration: 1 }}
        whileHover={{ 
          scale: 1.1,
          rotateY: 180,
          transition: { duration: 0.6 }
        }}
        whileTap={{ scale: 0.95 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <Wrench className="w-24 h-24 text-blue-600 dark:text-purple-400" />
      </motion.div>

      <motion.h1
        className="text-5xl font-bold text-black mb-3 relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        HireNearby
      </motion.h1>
      
      <motion.p
        className="text-xl text-black mb-12 relative z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        Your Local Skill Hub
      </motion.p>
      
      <div className="w-full max-w-md space-y-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button
            onClick={() => setShowLogin(true)}
            className="w-full h-14 text-lg bg-white dark:bg-gray-800 text-blue-600 dark:text-purple-400 hover:bg-blue-50 dark:hover:bg-gray-700 shadow-lg hover:shadow-xl transition-shadow"
          >
            <LogIn className="w-6 h-6 mr-2" />
            Log In
          </Button>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          whileHover={{ scale: 1.02, rotateX: 5 }}
          whileTap={{ scale: 0.98 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <Button
            onClick={() => setShowSignUpOptions(true)}
            className="w-full h-14 text-lg bg-blue-500 dark:bg-purple-600 hover:bg-blue-400 dark:hover:bg-purple-500 text-white shadow-lg hover:shadow-xl transition-shadow"
          >
            <UserPlus className="w-6 h-6 mr-2" />
            Sign Up
          </Button>
        </motion.div>
      </div>
    </div>
  );
}