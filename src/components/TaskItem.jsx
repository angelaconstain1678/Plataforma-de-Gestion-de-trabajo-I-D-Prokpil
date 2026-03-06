import { Check, Edit2, Trash2, User } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import useStore from '../store/useStore';

const TaskItem = ({ task, onToggle, onEdit, onDelete }) => {
  const { users, currentUser } = useStore();

  const assignedUser = users.find((u) => u.id === task.assigned_to);
  const completedByUser = users.find((u) => u.id === task.completed_by);
  const isDirector = currentUser?.role === 'director';
  const isAssignedUser = currentUser?.id === task.assigned_to;
  const canToggle = isDirector || isAssignedUser;

  return (
    <div className="group flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors">
      {/* Checkbox */}
      <button
        onClick={() => canToggle && onToggle(task)}
        className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
          task.is_completed
            ? 'bg-green-500 border-green-500 text-white'
            : canToggle
              ? 'border-gray-300 hover:border-primary-400'
              : 'border-gray-200 cursor-not-allowed'
        }`}
        disabled={!canToggle}
      >
        {task.is_completed && <Check className="w-3 h-3" />}
      </button>

      {/* Task info */}
      <div className="flex-1 min-w-0">
        <span
          className={`text-sm ${
            task.is_completed ? 'line-through text-gray-400' : 'text-gray-700'
          }`}
        >
          {task.name}
        </span>

        {task.is_completed && completedByUser && task.completed_at && (
          <p className="text-xs text-green-600 mt-0.5">
            Completada por {completedByUser.name.split(' ')[0]} el{' '}
            {format(new Date(task.completed_at), 'dd MMM yyyy', { locale: es })}
          </p>
        )}
      </div>

      {/* Assigned user */}
      {assignedUser && (
        <div className="flex items-center gap-1 text-xs text-gray-500 flex-shrink-0">
          <User className="w-3 h-3" />
          <span>{assignedUser.name.split(' ')[0]}</span>
          <span>{assignedUser.avatar}</span>
        </div>
      )}

      {/* Actions (visible on hover for directors) */}
      {isDirector && (
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
            title="Editar tarea"
          >
            <Edit2 className="w-3.5 h-3.5 text-gray-600" />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="p-1 hover:bg-red-50 rounded transition-colors"
            title="Eliminar tarea"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskItem;
