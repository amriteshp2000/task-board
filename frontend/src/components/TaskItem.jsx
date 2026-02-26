import React, { useState, useEffect, useRef } from 'react';
import SubtaskProgressBar from './SubtaskProgressBar';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { PRIORITIES } from '../constants';

const getPriorityStyles = (priority) => {
  const config = PRIORITIES.find(p => p.value === priority) || PRIORITIES[0];
  return {
    glow: priority === 'urgent' ? 'animate-pulse-glow' : '',
    border: {
      urgent: 'border-red-500/30',
      high: 'border-orange-500/30',
      medium: 'border-yellow-500/30',
      low: 'border-blue-500/30',
    }[priority],
    dot: config.dot,
  };
};

const TaskItem = ({
  task,
  index,
  onToggle,
  onDelete,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onAddSubtask,
  onToggleSubtask,
  disableDrag,
}) => {
  const [editedTitle, setEditedTitle] = useState(task.title);
  const [editedDescription, setEditedDescription] = useState(task.description || '');
  const [editedPriority, setEditedPriority] = useState(task.priority);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const inputRef = useRef(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled: isEditing || disableDrag });

  // When editing starts, focus the input field and select its content
  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
    // Reset local state if the task prop changes (e.g., after a save)
    setEditedTitle(task.title);
    setEditedDescription(task.description || '');
    setEditedPriority(task.priority);
  }, [isEditing, task.title, task.priority, task.description]);

  const handleSave = () => {
    if (editedTitle.trim()) {
      onSaveEdit(task.id, editedTitle.trim(), editedPriority, editedDescription.trim());
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      onCancelEdit();
    }
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (newSubtaskTitle.trim()) {
      onAddSubtask(task.id, newSubtaskTitle.trim());
      setNewSubtaskTitle('');
    }
  };

  if (isEditing) {
    // EDITING MODE
    return (
      <div className="bg-white/80 dark:bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-purple-500/50 ring-2 ring-purple-500/50 animate-fade-in">
        <div className="space-y-3 mb-3">
          <input
            ref={inputRef}
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-white/50 dark:bg-white/10 border border-blue-100 dark:border-white/10 rounded-lg px-3 py-2 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-purple-400"
            maxLength={200}
          />
          <textarea
            value={editedDescription}
            onChange={(e) => setEditedDescription(e.target.value)}
            placeholder="Add a description..."
            rows="3"
            className="w-full bg-white/50 dark:bg-white/10 border border-blue-100 dark:border-white/10 rounded-lg px-3 py-2 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-purple-400 resize-y"
            maxLength={1000}
          />
        </div>
        <div className="flex items-center justify-between flex-wrap gap-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            {PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setEditedPriority(p.value)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs font-medium transition-all duration-200 ${p.color} ${
                  editedPriority === p.value ? 'ring-2 ring-blue-400/30 dark:ring-white/30 scale-105' : 'opacity-60 hover:opacity-100'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${p.dot}`} />
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onCancelEdit}
              className="px-3 py-1 text-sm text-slate-500 dark:text-white/50 hover:text-slate-800 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1 text-sm bg-purple-500 hover:bg-purple-600 text-white font-semibold rounded-md transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  }

  // DISPLAY MODE
  const styles = getPriorityStyles(task.priority);
  const sortableStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 'auto',
    touchAction: 'none',
  };

  return (
    <div
      ref={setNodeRef}
      style={sortableStyle}
      {...attributes}
      {...listeners}
      className={`bg-white/60 dark:bg-white/5 backdrop-blur-lg rounded-2xl border 
                  group ${styles.border} ${styles.glow}
                  ${task.completed ? 'opacity-40' : ''}
                  ${isDragging ? 'ring-2 ring-purple-500 shadow-lg' : ''}
                  p-4 ${disableDrag ? '' : 'cursor-grab active:cursor-grabbing'}`}
    >
        <div className="w-full">
        {/* Main Task Row */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => onToggle(task.id)}
            className={`w-6 h-6 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200
                        ${task.completed ? 'bg-green-500 border-green-500' : 'border-slate-300 dark:border-white/20 group-hover:border-slate-400 dark:group-hover:border-white/40'}`}
          >
            {task.completed && (
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          <div className="flex-1">
            <p className={`text-slate-800 dark:text-white transition-colors ${task.completed ? 'line-through text-slate-400 dark:text-white/50' : ''}`}>
              {task.title}
            </p>
          </div>
          <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${styles.dot} transition-all`}></div>

          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            {!task.completed && (
              <button
                onClick={() => onStartEdit(task.id)}
                className="text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white transition-colors p-1"
                aria-label="Edit task"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </button>
            )}
            <button
              onClick={() => onDelete(task.id)}
              className="text-red-400/50 hover:text-red-400 transition-colors p-1"
              aria-label="Delete task"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-sm text-slate-500 dark:text-white/40 mt-3 pl-10">{task.description}</p>
        )}

        {/* Subtask Progress Bar */}
        <SubtaskProgressBar progress={task.subtask_progress} />

        {/* Subtask List */}
        {task.subtasks.length > 0 && (
          <div className="pl-10 mt-3 space-y-2">
            <TransitionGroup component={null}>
              {task.subtasks.map((subtask) => (
                <CSSTransition key={subtask.id} timeout={300} classNames="subtask-item">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onToggleSubtask(task.id, subtask.id)}
                      className={`w-4 h-4 rounded-sm border flex-shrink-0 flex items-center justify-center transition-all duration-200
                                  ${subtask.completed ? 'bg-purple-400 border-purple-400' : 'border-slate-300 dark:border-white/20 group-hover:border-slate-400 dark:group-hover:border-white/40'}`}
                    >
                      {subtask.completed && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                    <span className={`text-sm flex-1 ${subtask.completed ? 'line-through text-slate-400 dark:text-white/40' : 'text-slate-600 dark:text-white/70'}`}>
                      {subtask.title}
                    </span>
                  </div>
                </CSSTransition>
              ))}
            </TransitionGroup>
          </div>
        )}

        {/* Add Subtask Form */}
        <form onSubmit={handleAddSubtask} className="pl-10 mt-3 flex items-center gap-2">
          <input
            type="text"
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            placeholder="Add a subtask..."
            className="flex-1 bg-transparent border-b border-blue-100 dark:border-white/10 text-sm text-slate-700 dark:text-white/80
                       placeholder-slate-400 dark:placeholder-white/30 focus:outline-none focus:border-purple-400 transition-colors"
          />
          <button
            type="submit"
            disabled={!newSubtaskTitle.trim()}
            className="text-purple-400 text-sm font-semibold disabled:opacity-30"
          >
            Add
          </button>
        </form>
      </div>
    </div>
  );
};

export default TaskItem;