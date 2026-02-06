import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, User, AlertCircle, Edit2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import useStore from '../store/useStore';

const PRIORITY_COLORS = {
  low: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Baja' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Media' },
  high: { bg: 'bg-red-100', text: 'text-red-700', label: 'Alta' },
};

const ActivityCard = ({ activity, onEdit, isDragging = false }) => {
  const { users, currentUser, deleteActivity } = useStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: activity.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.5 : 1,
  };

  const assignedUser = users.find((u) => u.id === activity.assigned_to);
  const priorityConfig = PRIORITY_COLORS[activity.priority] || PRIORITY_COLORS.medium;
  const canEdit = currentUser?.role === 'director';

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm('¿Estás seguro de eliminar esta actividad?')) {
      await deleteActivity(activity.id);
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(activity);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`card p-4 cursor-grab active:cursor-grabbing hover:shadow-xl transition-all ${
        isDragging ? 'shadow-2xl scale-105' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-semibold text-gray-800 flex-1 line-clamp-2">
          {activity.name}
        </h4>

        {canEdit && !isDragging && (
          <div className="flex gap-1 ml-2">
            <button
              onClick={handleEdit}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
              title="Editar"
            >
              <Edit2 className="w-3.5 h-3.5 text-gray-600" />
            </button>
            <button
              onClick={handleDelete}
              className="p-1 hover:bg-red-50 rounded transition-colors"
              title="Eliminar"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-600" />
            </button>
          </div>
        )}
      </div>

      {/* Descripción */}
      {activity.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {activity.description}
        </p>
      )}

      {/* Etiquetas */}
      <div className="flex flex-wrap gap-2 mb-3">
        {/* Prioridad */}
        <span
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${priorityConfig.bg} ${priorityConfig.text}`}
        >
          <AlertCircle className="w-3 h-3" />
          {priorityConfig.label}
        </span>

        {/* Horas estimadas */}
        {activity.estimated_hours && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
            ⏱️ {activity.estimated_hours}h
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
        {/* Usuario asignado */}
        {assignedUser && (
          <div className="flex items-center gap-1">
            <User className="w-3 h-3" />
            <span className="font-medium">{assignedUser.name.split(' ')[0]}</span>
            <span className="ml-1">{assignedUser.avatar}</span>
          </div>
        )}

        {/* Fecha límite */}
        {activity.due_date && (
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>
              {format(new Date(activity.due_date), 'dd MMM', { locale: es })}
            </span>
          </div>
        )}
      </div>

      {/* Indicador de completado */}
      {activity.status === 'completed' && activity.completed_at && (
        <div className="mt-2 pt-2 border-t border-green-100 flex items-center gap-1 text-xs text-green-600">
          <span>✓ Completada el</span>
          <span className="font-medium">
            {format(new Date(activity.completed_at), 'dd MMM yyyy', { locale: es })}
          </span>
        </div>
      )}
    </div>
  );
};

export default ActivityCard;
