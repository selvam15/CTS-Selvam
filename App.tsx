import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { GameState, Difficulty, Puzzle, SymbolType, Feedback } from './types';
import Icon from './components/Icon';
import { generatePuzzle } from './utils/puzzleGenerator';

const GAME_DURATION = 4 * 60; // 4 minutes in seconds

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('HOME');
  const [difficulty, setDifficulty] = useState<Difficulty>(3);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isSoundOn, setIsSoundOn] = useState(true);

  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [totalAttempted, setTotalAttempted] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const correctSoundRef = useRef<HTMLAudioElement | null>(null);
  const wrongSoundRef = useRef<HTMLAudioElement | null>(null);
  const clickSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Preload sounds - using placeholder URLs
    // In a real app, these would be paths to your audio files
    try {
        correctSoundRef.current = new Audio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA");
        wrongSoundRef.current = new Audio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA");
        clickSoundRef.current = new Audio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA");
    } catch(e) {
        console.error("Audio could not be initialized.");
    }
  }, []);

  const playSound = (sound: 'correct' | 'wrong' | 'click') => {
    if (!isSoundOn) return;
    try {
        const soundToPlay = {
            correct: correctSoundRef.current,
            wrong: wrongSoundRef.current,
            click: clickSoundRef.current,
        }[sound];
        
        if (soundToPlay) {
            soundToPlay.currentTime = 0;
            soundToPlay.play().catch(e => console.error("Error playing sound:", e));
        }
    } catch (e) {
        // Audio playback might be blocked by browser
        console.warn("Could not play audio.");
    }
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const startNewPuzzle = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      setFeedback(null);
      setCurrentPuzzle(generatePuzzle(difficulty));
      setIsTransitioning(false);
    }, 300);
  }, [difficulty]);

  useEffect(() => {
    if (gameState === 'PLAYING') {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setGameState('FINISHED');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState]);

  const startGame = () => {
    playSound('click');
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setTotalAttempted(0);
    setTotalCorrect(0);
    startNewPuzzle();
    setGameState('PLAYING');
  };

  const handleSelectAnswer = (selected: SymbolType) => {
    if (feedback) return; // Prevent multiple clicks

    setTotalAttempted(prev => prev + 1);
    if (selected === currentPuzzle?.correctAnswer) {
      playSound('correct');
      setScore(prev => prev + 1);
      setTotalCorrect(prev => prev + 1);
      setFeedback({ message: 'Correct Answer!', type: 'correct' });
    } else {
      playSound('wrong');
      setScore(prev => prev - 1);
      setFeedback({ message: 'Wrong Answer!', type: 'wrong' });
    }
    setTimeout(startNewPuzzle, 1000);
  };

  const restartGame = () => {
    playSound('click');
    setGameState('HOME');
  }

  const accuracy = totalAttempted > 0 ? ((totalCorrect / totalAttempted) * 100).toFixed(1) : '0.0';

  const renderHomePage = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-4 animate-fadeIn">
      <h1 className="text-4xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 mb-4">Deductive Challenge</h1>
      <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-8">Processing Speed Test</p>
      
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg w-full max-w-sm">
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Select Difficulty</label>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-100 dark:bg-slate-700 p-1">
            {[3, 4, 5].map(d => (
              <button
                key={d}
                onClick={() => { playSound('click'); setDifficulty(d as Difficulty); }}
                className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${difficulty === d ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
              >
                {d}x{d}
              </button>
            ))}
          </div>
        </div>
        
        <button onClick={startGame} className="w-full bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-indigo-700 active:scale-95 transition-all duration-200 animate-pulse">
          Start Game
        </button>
        <button onClick={() => { playSound('click'); setGameState('INSTRUCTIONS'); }} className="w-full mt-3 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold py-3 px-6 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 active:scale-95 transition-all duration-200">
          Instructions
        </button>
      </div>
    </div>
  );

  const renderInstructionsPage = () => (
    <div className="flex flex-col items-center justify-center h-full p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg w-full max-w-md text-left">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Game Rules</h2>
        <ul className="space-y-3 text-slate-600 dark:text-slate-300 list-disc list-inside">
          <li>Select the correct symbol to complete the matrix.</li>
          <li>No repeating symbols in any row or column.</li>
          <li>The timer is set for 4 minutes.</li>
          <li>Scoring: +1 for a correct answer, -1 for a wrong one.</li>
        </ul>
        <button onClick={() => { playSound('click'); setGameState('HOME'); }} className="w-full mt-6 bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 active:scale-95 transition-transform duration-150">
          Back to Home
        </button>
      </div>
    </div>
  );
  
  const renderGamePage = () => {
    if (!currentPuzzle) return <div className="flex items-center justify-center h-full">Loading...</div>;

    const gridSizeClass = {
        3: 'grid-cols-3',
        4: 'grid-cols-4',
        5: 'grid-cols-5',
    }[difficulty];

    const cellSizeClass = {
        3: 'w-20 h-20 md:w-24 md:h-24',
        4: 'w-16 h-16 md:w-20 md:h-20',
        5: 'w-14 h-14 md:w-16 md:h-16',
    }[difficulty];

    return (
      <div className="flex flex-col items-center justify-between h-full p-2 sm:p-4 md:p-6 w-full max-w-2xl mx-auto">
        {/* Header */}
        <div className="w-full flex justify-between items-center mb-4">
          <div className="text-xl font-bold bg-white dark:bg-slate-700 px-4 py-2 rounded-lg shadow">Score: <span className="text-indigo-500">{score}</span></div>
          <div className="text-xl font-bold bg-white dark:bg-slate-700 px-4 py-2 rounded-lg shadow">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</div>
        </div>
        
        {/* Timer Bar */}
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 mb-4 shadow-inner">
          <div className="bg-indigo-500 h-2.5 rounded-full transition-all duration-1000 linear" style={{ width: `${(timeLeft / GAME_DURATION) * 100}%` }}></div>
        </div>
        
        {/* Game Area */}
        <div className="flex-grow flex flex-col items-center justify-center w-full">
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-4 font-semibold">Please choose the correct answer option</p>
            <div className={`relative bg-white dark:bg-slate-800 p-2 sm:p-4 rounded-xl shadow-lg ${isTransitioning ? 'animate-fadeOut' : 'animate-fadeIn'}`}>
                {/* Grid */}
                <div className={`grid ${gridSizeClass} gap-1 sm:gap-2`}>
                    {currentPuzzle.grid.flat().map((cell, index) => {
                        let content;
                        if (cell === null) {
                            content = <span className="text-3xl font-bold text-indigo-500">?</span>;
                        } else if (cell !== 'EMPTY') {
                            content = <Icon symbol={cell} className="w-3/5 h-3/5" />;
                        }

                        return (
                            <div key={index} className={`flex items-center justify-center rounded-md bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 ${cellSizeClass}`}>
                                {content}
                            </div>
                        );
                    })}
                </div>
                {/* Feedback Overlay */}
                {feedback && (
                    <div className={`absolute inset-0 flex items-center justify-center bg-opacity-70 rounded-xl animate-fadeIn ${feedback.type === 'correct' ? 'bg-green-500' : 'bg-red-500'}`}>
                        <p className="text-2xl font-bold text-white">{feedback.message}</p>
                    </div>
                )}
            </div>

            {/* Answer Options */}
            <div className={`mt-6 grid grid-cols-4 gap-2 sm:gap-4 ${isTransitioning ? 'opacity-0' : 'opacity-100 transition-opacity duration-300'}`}>
                {currentPuzzle.options.map((option) => (
                    <button
                        key={option}
                        onClick={() => handleSelectAnswer(option)}
                        disabled={!!feedback}
                        className={`p-2 sm:p-4 bg-white dark:bg-slate-700 rounded-lg shadow-md hover:bg-slate-200 dark:hover:bg-slate-600 active:scale-90 transition-all duration-150 transform ${cellSizeClass.replace('h-', 'h-auto ')}`}
                    >
                        <Icon symbol={option} className="w-full h-full text-slate-800 dark:text-slate-100" />
                    </button>
                ))}
            </div>
        </div>
      </div>
    );
  };

  const renderFinishedPage = () => (
    <div className="flex flex-col items-center justify-center h-full p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg w-full max-w-md text-center">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Time's Up!</h2>
        <p className="text-slate-600 dark:text-slate-300 mb-6">Here's your performance summary.</p>
        
        <div className="space-y-4 text-lg">
          <div className="flex justify-between bg-slate-100 dark:bg-slate-700 p-3 rounded-lg">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Final Score:</span>
            <span className="font-bold text-indigo-500">{score}</span>
          </div>
          <div className="flex justify-between bg-slate-100 dark:bg-slate-700 p-3 rounded-lg">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Puzzles Attempted:</span>
            <span className="font-bold text-indigo-500">{totalAttempted}</span>
          </div>
          <div className="flex justify-between bg-slate-100 dark:bg-slate-700 p-3 rounded-lg">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Accuracy:</span>
            <span className="font-bold text-indigo-500">{accuracy}%</span>
          </div>
        </div>

        <button onClick={restartGame} className="w-full mt-8 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 active:scale-95 transition-all duration-150">
          Play Again
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (gameState) {
      case 'PLAYING':
        return renderGamePage();
      case 'INSTRUCTIONS':
        return renderInstructionsPage();
      case 'FINISHED':
        return renderFinishedPage();
      case 'HOME':
      default:
        return renderHomePage();
    }
  };
  
  return (
    <main className="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-50 min-h-screen h-screen font-sans flex flex-col items-center justify-center transition-colors duration-300 relative">
      <div className="absolute top-4 right-4 flex items-center space-x-4">
          <button onClick={() => { playSound('click'); setIsSoundOn(p => !p); }} className="p-2 rounded-full bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 transition">
              {isSoundOn ? 
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg> :
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
              }
          </button>
          <button onClick={() => { playSound('click'); setIsDarkMode(p => !p); }} className="p-2 rounded-full bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 transition">
              {isDarkMode ? 
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg> :
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              }
          </button>
      </div>
      {renderContent()}
    </main>
  );
};

export default App;
