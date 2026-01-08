import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LOADING_MESSAGES = [
  "ANALYZING WORKFLOW...",
  "CALCULATING FINANCIAL LOSS...",
  "IDENTIFYING BOTTLENECKS...",
  "GENERATING ZLS BLUEPRINT..."
];

const BrainLoader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1200); // Change text every 1.2s

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-56 h-56 mb-10">
        {/* Outer Pulsing Rings */}
        <div className="absolute inset-0 bg-cyan-500/10 rounded-full blur-xl animate-ping" />
        <div className="absolute inset-4 bg-blue-600/10 rounded-full blur-md animate-pulse" />

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full h-full text-slate-800 relative z-10"
        >
          {/* Base Brain Outline - Dark */}
          <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" className="stroke-slate-700/50" />
          <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" className="stroke-slate-700/50" />

          {/* Active Neural Pathways - Cyan Neon */}
          <motion.path
            d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"
            className="stroke-cyan-400"
            strokeWidth="1.5"
            initial={{ pathLength: 0, opacity: 0.2 }}
            animate={{
              pathLength: [0, 0.6, 0, 0.8, 0],
              opacity: [0.2, 1, 0.2, 1, 0.2],
            }}
            transition={{
              duration: 4,
              ease: "linear",
              repeat: Infinity,
            }}
            style={{ filter: "drop-shadow(0 0 4px rgba(34,211,238,0.8))" }}
          />
          <motion.path
            d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"
            className="stroke-blue-400"
            strokeWidth="1.5"
            initial={{ pathLength: 0, opacity: 0.2 }}
            animate={{
              pathLength: [0, 0.8, 0, 0.5, 0],
              opacity: [0.2, 1, 0.2, 1, 0.2],
            }}
            transition={{
              duration: 3.5,
              ease: "linear",
              repeat: Infinity,
              delay: 0.2
            }}
            style={{ filter: "drop-shadow(0 0 4px rgba(96,165,250,0.8))" }}
          />

          {/* Firing Synapses - Particles */}
          <motion.circle cx="12" cy="12" r="1.5" fill="#22d3ee"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
            transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.2 }}
          />
          <motion.circle cx="8" cy="7" r="1" fill="#60a5fa"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: 0.5 }}
          />
          <motion.circle cx="16" cy="7" r="1" fill="#60a5fa"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.1 }}
          />
          <motion.circle cx="10" cy="17" r="1" fill="#22d3ee"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
            transition={{ duration: 1, repeat: Infinity, delay: 0.8 }}
          />
          <motion.circle cx="14" cy="17" r="1" fill="#22d3ee"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
            transition={{ duration: 1.3, repeat: Infinity, delay: 0.3 }}
          />
        </svg>
      </div>

      {/* Cycling Text */}
      <div className="h-8 relative flex items-center justify-center w-full">
        <AnimatePresence mode="wait">
          <motion.h2
            key={messageIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-xl font-bold text-white tracking-widest uppercase text-center absolute"
            style={{ textShadow: "0 0 20px rgba(34,211,238,0.5)" }}
          >
            {LOADING_MESSAGES[messageIndex]}
          </motion.h2>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BrainLoader;
