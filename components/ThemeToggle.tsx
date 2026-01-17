
import React from 'react';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  isDarkMode: boolean;
  onToggle: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDarkMode, onToggle }) => {
  return (
    <button
      onClick={onToggle}
      className={`relative flex items-center h-8 w-14 rounded-full p-1 transition-all duration-300 focus:outline-none shadow-inner ${
        isDarkMode ? 'bg-slate-700' : 'bg-teal-100'
      }`}
      aria-label="Toggle dark mode"
    >
      <div
        className={`absolute h-6 w-6 rounded-full bg-white shadow-md flex items-center justify-center transition-transform duration-300 ease-in-out transform ${
          isDarkMode ? 'translate-x-0' : 'translate-x-6'
        }`}
      >
        {isDarkMode ? (
          <Moon className="w-3.5 h-3.5 text-slate-700" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-amber-500" />
        )}
      </div>
      <div className={`flex w-full justify-between px-1.5 transition-opacity duration-300 ${isDarkMode ? 'opacity-100' : 'opacity-0'}`}>
        <div className="w-3.5 h-3.5" />
        <Sun className="w-3.5 h-3.5 text-amber-400/50" />
      </div>
      <div className={`absolute left-1.5 flex transition-opacity duration-300 ${isDarkMode ? 'opacity-0' : 'opacity-100'}`}>
        <Moon className="w-3.5 h-3.5 text-slate-400/50" />
      </div>
    </button>
  );
};

export default ThemeToggle;
