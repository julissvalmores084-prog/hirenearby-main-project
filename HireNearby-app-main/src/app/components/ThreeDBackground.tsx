import React from 'react';
import { motion } from 'motion/react';
import { useTheme } from '../contexts/ThemeContext';

// Figma asset import removed - using gradient background instead
const backgroundImage = '';

export default function ThreeDBackground() {
  const { theme } = useTheme();

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none perspective-[1000px] bg-background">
      {/* 3D Fullscreen Background Image */}
      <motion.div
        className="absolute inset-[-15%] w-[130%] h-[130%]"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transformStyle: 'preserve-3d',
          filter: theme === 'dark' ? 'brightness(0.6) contrast(1.1)' : 'brightness(0.9) contrast(1.05)',
        }}
        animate={{
          scale: [1, 1.05, 1],
          rotateX: [0, 1.5, -1.5, 0],
          rotateY: [0, -1.5, 1.5, 0],
          z: [0, 20, 0]
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Dynamic gradients for atmospheric effect */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] rounded-full mix-blend-screen"
        style={{
          background: theme === 'dark'
            ? 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, rgba(59, 130, 246, 0.1) 40%, transparent 70%)'
            : 'radial-gradient(circle, rgba(59, 130, 246, 0.4) 0%, rgba(37, 99, 235, 0.1) 40%, transparent 70%)',
          filter: 'blur(80px)',
        }}
        animate={{
          x: [0, 80, 0],
          y: [0, -40, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] rounded-full mix-blend-screen"
        style={{
          background: theme === 'dark'
            ? 'radial-gradient(circle, rgba(236, 72, 153, 0.3) 0%, rgba(219, 39, 119, 0.05) 50%, transparent 70%)'
            : 'radial-gradient(circle, rgba(251, 191, 36, 0.3) 0%, rgba(245, 158, 11, 0.05) 50%, transparent 70%)',
          filter: 'blur(60px)',
        }}
        animate={{
          x: [0, -60, 0],
          y: [0, 60, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Glassmorphism Overlay */}
      <div className="absolute inset-0 backdrop-blur-[6px] bg-background/50 dark:bg-background/70" />
      
      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: theme === 'dark'
            ? 'linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)'
            : 'linear-gradient(rgba(0, 0, 0, 1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 0, 0, 1) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      
      {/* Vignette effect to focus center */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.3)_100%)] dark:bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]" />
    </div>
  );
}
