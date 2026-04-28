import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Direction, Point } from '../types';
import { Terminal, RotateCcw, Play, Pause, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const GRID_SIZE = 25; // Increase grid size for more "pixelated" feel
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = Direction.UP;
const INITIAL_SPEED = 120;

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction !== Direction.DOWN) setDirection(Direction.UP);
          break;
        case 'ArrowDown':
          if (direction !== Direction.UP) setDirection(Direction.DOWN);
          break;
        case 'ArrowLeft':
          if (direction !== Direction.RIGHT) setDirection(Direction.LEFT);
          break;
        case 'ArrowRight':
          if (direction !== Direction.LEFT) setDirection(Direction.RIGHT);
          break;
        case ' ':
          setIsPaused(prev => !prev);
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (isPaused || isGameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = { ...head };

        switch (direction) {
          case Direction.UP: newHead.y -= 1; break;
          case Direction.DOWN: newHead.y += 1; break;
          case Direction.LEFT: newHead.x -= 1; break;
          case Direction.RIGHT: newHead.x += 1; break;
        }

        if (
          newHead.x < 0 || newHead.x >= GRID_SIZE ||
          newHead.y < 0 || newHead.y >= GRID_SIZE
        ) {
          setIsGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
          setSpeed(prev => Math.max(60, prev - 1));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [direction, food, isGameOver, isPaused, speed, highScore, generateFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Background with CRT line
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Matrix-style scanlines inside canvas
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < canvas.height; i += 4) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    // Draw snake (Glitchy blocky look)
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? '#00ffff' : '#ff00ff';
      
      // Add a slight "glitch" offset randomly
      const offsetX = Math.random() < 0.01 ? (Math.random() - 0.5) * 5 : 0;
      
      ctx.fillRect(
        segment.x * cellSize + 1 + offsetX,
        segment.y * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
      
      if (isHead) {
        ctx.fillStyle = '#000';
        ctx.fillRect(
           segment.x * cellSize + cellSize/4,
           segment.y * cellSize + cellSize/4,
           cellSize/2,
           cellSize/2
        );
      }
    });

    // Draw food (Static-y square)
    ctx.fillStyle = '#39ff14';
    const foodPulse = Math.sin(Date.now() / 100) * 2;
    ctx.fillRect(
      food.x * cellSize + 2 - foodPulse/2,
      food.y * cellSize + 2 - foodPulse/2,
      cellSize - 4 + foodPulse,
      cellSize - 4 + foodPulse
    );

  }, [snake, food]);

  return (
    <div className="flex flex-col items-center gap-4 bg-black border-4 border-neon-blue shadow-[8px_8px_0px_0px_rgba(0,255,255,1)] p-4">
      <div className="w-full flex justify-between font-mono text-xs mb-2">
        <div className="flex items-center gap-2 text-neon-blue">
          <Activity size={14} className="animate-pulse" />
          <span>DATA_SCORE: {score.toString().padStart(5, '0')}</span>
        </div>
        <div className="text-neon-pink">
          MAX_BUFFER: {highScore.toString().padStart(5, '0')}
        </div>
      </div>

      <div className="relative border-4 border-neon-pink">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="bg-black"
        />
        
        <AnimatePresence>
          {(isGameOver || isPaused) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md z-30"
            >
              {isGameOver ? (
                <div className="text-center space-y-4 px-4">
                  <h2 
                    data-text="SECTOR_COLLAPSE" 
                    className="glitch-text text-4xl font-bold text-white uppercase"
                  >
                    SECTOR_COLLAPSE
                  </h2>
                  <p className="text-neon-pink text-sm uppercase tracking-widest font-bold">
                    Memory Leak: {score} Units
                  </p>
                  <button
                    onClick={resetGame}
                    className="group relative px-8 py-3 bg-white text-black font-black uppercase overflow-hidden active:translate-y-1 active:shadow-none shadow-[4px_4px_0px_0px_rgba(255,0,255,1)] hover:shadow-[6px_6px_0px_0px_rgba(255,0,255,1)] transition-all"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <RotateCcw size={20} />
                      Reboot_System
                    </span>
                    <div className="absolute inset-0 bg-neon-pink transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left opacity-20" />
                  </button>
                </div>
              ) : (
                <div className="text-center space-y-6">
                  <div className="space-y-1">
                    <h2 
                      data-text="SYSTEM_IDLE" 
                      className="glitch-text text-5xl font-bold text-neon-blue uppercase"
                    >
                      SYSTEM_IDLE
                    </h2>
                    <p className="text-[10px] text-white/40 tracking-[0.4em] uppercase">Waiting for input signal...</p>
                  </div>
                  
                  <button
                    onClick={() => setIsPaused(false)}
                    className="group relative px-10 py-4 bg-neon-blue text-black font-black uppercase overflow-hidden active:translate-y-1 active:shadow-none shadow-[6px_6px_0px_0px_rgba(255,255,255,0.5)] transition-all"
                  >
                   <span className="relative z-10 flex items-center gap-3 text-xl">
                    <Play size={24} fill="currentColor" />
                    RESUME_LINK
                   </span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="w-full flex justify-center mt-2">
         <div className="px-4 py-1 border border-white/20 text-white/30 text-[10px] uppercase font-mono italic flex items-center gap-4">
            <span className="animate-pulse">● INPUT_LISTENING</span>
            <span>ARROW_KEYS // SPACE_PAUSE</span>
         </div>
      </div>
    </div>
  );
}
