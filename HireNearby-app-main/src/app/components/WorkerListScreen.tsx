import { motion } from 'motion/react';
import { ArrowLeft, MapPin, Star, BadgeCheck } from 'lucide-react';
import { Worker } from '../App';
import React, { useState, useEffect } from 'react';
import { api } from '../api/client';

interface WorkerListScreenProps {
  category: string;
  searchQuery: string;
  currentUserId?: string;
  selectedBookingId?: string | null;
  onSetBookingId?: (id: string | null) => void;
  onSelectWorker: (worker: Worker) => void;
  onBack: () => void;
}

export default function WorkerListScreen({
  category,
  searchQuery,
  currentUserId,
  onSelectWorker,
  onBack,
}: WorkerListScreenProps) {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        setLoading(true);
        const workersData = await api.getWorkers();
        setWorkers(workersData);
        const me = await api.getCurrentUserLocation();
        if (me?.latitude && me?.longitude) {
          setCurrentLocation({ latitude: me.latitude, longitude: me.longitude });
        }
      } catch (error) {
        console.error('Error fetching workers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkers();
  }, []);

  const formatPHP = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
    }).format(value);
  };

  const distanceKm = (aLat: number, aLng: number, bLat: number, bLng: number) => {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(bLat - aLat);
    const dLng = toRad(bLng - aLng);
    const x = Math.sin(dLat / 2) * Math.sin(dLat / 2)
      + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat))
      * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
    return R * c;
  };

  // Filter workers based on category and search query
  const filteredWorkers = workers.map((worker) => {
    if (!currentLocation || !worker.location) return worker;
    const km = distanceKm(
      currentLocation.latitude,
      currentLocation.longitude,
      worker.location.latitude,
      worker.location.longitude
    );
    return { ...worker, distance: `${km.toFixed(1)} km` };
  }).filter((worker) => {
    const matchesCategory = category ? worker.field === category : true;
    const matchesSearch = searchQuery
      ? worker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        worker.service.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    const parseDistance = (value: string) => {
      const match = value.match(/(\d+(\.\d+)?)/);
      return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
    };
    return parseDistance(a.distance) - parseDistance(b.distance);
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <motion.button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowLeft className="w-6 h-6 dark:text-white" />
          </motion.button>
          <div>
            <h1 className="text-2xl font-bold dark:text-white">
              {category ? `${category.charAt(0).toUpperCase() + category.slice(1)}s` : 'All Workers'}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{filteredWorkers.length} workers available</p>
          </div>
        </div>
      </div>

      {/* Worker Cards */}
      <div className="max-w-4xl mx-auto px-6 py-6">
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="text-gray-500 dark:text-gray-400 text-lg mt-4">Loading workers...</p>
            </div>
          ) : filteredWorkers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 text-lg">No workers found</p>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
                {workers.length === 0
                  ? 'No workers have registered yet. Sign up as a worker to be listed!'
                  : 'Try searching with different keywords'}
              </p>
            </div>
          ) : (
            filteredWorkers.map((worker, index) => (
              <motion.div
                key={worker.id}
                onClick={() => onSelectWorker(worker)}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 cursor-pointer hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-700"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start gap-4">
                  {/* Profile Picture */}
                  {worker.profilePicture ? (
                    <motion.img
                      src={worker.profilePicture}
                      alt={worker.name}
                      className="w-16 h-16 rounded-full object-cover shadow-lg border-2 border-blue-100 dark:border-purple-500 flex-shrink-0"
                      whileHover={{ scale: 1.1, rotateY: 180 }}
                      transition={{ duration: 0.6 }}
                      style={{ transformStyle: 'preserve-3d' }}
                    />
                  ) : (
                    <motion.div
                      className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 dark:from-purple-500 dark:to-indigo-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-lg"
                      whileHover={{ scale: 1.1, rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      {worker.name.charAt(0)}
                    </motion.div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col gap-1 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{worker.name}</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">{worker.service}</span>
                        <div className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 w-fit ${
                          worker.isVerified 
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' 
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                        }`}>
                          {worker.isVerified ? (
                            <>
                              <span className="w-1 h-1 bg-emerald-500 rounded-full" />
                              Verified
                            </>
                          ) : (
                            <>
                              <span className="w-1 h-1 bg-rose-500 rounded-full" />
                              Not Verified
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{worker.distance}</span>
                      </div>

                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{worker.rating}</span>
                      </div>

                      <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                        {formatPHP(worker.hourlyRate)}/hr
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Available</div>
                    <motion.div
                      className="w-3 h-3 bg-green-500 rounded-full ml-auto"
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [1, 0.7, 1],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}