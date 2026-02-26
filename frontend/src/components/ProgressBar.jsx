import React from 'react';

/**
 * ProgressBar - Displays task completion progress with animated fill
 * and color transitions based on completion percentage.
 */
const ProgressBar = ({ progress }) => {
  const { total, completed, percentage } = progress;

  // Dynamic gradient color based on completion percentage
  const getBarColor = () => {
    if (percentage === 100) return 'from-emerald-400 to-green-500';
    if (percentage >= 75) return 'from-blue-400 to-cyan-500';
    if (percentage >= 50) return 'from-yellow-400 to-amber-500';
    if (percentage >= 25) return 'from-orange-400 to-red-400';
    return 'from-purple-400 to-pink-500';
  };

  // Motivational message based on current progress
  const getMessage = () => {
    if (total === 0) return '✨ Add some tasks to get started!';
    if (percentage === 100) return '🎉 All tasks completed! Amazing!';
    if (percentage >= 75) return '🔥 Almost there! Keep going!';
    if (percentage >= 50) return '💪 Halfway done! Great progress!';
    if (percentage >= 25) return '🚀 Nice start! Keep it up!';
    return "📋 Let's get productive!";
  };

  return (
    <div className="bg-white/60 dark:bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-blue-100 dark:border-white/10 mb-6 transition-colors duration-300">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <h2 className="text-slate-800 dark:text-white/90 font-semibold text-lg">Progress</h2>
          <span className="text-slate-500 dark:text-white/50 text-sm">
            {completed} / {total} tasks
          </span>
        </div>
        <span className="text-2xl font-bold text-slate-800 dark:text-white">{percentage}%</span>
      </div>

      {/* Progress bar track */}
      <div className="w-full h-4 bg-white/50 dark:bg-white/10 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${getBarColor()} transition-all duration-700 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Motivational message */}
      <p className="text-slate-500 dark:text-white/40 text-sm text-center italic">{getMessage()}</p>
    </div>
  );
};

export default ProgressBar;