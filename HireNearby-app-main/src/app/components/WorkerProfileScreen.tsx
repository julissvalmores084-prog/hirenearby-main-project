import { ArrowLeft, MapPin, Star, Phone, MessageCircle, BadgeCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Worker } from '../App';

interface WorkerProfileScreenProps {
  worker: Worker;
  onHireNow: () => void;
  onMessage: () => void;
  onBack: () => void;
}

export default function WorkerProfileScreen({
  worker,
  onHireNow,
  onMessage,
  onBack,
}: WorkerProfileScreenProps) {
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
          <h1 className="text-2xl font-bold dark:text-white">Worker Profile</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Profile Card */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-start gap-6 mb-6">
            {/* Profile Picture */}
            <motion.div
              className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 dark:from-purple-500 dark:to-indigo-600 flex items-center justify-center text-white text-4xl font-bold flex-shrink-0 shadow-xl"
              whileHover={{ scale: 1.1, rotateY: 180 }}
              transition={{ duration: 0.6 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {worker.name.charAt(0)}
            </motion.div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{worker.name}</h3>
                {worker.isVerified && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                  >
                    <BadgeCheck className="w-7 h-7 text-blue-600 dark:text-blue-400 fill-current" />
                  </motion.div>
                )}
              </div>
              <p className="text-xl text-blue-600 dark:text-purple-400 font-semibold mb-3">{worker.service}</p>
              
              <div className="flex gap-2 mb-4">
                <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 w-fit ${
                  worker.isVerified 
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' 
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                }`}>
                  {worker.isVerified ? (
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
              </div>

              <div className="flex items-center gap-4">
                <motion.div
                  className="flex items-center gap-1 text-amber-500"
                  whileHover={{ scale: 1.1 }}
                >
                  <Star className="w-5 h-5 fill-current" />
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">{worker.rating}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">(128 reviews)</span>
                </motion.div>
                
                <motion.div
                  className="px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full font-semibold"
                  whileHover={{ scale: 1.05 }}
                >
                  {new Intl.NumberFormat('en-PH', {
                    style: 'currency',
                    currency: 'PHP',
                  }).format(worker.hourlyRate)}/hr
                </motion.div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <motion.div
                className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-sm font-semibold"
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              >
                Available
              </motion.div>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-4 pt-6 border-t dark:border-gray-700">
            {[
              { label: 'Age', value: `${worker.age} years old` },
              { label: 'Gender', value: worker.gender },
              { label: 'Distance', value: worker.distance, icon: MapPin },
              { label: 'Experience', value: '8+ years' },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                whileHover={{ x: 5 }}
              >
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{item.label}</p>
                <div className="flex items-center gap-1">
                  {item.icon && <item.icon className="w-4 h-4 text-blue-600 dark:text-purple-400" />}
                  <p className="font-semibold text-gray-900 dark:text-white capitalize">{item.value}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Contact Information */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-lg font-semibold mb-4 dark:text-white">Contact Information</h3>
          <div className="space-y-3">
            <motion.div
              className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              whileHover={{ x: 5 }}
            >
              <Phone className="w-5 h-5 text-blue-600 dark:text-purple-400" />
              <span className="text-gray-900 dark:text-white">{worker.contactNumber}</span>
            </motion.div>
            <motion.div
              className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              whileHover={{ x: 5 }}
            >
              <MapPin className="w-5 h-5 text-blue-600 dark:text-purple-400" />
              <span className="text-gray-900 dark:text-white">{worker.address}</span>
            </motion.div>
          </div>
        </motion.div>

        {/* About */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <h3 className="text-lg font-semibold mb-4 dark:text-white">About</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            Experienced {worker.service.toLowerCase()} with over 8 years of expertise. 
            Committed to providing high-quality service and ensuring customer satisfaction. 
            Available for both residential and commercial projects. Licensed and insured.
          </p>
        </motion.div>

        {/* Services Offered */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <h3 className="text-lg font-semibold mb-4 dark:text-white">Services Offered</h3>
          <div className="flex flex-wrap gap-2">
            {['Installation', 'Repair', 'Maintenance', 'Emergency Service', 'Consultation'].map((service, index) => (
              <motion.span
                key={service}
                className="px-4 py-2 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-full text-sm font-medium"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9 + index * 0.05 }}
                whileHover={{ scale: 1.1 }}
              >
                {service}
              </motion.span>
            ))}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 shadow-lg p-4">
          <div className="max-w-4xl mx-auto flex gap-3">
            <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant="outline"
                onClick={onMessage}
                className="w-full h-14 text-lg dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Message
              </Button>
            </motion.div>
            <motion.div className="flex-[2]" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button onClick={onHireNow} className="w-full h-14 text-lg dark:bg-purple-600 dark:hover:bg-purple-500">
                Hire Now
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Add padding at bottom to prevent content from being hidden behind fixed buttons */}
      <div className="h-20"></div>
    </div>
  );
}