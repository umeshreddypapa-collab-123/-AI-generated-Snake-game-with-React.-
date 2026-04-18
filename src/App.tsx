import React, { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { DUMMY_TRACKS } from './constants';
import { motion } from 'motion/react';

export default function App() {
  const [score, setScore] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  return (
    <div className="min-h-screen bg-black text-gray-100 flex flex-col font-sans overflow-hidden selection:bg-fuchsia-500/30">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-cyan-600/10 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-1/4 right-1/4 w-1/3 h-1/3 bg-fuchsia-600/10 rounded-full blur-[100px] mix-blend-screen" />
        {isPlayingMusic && (
          <motion.div 
            className="absolute inset-0 bg-gradient-to-t from-fuchsia-900/5 to-cyan-900/5"
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-start pt-6 md:pt-12 pb-24 px-4 sm:px-6 w-full max-w-7xl mx-auto">
        <header className="w-full text-center mb-8">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 drop-shadow-[0_0_15px_rgba(217,70,239,0.5)] mb-2 uppercase"
          >
            Neon Synth Snake
          </motion.h1>
          <div className="inline-flex items-center space-x-3 bg-gray-900/60 px-6 py-2 rounded-full border border-gray-800 shadow-[0_0_10px_rgba(0,0,0,0.5)] backdrop-blur-sm">
            <span className="text-gray-400 font-mono text-sm uppercase tracking-wider">Score</span>
            <span className="text-2xl font-bold font-mono text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]">
              {score.toString().padStart(4, '0')}
            </span>
          </div>
        </header>

        <section className="flex-1 w-full flex items-center justify-center min-h-[400px]">
          <SnakeGame 
            onScoreChange={setScore} 
            isPaused={false}
          />
        </section>

        {/* Instructions */}
        <div className="mt-8 text-center text-gray-500 font-mono py-2 hidden md:block">
          Use <kbd className="bg-gray-800 px-2 py-1 rounded text-cyan-400 border border-gray-700">W</kbd>
          <kbd className="bg-gray-800 px-2 py-1 rounded text-cyan-400 border border-gray-700 mx-1">A</kbd>
          <kbd className="bg-gray-800 px-2 py-1 rounded text-cyan-400 border border-gray-700 mx-1">S</kbd>
          <kbd className="bg-gray-800 px-2 py-1 rounded text-cyan-400 border border-gray-700 mr-2">D</kbd>
          or Arrow Keys to move. Space to restart.
        </div>
      </main>

      {/* Floating Music Player Footer */}
      <footer className="fixed bottom-0 left-0 right-0 p-4 z-20 md:pb-6">
        <motion.div
           initial={{ y: 50, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ delay: 0.2 }}
        >
          <MusicPlayer 
            tracks={DUMMY_TRACKS} 
            onPlayStateChange={setIsPlayingMusic} 
          />
        </motion.div>
      </footer>
    </div>
  );
}
