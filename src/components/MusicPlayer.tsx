import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { Track } from '../types';

interface MusicPlayerProps {
  tracks: Track[];
  onPlayStateChange: (isPlaying: boolean) => void;
}

export function MusicPlayer({ tracks, onPlayStateChange }: MusicPlayerProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Audio playback failed:", error);
          setIsPlaying(false);
          onPlayStateChange(false);
        });
      }
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
    onPlayStateChange(isPlaying);
  }, [isPlaying, currentTrackIndex, onPlayStateChange]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prevIndex) => (prevIndex + 1) % tracks.length);
    // Restart progress
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prevIndex) => (prevIndex - 1 + tracks.length) % tracks.length);
    setProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - bounds.left) / bounds.width;
      audioRef.current.currentTime = percent * audioRef.current.duration;
      setProgress(percent * 100);
    }
  };

  return (
    <div className="bg-gray-900/80 backdrop-blur-md rounded-2xl p-4 shadow-[0_0_20px_rgba(34,211,238,0.15)] border border-cyan-500/20 w-full max-w-sm mx-auto md:max-w-md">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        // loop={false} // Goes to next track naturally via onEnded
      />
      
      <div className="flex items-center space-x-4 mb-4">
        <div className="relative w-16 h-16 rounded-md overflow-hidden bg-gray-800 shadow-[0_0_10px_rgba(217,70,239,0.3)]">
          <img 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          {isPlaying && (
            <div className="absolute inset-0 bg-fuchsia-500/20 mix-blend-overlay animate-pulse" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-cyan-400 font-bold truncate text-lg font-mono tracking-tight drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]">
            {currentTrack.title}
          </h3>
          <p className="text-gray-400 text-sm truncate font-mono">
            {currentTrack.artist}
          </p>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div 
        className="h-1.5 w-full bg-gray-800 rounded-full mb-4 cursor-pointer overflow-hidden border border-gray-700/50 relative"
        onClick={handleProgressClick}
      >
        <div 
          className="h-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 transition-all duration-100 ease-linear shadow-[0_0_10px_rgba(34,211,238,0.5)]"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-gray-400">
          <button 
            onClick={() => setIsMuted(!isMuted)} 
            className="hover:text-cyan-400 transition-colors focus:outline-none"
          >
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-16 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-fuchsia-500"
          />
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={handlePrev}
            className="text-gray-300 hover:text-fuchsia-400 transition-colors focus:outline-none"
          >
            <SkipBack size={24} className="drop-shadow-[0_0_5px_currentColor]" />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-12 h-12 flex items-center justify-center bg-gray-800 rounded-full border border-cyan-500/50 text-cyan-400 hover:bg-cyan-900/30 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all focus:outline-none"
          >
            {isPlaying ? (
              <Pause fill="currentColor" size={24} className="ml-0" />
            ) : (
              <Play fill="currentColor" size={24} className="ml-1" />
            )}
          </button>
          
          <button 
            onClick={handleNext}
            className="text-gray-300 hover:text-fuchsia-400 transition-colors focus:outline-none"
          >
            <SkipForward size={24} className="drop-shadow-[0_0_5px_currentColor]" />
          </button>
        </div>
      </div>
    </div>
  );
}
