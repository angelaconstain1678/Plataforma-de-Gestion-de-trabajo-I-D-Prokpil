import { useState, useEffect } from 'react';
import { Plus, CheckSquare } from 'lucide-react';
import useStore from '../store/useStore';
import * as db from '../lib/dbV2';
import TaskItem from './TaskItem';
import CreateTaskModal from './CreateTaskModal';
import EditTaskModal from './EditTaskModal';

const TaskList = ({ activityId }) => {
  const { currentUser, toggleTask, deleteTask } = useStore();
  const [tasks, setTasks] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const isDirector = currentUser?.role === 'director';

  // Reload tasks when store changes (via activities proxy)
  const storeActivities = useStore((state) => state.activities);

  useEffect(() => {
    loadTasks();
  }, [activityId, storeActivities]);

  const loadTasks = async () => {
    try {
      const result = await db.getTasksByActivity(activityId);
      setTasks(result);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const handleToggle = async (task) => {
    await toggleTask(task.id, currentUser?.id);
  };

  const handleDelete = async (task) => {
    if (window.confirm(`¿Eliminar la tarea "${task.name}"?`)) {
      await deleteTask(task.id);
    }
  };

  const completedCount = tasks.filter((t) => t.is_completed).length;
  const totalCount = tasks.length;

  return (
    <div>
      {/* Mini progress bar */}
      {totalCount > 0 && (
        <div className="flex items-center gap-2 mb-2">
          <CheckSquare className="w-4 h-4 text-gray-500" />
          <span className="text-xs text-gray-600 font-medium">
            {completedCount}/{totalCount} tareas completadas
          </span>
          <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-300"
              style={{
                width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Task items */}
      {tasks.length > 0 && (
        <div className="space-y-0.5 mb-2">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onEdit={setEditingTask}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Add task button */}
      {isDirector && (
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors py-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Agregar Tarea
        </button>
      )}

      {/* Modals */}
      {isCreateModalOpen && (
        <CreateTaskModal
          activityId={activityId}
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          isOpen={!!editingTask}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
};

export default TaskList;
