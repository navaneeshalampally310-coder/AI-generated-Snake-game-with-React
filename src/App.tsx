import React, { useState, useEffect } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { motion } from 'motion/react';
import { Terminal, Database, ShieldAlert, Cpu } from 'lucide-react';

export default function App() {
  const [bootSequence, setBootSequence] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setBootSequence(prev => (prev < 100 ? prev + 1 : 100));
    }, 30);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden crt">
      {/* Visual Overlays */}
      <div className="noise" />
      <div className="scanline" />
      
      {/* Background Matrix/Drip Effect would be cool but let's keep it clean for performance */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none overflow-hidden select-none whitespace-pre font-mono text-[8px] leading-none text-neon-green">
        {Array(100).fill(0).map((_, i) => (
          <div key={i} className="flex gap-4">
            {Array(10).fill(0).map((_, j) => (
              <span key={j}>{Math.random().toString(16).substring(2, 12)}</span>
            ))}
          </div>
        ))}
      </div>

      <header className="mb-8 text-center relative z-10 w-full max-w-6xl">
        <div className="flex flex-col md:flex-row items-end justify-between border-b-2 border-neon-pink p-4 bg-black/40 backdrop-blur-sm">
          <div className="text-left">
            <h1 
              data-text="NEOSYNTH_V.01" 
              className="glitch-text text-6xl font-black italic uppercase tracking-tighter text-white"
            >
              NEOSYNTH_V.01
            </h1>
            <div className="flex items-center gap-2 text-neon-blue font-mono text-xs mt-2 uppercase tracking-widest">
              <Terminal size={14} className="animate-pulse" />
              <span>Status: Critical_Error_0x8F</span>
            </div>
          </div>
          
          <div className="hidden md:flex flex-col items-end gap-1 font-mono text-[10px] text-white/40 uppercase">
            <span>MEM_USAGE: {(bootSequence * 0.42).toFixed(2)} TB</span>
            <span>UPLINK: ACTIVE_VOID</span>
            <div className="flex gap-1 h-3 w-32 bg-white/5 p-[2px]">
              <motion.div 
                className="h-full bg-neon-pink" 
                animate={{ width: `${bootSequence}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="flex flex-col lg:flex-row items-start gap-8 relative z-10 w-full max-w-6xl">
        {/* Left Rail: System Hazards */}
        <div className="hidden xl:flex flex-col gap-4 w-56 shrink-0">
          <div className="p-4 border-2 border-neon-pink/30 bg-neon-pink/5 space-y-4">
            <div className="flex items-center gap-2 text-neon-pink animate-pulse">
              <ShieldAlert size={16} />
              <span className="text-sm font-bold uppercase tracking-widest">Breach_Detected</span>
            </div>
            <p className="text-[10px] font-mono text-white/50 leading-relaxed italic">
              Unauthorized consciousness upload detected in sector 7. Protocol 'GLITCH_ZERO' initiated.
            </p>
          </div>

          <div className="p-4 border-2 border-neon-blue/30 bg-neon-blue/5 space-y-2">
            <div className="flex items-center gap-2 text-neon-blue">
              <Database size={16} />
              <span className="text-sm font-bold uppercase tracking-widest">Buffer_Stack</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {Array(12).fill(0).map((_, i) => (
                <motion.div 
                  key={i} 
                  className="h-4 bg-white/10"
                  animate={{ opacity: [0.1, 0.5, 0.4, 0.8, 0.1] }}
                  transition={{ repeat: Infinity, duration: Math.random() * 2 + 1, delay: i * 0.1 }}
                />
              ))}
            </div>
          </div>

          <div className="p-4 border-2 border-white/10 bg-white/5">
             <div className="flex items-center gap-2 text-white/60 mb-2">
              <Cpu size={16} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Neural_Load</span>
            </div>
            <div className="font-mono text-xl text-neon-green">
              {Math.floor(Math.random() * 100)}%
            </div>
          </div>
        </div>

        {/* Center: The Core (Snake) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 w-full"
        >
          <div className="relative">
            <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-neon-blue z-20" />
            <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-neon-pink z-20" />
            <SnakeGame />
          </div>
        </motion.div>

        {/* Right: The Signal (Music) */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full lg:w-auto"
        >
          <div className="relative">
             <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-neon-pink z-20" />
             <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-neon-blue z-20" />
             <MusicPlayer />
          </div>
        </motion.div>
      </main>

      <footer className="mt-8 border-t-2 border-neon-blue/20 w-full max-w-6xl p-4 flex flex-col md:flex-row justify-between items-center bg-black/40 backdrop-blur-sm z-10">
        <div className="font-mono text-[10px] text-white/30 uppercase tracking-[0.5em] mb-4 md:mb-0">
          DATA_STREAM_0XFFFF // ORIGIN: VOID_NODE
        </div>
        <div className="flex gap-8 font-mono text-[10px] text-white/50 uppercase italic">
          <span>&copy; TRASH_CORP_2026</span>
          <span className="text-neon-pink underline">SYSTEM_LOGOUT</span>
        </div>
      </footer>
    </div>
  );
}
