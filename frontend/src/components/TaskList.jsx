import React from 'react';
import TaskItem from './TaskItem';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

/**
 * TaskList - Renders the collection of tasks with an empty state fallback.
 */
const TaskList = ({
  tasks,
  onToggle,
  onDelete,
  editingTaskId,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onAddSubtask,
  onToggleSubtask,
  disableDrag,
}) => {
  if (tasks.length === 0) {
    return (
      <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-12 border border-white/10 text-center">
        <div className="text-6xl mb-4">📝</div>
        <h3 className="text-white/60 text-lg font-medium mb-2">No tasks yet</h3>
        <p className="text-white/30 text-sm">Add your first task above to get started!</p>
      </div>
    );
  }

  return (
    <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
      <div className="space-y-3">
        {tasks.map((task, index) => (
          <TaskItem
            key={task.id}
            task={task}
            index={index}
            onToggle={onToggle}
            onDelete={onDelete}
            isEditing={task.id === editingTaskId}
            onStartEdit={onStartEdit}
            onCancelEdit={onCancelEdit}
            onSaveEdit={onSaveEdit}
            onAddSubtask={onAddSubtask}
            onToggleSubtask={onToggleSubtask}
            disableDrag={disableDrag}
          />
        ))}
      </div>
    </SortableContext>
  );
};

export default TaskList;