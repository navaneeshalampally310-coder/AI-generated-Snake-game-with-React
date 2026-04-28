import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';

const DUMMY_TRACKS: Track[] = [
  {
    id: '1',
    title: 'VOID_NODE_01',
    artist: 'TRASH_CORP_AI',
    cover: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&h=400&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    id: '2',
    title: 'SYNTH_LEAK_7',
    artist: 'NULL_RECORDS',
    cover: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&h=400&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    id: '3',
    title: 'BIT_TEAR_V2',
    artist: 'RAW_DATA_SYSTEMS',
    cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=400&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback interrupted by system halt:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      const p = (audio.currentTime / audio.duration) * 100;
      setProgress(isNaN(p) ? 0 : p);
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleNext);
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleNext);
    };
  }, [currentTrackIndex]);

  const handleTogglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const p = x / width;
    audio.currentTime = p * audio.duration;
  };

  return (
    <div className="flex flex-col w-[350px] p-4 bg-black border-4 border-neon-pink shadow-[8px_8px_0px_0px_rgba(255,0,255,1)]">
      <audio ref={audioRef} src={currentTrack.url} />
      
      <div className="relative mb-4">
        <div className="absolute top-2 left-2 z-20 px-2 py-0.5 bg-black border border-neon-blue text-neon-blue text-[10px] font-mono animate-pulse">
           SIGNAL_RECEIVING...
        </div>
        
        <div className="aspect-square relative overflow-hidden border-4 border-white/10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTrack.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full h-full"
            >
              <img
                src={currentTrack.cover}
                alt={currentTrack.title}
                className="w-full h-full object-cover grayscale brightness-50 contrast-150"
              />
              {/* Glitch Overlay on Art */}
              <div className="absolute inset-0 bg-neon-pink/10 mix-blend-screen animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mb-4 space-y-1">
        <h3 className="glitch-text text-2xl font-black text-white uppercase italic tracking-tighter" data-text={currentTrack.title}>
          {currentTrack.title}
        </h3>
        <p className="text-neon-blue text-xs font-mono uppercase tracking-[0.2em] flex items-center gap-2">
          <Radio size={12} />
          {currentTrack.artist}
        </p>
      </div>

      <div className="mb-6">
        <div 
          className="relative h-4 w-full bg-white/5 border border-white/20 cursor-pointer overflow-hidden p-[2px]"
          onClick={handleProgressBarClick}
        >
          <motion.div 
            className="h-full bg-neon-pink"
            style={{ width: `${progress}%` }}
          />
          {/* Static noise in bar */}
          <div className="absolute inset-0 noise" />
        </div>
        <div className="flex justify-between mt-1 font-mono text-[10px] text-white/30 uppercase italic">
          <span>T+ {audioRef.current ? formatTime(audioRef.current.currentTime) : '0:00'}</span>
          <span>REMAIN: {audioRef.current ? formatTime(audioRef.current.duration - audioRef.current.currentTime) : '0:00'}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-center gap-8">
          <button 
            onClick={handlePrev}
            className="p-2 text-white/40 hover:text-neon-blue transition-colors active:translate-y-1"
          >
            <SkipBack size={32} fill="currentColor" />
          </button>
          
          <button 
            onClick={handleTogglePlay}
            className={`w-20 h-20 flex items-center justify-center bg-white text-black font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,255,255,1)] active:translate-y-1 active:shadow-none transition-all ${isPlaying ? 'bg-neon-pink text-white shadow-[6px_6px_0px_0px_rgba(255,255,255,0.5)]' : ''}`}
          >
            {isPlaying ? <Pause size={48} fill="currentColor" /> : <Play size={48} className="ml-2" fill="currentColor" />}
          </button>

          <button 
            onClick={handleNext}
            className="p-2 text-white/40 hover:text-neon-blue transition-colors active:translate-y-1"
          >
            <SkipForward size={32} fill="currentColor" />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4 px-2">
          <div className="flex items-center gap-2 text-[10px] font-mono text-white/20 uppercase">
             <Volume2 size={12} />
             <span>Gain: 72%</span>
          </div>
          <div className="flex gap-1">
             {[...Array(4)].map((_, i) => (
               <div key={i} className={`w-2 h-2 border border-white/20 ${i < 3 ? 'bg-neon-green/40' : ''}`} />
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
