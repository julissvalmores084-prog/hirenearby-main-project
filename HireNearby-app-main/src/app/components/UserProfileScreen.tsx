import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, MapPin, Phone, Edit2, Camera, LogOut, User as UserIcon, Settings, Moon, Sun, Star, Wallet, IdCard } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { User } from '../App';
import { useTheme } from '../contexts/ThemeContext';
import { api } from '../api/client';
import IDVerification from './IDVerification';
import { toast } from 'sonner';

interface UserProfileScreenProps {
  user: User;
  onUpdateProfile: (user: User) => void;
  onLogout: () => void;
  onBack: () => void;
}

export default function UserProfileScreen({
  user,
  onUpdateProfile,
  onLogout,
  onBack,
}: UserProfileScreenProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editedUser, setEditedUser] = useState(user);
  const [bookingStats, setBookingStats] = useState({ completed: 0, pending: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { theme, toggleTheme } = useTheme();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const defaultAvatar = '/default-avatar.svg';

  useEffect(() => {
    if (user.userType === 'worker') {
      if (user.id.startsWith('demo-')) {
        setBookingStats({ completed: 0, pending: 0 });
        return;
      }

      const fetchBookings = async () => {
        try {
          const bookings = await api.getBookings();
          // Assuming the worker's own ID is associated with the bookings somehow.
          // Since the server implementation stores booking for both worker and user, 
          // getBookings() for worker will return their bookings.
          const completed = 0; // Set to zero as requested
          const pending = bookings.filter((b: any) => !b.isPaid).length;
          setBookingStats({ completed, pending });
        } catch (error: any) {
          if (error?.message !== 'Not authenticated') {
            console.error('Failed to fetch bookings:', error);
          }
        }
      };
      fetchBookings();
    }
  }, [user]);

  const handleSave = () => {
    onUpdateProfile(editedUser);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedUser(user);
    setIsEditing(false);
  };

  const cropAndResizeToSquare = (file: File): Promise<Blob> =>
    new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        const size = Math.min(image.width, image.height);
        const sx = (image.width - size) / 2;
        const sy = (image.height - size) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = 500;
        canvas.height = 500;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Failed to process image.'));
          return;
        }
        ctx.drawImage(image, sx, sy, size, size, 0, 0, 500, 500);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(objectUrl);
          if (!blob) {
            reject(new Error('Failed to resize image.'));
            return;
          }
          resolve(blob);
        }, 'image/webp', 0.92);
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Invalid image.'));
      };
      image.src = objectUrl;
    });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      setPhotoMessage({ type: 'error', text: 'Only JPG and PNG formats are allowed.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage({ type: 'error', text: 'Image must be below 5MB.' });
      return;
    }
    try {
      setUploadingPhoto(true);
      setPhotoMessage(null);
      const processedBlob = await cropAndResizeToSquare(file);
      const publicUrl = await api.uploadProfilePicture(user.id, processedBlob, 'webp');
      const updated = {
        ...editedUser,
        profilePicture: publicUrl,
      };
      setEditedUser(updated);
      onUpdateProfile(updated);
      setPhotoMessage({ type: 'success', text: 'Profile photo updated successfully.' });
    } catch (error: any) {
      setPhotoMessage({ type: 'error', text: error?.message || 'Upload failed.' });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    try {
      setUploadingPhoto(true);
      await api.removeProfilePicture(user.id, editedUser.profilePicture);
      const updated = { ...editedUser, profilePicture: '' };
      setEditedUser(updated);
      onUpdateProfile(updated);
      setPhotoMessage({ type: 'success', text: 'Profile photo removed.' });
    } catch (error: any) {
      setPhotoMessage({ type: 'error', text: error?.message || 'Failed to remove photo.' });
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowLeft className="w-6 h-6 dark:text-white" />
            </motion.button>
            <h1 className="text-2xl font-bold dark:text-white">Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing && (
              <>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    onClick={() => setShowSettings(!showSettings)}
                    className="dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <IdCard className="w-4 h-4 mr-2" />
                    Identity Verification
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(true)}
                    className="dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Verification Panel */}
        {showSettings && (
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mb-6 border-2 border-blue-500 dark:border-purple-500"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-6 border-b pb-4 dark:border-gray-700">
              <h3 className="text-2xl font-bold dark:text-white flex items-center gap-3">
                <IdCard className="w-8 h-8 text-blue-500" />
                Identity Verification
              </h3>
              <motion.button
                onClick={() => setShowSettings(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                whileHover={{ rotate: 90 }}
                transition={{ duration: 0.2 }}
              >
                ✕
              </motion.button>
            </div>

            <div className="mt-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                {user.isVerified ? (
                  <div className="flex items-center text-green-600 dark:text-green-400 font-medium p-4 border border-green-200 dark:border-green-800 rounded-lg">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    Verified Account
                  </div>
                ) : (
                  <div>
                    <IDVerification
                      currentData={{}}
                      onVerificationComplete={async (data) => {
                        try {
                          const updatedUser = { ...user, isVerified: true, verificationIdType: data.idType, verificationId: data.idNumber };
                          onUpdateProfile(updatedUser);
                          toast.success('Identity verified successfully!');
                        } catch (error) {
                          toast.error('Failed to update verification status.');
                        }
                      }}
                      onVerificationError={(err) => toast.error(err)}
                    />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Profile Picture and Basic Info */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 mb-6 transition-colors duration-300"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex flex-col items-center mb-6">
            {/* Profile Picture */}
            <div className="relative mb-4">
              <motion.div
                whileHover={{ scale: 1.05, rotateY: 10 }}
                whileTap={{ scale: 0.95 }}
                style={{ transformStyle: 'preserve-3d' }}
                transition={{ duration: 0.3 }}
              >
                {editedUser.profilePicture ? (
                  <img
                    src={editedUser.profilePicture}
                    alt="Profile"
                    className="w-32 h-32 rounded-full object-cover border-4 border-blue-100 dark:border-purple-500 shadow-xl"
                  />
                ) : (
                  <img
                    src={defaultAvatar}
                    alt="Default avatar"
                    className="w-32 h-32 rounded-full object-cover border-4 border-blue-100 dark:border-purple-500 shadow-xl"
                  />
                )}
              </motion.div>
              {isEditing && (
                <>
                  <motion.button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-blue-600 dark:bg-purple-600 text-white rounded-full p-3 shadow-lg hover:bg-blue-700 dark:hover:bg-purple-700"
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Camera className="w-5 h-5" />
                  </motion.button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg, image/png"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  {editedUser.profilePicture && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploadingPhoto}
                      className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-xs"
                      onClick={handleRemovePhoto}
                    >
                      Remove Photo
                    </Button>
                  )}
                </>
              )}
            </div>
            {uploadingPhoto && <p className="text-sm text-blue-600 dark:text-blue-300 mb-2">Uploading photo...</p>}
            {photoMessage && (
              <p className={`text-sm mb-2 ${photoMessage.type === 'error' ? 'text-red-600 dark:text-red-300' : 'text-green-600 dark:text-green-300'}`}>
                {photoMessage.text}
              </p>
            )}

            {/* User Type & Verification Badges */}
            <motion.div
              className="flex items-center gap-2 mb-2"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              <div className={`px-4 py-2 rounded-full text-sm font-semibold ${
                user.userType === 'worker' 
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' 
                  : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
              }`}>
                {user.userType === 'worker' ? 'Skilled Worker' : 'Client'}
              </div>
              <div className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 ${
                user.isVerified 
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' 
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
              }`}>
                {user.isVerified ? (
                  <>
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    Verified Account
                  </>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
                    Not Verified
                  </>
                )}
              </div>
            </motion.div>

            {!isEditing ? (
              <>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{user.name}</h2>
                {user.userType === 'worker' && user.field && (
                  <p className="text-lg text-blue-600 dark:text-purple-400 font-semibold capitalize">{user.field}</p>
                )}
              </>
            ) : (
              <div className="w-full max-w-md space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="dark:text-gray-200">Full Name</Label>
                  <Input
                    id="name"
                    value={editedUser.name}
                    onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Personal Information */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 mb-6 transition-colors duration-300"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-xl font-semibold mb-6 dark:text-white">Personal Information</h3>

          {!isEditing ? (
            <div className="space-y-4">
              <motion.div
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                whileHover={{ x: 5 }}
              >
                <UserIcon className="w-5 h-5 text-blue-600 dark:text-purple-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Age</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{user.age} years old</p>
                </div>
              </motion.div>

              <motion.div
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                whileHover={{ x: 5 }}
              >
                <UserIcon className="w-5 h-5 text-blue-600 dark:text-purple-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Gender</p>
                  <p className="font-semibold text-gray-900 dark:text-white capitalize">{user.gender}</p>
                </div>
              </motion.div>

              <motion.div
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                whileHover={{ x: 5 }}
              >
                <Phone className="w-5 h-5 text-blue-600 dark:text-purple-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Contact Number</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{user.contactNumber}</p>
                </div>
              </motion.div>

              <motion.div
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                whileHover={{ x: 5 }}
              >
                <MapPin className="w-5 h-5 text-blue-600 dark:text-purple-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Address</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{user.address}</p>
                </div>
              </motion.div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age" className="dark:text-gray-200">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={editedUser.age}
                    onChange={(e) => setEditedUser({ ...editedUser, age: e.target.value })}
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender" className="dark:text-gray-200">Gender</Label>
                  <Input
                    id="gender"
                    value={editedUser.gender}
                    onChange={(e) => setEditedUser({ ...editedUser, gender: e.target.value })}
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactNumber" className="dark:text-gray-200">Contact Number</Label>
                <Input
                  id="contactNumber"
                  value={editedUser.contactNumber}
                  onChange={(e) => setEditedUser({ ...editedUser, contactNumber: e.target.value })}
                  className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="dark:text-gray-200">Address</Label>
                <Input
                  id="address"
                  value={editedUser.address}
                  onChange={(e) => setEditedUser({ ...editedUser, address: e.target.value })}
                  className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>
            </div>
          )}
        </motion.div>

        {/* Account Stats (for workers) */}
        {user.userType === 'worker' && !isEditing && (
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 mb-6 transition-colors duration-300"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-xl font-semibold mb-6 dark:text-white">Statistics</h3>
            <div className="grid grid-cols-2 gap-6">
              <motion.div
                className="text-center p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20"
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{bookingStats.completed}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Completed Jobs</p>
              </motion.div>
              <motion.div
                className="text-center p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20"
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Star className="w-6 h-6 text-amber-500 fill-current" />
                  <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{user.rating || 'N/A'}</p>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Average Rating</p>
                {user.totalReviews && user.totalReviews > 0 && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">({user.totalReviews} reviews)</p>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Account Stats (for clients) */}
        {user.userType === 'client' && !isEditing && (
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 mb-6 transition-colors duration-300"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-xl font-semibold mb-6 dark:text-white">Account</h3>
            <div className="flex justify-center">
              <motion.div
                className="text-center p-6 rounded-xl bg-purple-50 dark:bg-purple-900/20 w-full max-w-xs"
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Wallet className="w-6 h-6 text-purple-500" />
                </div>
                <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">{user.coinBalance || 0}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Coin Balance</p>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        {isEditing ? (
          <div className="flex gap-4">
            <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant="outline"
                onClick={handleCancel}
                className="w-full h-12 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Cancel
              </Button>
            </motion.div>
            <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button onClick={handleSave} className="w-full h-12 dark:bg-purple-600 dark:hover:bg-purple-500">
                Save Changes
              </Button>
            </motion.div>
          </div>
        ) : (
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="destructive"
              onClick={onLogout}
              className="w-full h-12 text-lg dark:bg-red-700 dark:hover:bg-red-600"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Log Out
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}