import React, { useState } from 'react';
import { PRIORITIES } from '../constants';

/**
 * TaskInput - Form component for creating new tasks with priority selection.
 *
 * Features:
 * - Text input with keyboard shortcut (Enter to submit)
 * - Priority selector with color-coded buttons
 * - Input validation and loading state
 */
const TaskInput = ({ onAddTask, isLoading }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim() && !isLoading) {
      onAddTask(title.trim(), priority, description.trim());
      setTitle('');
      setDescription('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/60 dark:bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-blue-100 dark:border-white/10 mb-6 transition-colors duration-300"
    >
      {/* Inputs */}
      <div className="space-y-4 mb-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="flex-1 bg-white/50 dark:bg-white/10 border border-blue-100 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white
                     placeholder-slate-400 dark:placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50
                     focus:border-purple-500/50 transition-all duration-200"
          disabled={isLoading}
          maxLength={200}
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add a description... (optional)"
          rows="2"
          className="w-full bg-white/50 dark:bg-white/10 border border-blue-100 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white
                     placeholder-slate-400 dark:placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50
                     focus:border-purple-500/50 transition-all duration-200 resize-y"
          disabled={isLoading}
          maxLength={1000}
        />
      </div>

      <div className="flex items-center justify-between">
        <button
          type="submit"
          disabled={!title.trim() || isLoading}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold
                     px-6 py-3 rounded-xl hover:from-purple-600 hover:to-pink-600
                     disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200
                     hover:shadow-lg hover:shadow-purple-500/25 active:scale-95 whitespace-nowrap"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Adding...
            </span>
          ) : (
            '+ Add Task'
          )}
        </button>

        {/* Priority Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-500 dark:text-white/40 text-sm mr-2">Priority:</span>
          {PRIORITIES.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPriority(p.value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium
                          transition-all duration-200 ${p.color}
                          ${priority === p.value
                            ? 'ring-2 ring-blue-400/30 dark:ring-white/30 scale-105'
                            : 'opacity-50 hover:opacity-80'}`}
            >
              <span className={`w-2 h-2 rounded-full ${p.dot}`} />
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
};

export default TaskInput;