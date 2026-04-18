import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Point } from '../types';
import { motion } from 'motion/react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  isPaused: boolean;
}

export function SnakeGame({ onScoreChange, isPaused }: SnakeGameProps) {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  
  const directionRef = useRef<Direction>(direction);
  directionRef.current = direction;

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection('RIGHT');
    setFood(generateFood([{ x: 10, y: 10 }]));
    setGameOver(false);
    setScore(0);
    onScoreChange(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir !== 'DOWN') setDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir !== 'UP') setDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir !== 'RIGHT') setDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir !== 'LEFT') setDirection('RIGHT');
          break;
        case ' ': // Spacebar
          if (gameOver) resetGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = { ...head };

        switch (direction) {
          case 'UP':
            newHead.y -= 1;
            break;
          case 'DOWN':
            newHead.y += 1;
            break;
          case 'LEFT':
            newHead.x -= 1;
            break;
          case 'RIGHT':
            newHead.x += 1;
            break;
        }

        // Check collision with walls
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check collision with self
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const intervalId = setInterval(moveSnake, speed);

    return () => clearInterval(intervalId);
  }, [direction, gameOver, food, score, onScoreChange, generateFood, isPaused]);

  // Touch controls for mobile
  const [touchStart, setTouchStart] = useState<{x: number, y: number} | null>(null);
  
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart({
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    });
  };
  
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    
    // Prevent scrolling when swiping on the game area
    e.preventDefault();
    
    const touchEnd = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    };
    
    const dx = touchEnd.x - touchStart.x;
    const dy = touchEnd.y - touchStart.y;
    const currentDir = directionRef.current;
    
    // Require a minimum swipe distance
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0 && currentDir !== 'LEFT') setDirection('RIGHT');
      else if (dx < 0 && currentDir !== 'RIGHT') setDirection('LEFT');
    } else {
      if (dy > 0 && currentDir !== 'UP') setDirection('DOWN');
      else if (dy < 0 && currentDir !== 'DOWN') setDirection('UP');
    }
    
    setTouchStart(touchEnd);
  };

  const handleTouchEnd = () => {
    setTouchStart(null);
  };

  return (
    <div className="relative flex items-center justify-center bg-gray-900 rounded-xl p-2 md:p-4 shadow-[0_0_15px_rgba(139,92,246,0.3)] border border-fuchsia-900/50">
      <div 
        className="relative bg-black rounded-lg overflow-hidden border-2 border-cyan-500/30 shadow-[inset_0_0_20px_rgba(6,182,212,0.15)] focus:outline-none"
        style={{ 
          width: GRID_SIZE * CELL_SIZE, 
          height: GRID_SIZE * CELL_SIZE,
          maxWidth: '100%',
          aspectRatio: '1/1',
          touchAction: 'none'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        tabIndex={0}
      >
        {/* Grid Background Lines (Optional for visual effect) */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `linear-gradient(to right, #06b6d4 1px, transparent 1px), linear-gradient(to bottom, #06b6d4 1px, transparent 1px)`,
            backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
          }}
        />

        {/* Snake rendering */}
        {snake.map((segment, index) => {
          const isHead = index === 0;
          return (
            <motion.div
              key={`${segment.x}-${segment.y}-${index}`}
              className={`absolute rounded-sm ${isHead ? 'bg-fuchsia-500 z-10 shadow-[0_0_10px_rgba(217,70,239,0.8)]' : 'bg-fuchsia-400/80 shadow-[0_0_5px_rgba(217,70,239,0.5)]'}`}
              initial={false}
              animate={{
                left: `${(segment.x / GRID_SIZE) * 100}%`,
                top: `${(segment.y / GRID_SIZE) * 100}%`,
                width: `${100 / GRID_SIZE}%`,
                height: `${100 / GRID_SIZE}%`,
              }}
              transition={{ type: 'tween', duration: 0.05 }}
            />
          );
        })}

        {/* Food rendering */}
        <motion.div
          className="absolute bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.9)]"
          initial={false}
          animate={{
            left: `${(food.x / GRID_SIZE) * 100}%`,
            top: `${(food.y / GRID_SIZE) * 100}%`,
            width: `${100 / GRID_SIZE}%`,
            height: `${100 / GRID_SIZE}%`,
            scale: [1, 1.2, 1],
          }}
          transition={{ 
            scale: { repeat: Infinity, duration: 1.5 },
            layout: { type: 'tween', duration: 0.1 }
          }}
        />

        {/* Game Over Screen */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
            <h2 className="text-3xl font-bold text-fuchsia-500 mb-2 drop-shadow-[0_0_10px_rgba(217,70,239,0.8)] font-mono">
              SYSTEM FAILURE
            </h2>
            <p className="text-cyan-400 mb-6 font-mono">Final Score: {score}</p>
            <button
              onClick={resetGame}
              className="px-6 py-2 bg-transparent border-2 border-cyan-500 text-cyan-400 rounded hover:bg-cyan-500/20 hover:shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-all uppercase tracking-widest font-bold"
            >
              Reboot sequence
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
