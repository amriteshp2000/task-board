import React, { useState, useEffect, useCallback } from 'react';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import ProgressBar from './components/ProgressBar';
import ConfettiCelebration from './components/ConfettiCelebration';
import ConfirmationModal from './components/ConfirmationModal';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import axios from 'axios';

/**
 * Configure axios base URL.
 * In development, we directly target the FastAPI server on port 8000.
 */
const API_BASE =
  process.env.NODE_ENV === 'development'
    ? 'http://localhost:8000/api' // Direct API call in dev
    : '/api'; // Relative path for production (proxied)

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * App - Root component for the Task Board application.
 *
 * Manages global state, API communication, and orchestrates child components.
 *
 * UNIQUE FEATURES:
 * - Drag-and-drop reordering for manual task prioritization.
 * - Confetti celebration when all tasks are completed.
 * - Subtasks with individual progress bars for complex tasks.
 * - Color-coded visual system for instant priority recognition.
 * - Pulsing red glow on urgent tasks.
 */
function App() {
  const [tasks, setTasks] = useState([]);
  const [progress, setProgress] = useState({ total: 0, completed: 0, percentage: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Toggle dark mode class on html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Configure sensors to distinguish between clicks and drags
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  /** Fetch all tasks and progress from the FastAPI backend. */
  const fetchTasks = useCallback(async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data.tasks);
      setProgress(response.data.progress);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
      setError('Failed to load tasks. Is the backend running on port 8000?');
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  /** Add a new task with the given title and priority. */
  const handleAddTask = async (title, priority, description) => {
    setIsLoading(true);
    try {
      const response = await api.post('/tasks', { title, priority, description });
      setTasks(response.data.tasks);
      setProgress(response.data.progress);
      setError(null);
    } catch (err) {
      const message = err.response?.data?.detail || 'Failed to add task.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  /** Toggle completion status of a task. */
  const handleToggleTask = async (taskId) => {
    try {
      const response = await api.patch(`/tasks/${taskId}/toggle`);
      setTasks(response.data.tasks);
      setProgress(response.data.progress);
      setError(null);
    } catch (err) {
      console.error('Error toggling task:', err.response || err);
      setError('Failed to update task. See console for details.');
    }
  };

  /** Request deletion of a task, which opens the confirmation modal. */
  const handleDeleteRequest = (taskId) => {
    setTaskToDelete(taskId);
  };

  /** Cancel the deletion process and close the modal. */
  const handleCancelDelete = () => {
    setTaskToDelete(null);
  };

  /** Confirm and permanently delete a task. */
  const handleConfirmDelete = async () => {
    if (!taskToDelete) return; // Guard against accidental calls

    try {
      const response = await api.delete(`/tasks/${taskToDelete}`);
      setTasks(response.data.tasks);
      setProgress(response.data.progress);
      setError(null);
    } catch (err) {
      console.error('Error deleting task:', err.response || err);
      setError('Failed to delete task. See console for details.');
    } finally {
      setTaskToDelete(null); // Close the modal regardless of outcome
    }
  };

    /** Enter editing mode for a task. */
  const handleStartEdit = (taskId) => {
    setEditingTaskId(taskId);
  };

  /** Cancel editing mode. */
  const handleCancelEdit = () => {
    setEditingTaskId(null);
  };

  /** Save an edited task. */
  const handleSaveEdit = async (taskId, newTitle, newPriority, newDescription) => {
    const originalTask = tasks.find((t) => t.id === taskId);
    // If nothing changed, just exit editing mode without an API call
    if (
      originalTask &&
      originalTask.title === newTitle &&
      originalTask.priority === newPriority &&
      (originalTask.description || '') === newDescription
    ) {
      setEditingTaskId(null);
      return;
    }

    try {
      const response = await api.patch(`/tasks/${taskId}`, { title: newTitle, priority: newPriority, description: newDescription });
      setTasks(response.data.tasks);
      setProgress(response.data.progress);
      setEditingTaskId(null); // Exit editing mode on success
    } catch (err) {
      console.error('Error updating task:', err.response || err);
      setError('Failed to save task. See console for details.');
    }
  };

  /** Add a subtask to a parent task. */
  const handleAddSubtask = async (taskId, subtaskTitle) => {
    try {
      const response = await api.post(`/tasks/${taskId}/subtasks`, { title: subtaskTitle });
      setTasks(response.data.tasks);
      setProgress(response.data.progress);
    } catch (err) {
      console.error('Error adding subtask:', err.response || err);
      setError('Failed to add subtask. See console for details.');
    }
  };

  /** Toggle completion status of a subtask. */
  const handleToggleSubtask = async (taskId, subtaskId) => {
    try {
      const response = await api.patch(`/tasks/${taskId}/subtasks/${subtaskId}/toggle`);
      setTasks(response.data.tasks);
      setProgress(response.data.progress);
    } catch (err) {
      console.error('Error toggling subtask:', err.response || err);
      setError('Failed to toggle subtask. See console for details.');
    }
  };

  /** Handle the end of a drag-and-drop operation. */
  const handleDragEnd = async (result) => {
    const { active, over } = result;

    if (!over || active.id === over.id) {
      return;
    }

    const originalTasks = [...tasks];
    const oldIndex = tasks.findIndex((t) => t.id === active.id);
    const newIndex = tasks.findIndex((t) => t.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return; // Should not happen
    }

    const reorderedTasks = arrayMove(tasks, oldIndex, newIndex);

    // Optimistically update the UI for a smooth experience
    setTasks(reorderedTasks);

    const orderedIds = reorderedTasks.map((t) => t.id);

    try {
      // Sync with the backend and update state with the authoritative response
      const response = await api.patch('/tasks/reorder', { ordered_ids: orderedIds });
      // It's good practice to re-set state from the server's response
      // to ensure consistency, even after an optimistic update.
      setTasks(response.data.tasks);
    } catch (err) {
      console.error('Failed to reorder tasks:', err);
      setError('Failed to save the new task order. Reverting.');
      setTasks(originalTasks); // Revert to original order on error
    }
  };

  const allCompleted = progress.total > 0 && progress.percentage === 100;

  // Filter tasks based on search query
  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <ConfettiCelebration trigger={allCompleted} />

      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 relative">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="absolute right-0 top-0 p-2 rounded-full bg-white/10 dark:bg-white/5 hover:bg-white/20 transition-colors text-slate-600 dark:text-white/60"
            aria-label="Toggle Dark Mode"
          >
            {isDarkMode ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            )}
          </button>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 mb-2">
            ✦ Task Board
          </h1>
          <p className="text-slate-500 dark:text-white/30 text-sm">
            Priority-powered productivity — stay focused on what matters most
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6 text-red-300 text-sm flex items-center gap-2 animate-fade-in">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-300">
              ✕
            </button>
          </div>
        )}

        <ProgressBar progress={progress} />
        <TaskInput onAddTask={handleAddTask} isLoading={isLoading} />

        {/* Search Bar */}
        <div className="mb-6 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-slate-400 dark:text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="w-full bg-white/60 dark:bg-white/5 backdrop-blur-lg border border-blue-100 dark:border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200"
          />
        </div>

        {/* Task Count Header */}
        {tasks.length > 0 && (
          <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="text-slate-500 dark:text-white/50 text-sm font-medium">
              {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
              {searchQuery ? ' found' : ' — drag to reorder'}
            </h2>
            <div className="flex gap-1">
              {['urgent', 'high', 'medium', 'low'].map((p) => {
                const count = filteredTasks.filter((t) => t.priority === p && !t.completed).length;
                if (count === 0) return null;
                const colors = {
                  urgent: 'bg-red-400',
                  high: 'bg-orange-400',
                  medium: 'bg-yellow-400',
                  low: 'bg-blue-400',
                };
                return (
                  <span key={p} className="flex items-center gap-1 text-slate-400 dark:text-white/30 text-[10px]">
                    <span className={`w-1.5 h-1.5 rounded-full ${colors[p]}`} />
                    {count}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <TaskList
            tasks={filteredTasks}
            onToggle={handleToggleTask}
            onDelete={handleDeleteRequest}
            editingTaskId={editingTaskId}
            onStartEdit={handleStartEdit}
            onCancelEdit={handleCancelEdit}
            onSaveEdit={handleSaveEdit}
            onAddSubtask={handleAddSubtask}
            onToggleSubtask={handleToggleSubtask}
            disableDrag={!!searchQuery}
          />
        </DndContext>

        {/* Deletion Confirmation Modal */}
        <ConfirmationModal
          isOpen={!!taskToDelete}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          title="Confirm Deletion"
          message="Are you sure you want to delete this task? This action cannot be undone."
        />

        {/* Footer */}
        <div className="text-center mt-8 text-slate-400/50 dark:text-white/15 text-xs">
          Built with FastAPI + React + Tailwind CSS
        </div>
      </div>
    </div>
  );
}

export default App;