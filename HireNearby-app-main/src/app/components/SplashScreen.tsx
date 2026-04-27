import { motion } from 'motion/react';
import { Wrench } from 'lucide-react';
import ThreeDBackground from './ThreeDBackground';

export default function SplashScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 dark:from-purple-900 dark:to-indigo-950 flex flex-col items-center justify-center text-white overflow-hidden relative">
      <ThreeDBackground />

      <motion.div
        className="flex flex-col items-center gap-6 relative z-10"
        initial={{ opacity: 0, scale: 0.8, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <motion.div
          className="relative"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* 3D Shadow layers */}
          <div className="absolute inset-0 bg-white/10 rounded-full blur-2xl transform translate-y-4" />
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-full p-8 shadow-2xl relative"
            style={{
              transformStyle: 'preserve-3d',
            }}
            animate={{
              rotateY: [0, 360],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <Wrench className="w-24 h-24 text-blue-600 dark:text-purple-400" />
          </motion.div>
        </motion.div>

        <motion.h1
          className="text-5xl font-bold tracking-tight text-black"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          HireNearby
        </motion.h1>
        
        <motion.p
          className="text-xl text-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          Your Local Skill Hub
        </motion.p>

        <motion.div
          className="mt-4 flex gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-white/50 dark:bg-purple-300/50 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}