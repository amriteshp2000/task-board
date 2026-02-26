import React from 'react';

const SubtaskProgressBar = ({ progress }) => {
  const { percentage, completed, total } = progress;

  if (total === 0) {
    return null; // Don't render if there are no subtasks
  }

  return (
    <div className="my-3">
      <div className="flex justify-between items-center text-xs text-slate-400 dark:text-white/40 mb-1">
        <span>Subtasks</span>
        <span>{completed} / {total}</span>
      </div>
      <div className="w-full bg-white/50 dark:bg-white/10 rounded-full h-1.5">
        <div
          className="bg-purple-400 h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default SubtaskProgressBar;