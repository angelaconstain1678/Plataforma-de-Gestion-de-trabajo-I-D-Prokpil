import { useState } from 'react';
import { Calendar, User, AlertCircle, Edit2, Trash2, ChevronDown, ChevronRight, Paperclip, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import useStore from '../store/useStore';
import TaskList from './TaskList';
import DeliverablesList from './DeliverablesList';
import UploadDeliverableModal from './UploadDeliverableModal';

const PRIORITY_COLORS = {
  low: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Baja' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Media' },
  high: { bg: 'bg-red-100', text: 'text-red-700', label: 'Alta' },
};

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pendiente', color: 'bg-gray-200 text-gray-700' },
  { value: 'in_progress', label: 'En Progreso', color: 'bg-blue-100 text-blue-700' },
  { value: 'completed', label: 'Completada', color: 'bg-green-100 text-green-700' },
];

const ActivityCard = ({ activity, onEdit }) => {
  const { users, currentUser, deleteActivity, updateActivity } = useStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const assignedUser = users.find((u) => u.id === activity.assigned_to);
  const priorityConfig = PRIORITY_COLORS[activity.priority] || PRIORITY_COLORS.medium;
  const isDirector = currentUser?.role === 'director';
  const isAssigned = currentUser?.id === activity.assigned_to;
  const canChangeStatus = isDirector || isAssigned;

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

  const handleStatusChange = async (e) => {
    e.stopPropagation();
    await updateActivity(activity.id, { status: e.target.value });
  };

  const progress = activity.progress || 0;

  return (
    <>
      <div className="card p-4 hover:shadow-lg transition-all">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div
            className="flex items-center gap-2 flex-1 cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}
            <h4 className="font-semibold text-gray-800 flex-1 line-clamp-2">
              {activity.name}
            </h4>
          </div>

          <div className="flex gap-1 ml-2 flex-shrink-0">
            {(isDirector || isAssigned) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsUploadOpen(true);
                }}
                className="p-1 hover:bg-blue-50 rounded transition-colors"
                title="Subir entregable"
              >
                <Upload className="w-3.5 h-3.5 text-blue-600" />
              </button>
            )}
            {isDirector && (
              <>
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
              </>
            )}
          </div>
        </div>

        {/* Description */}
        {activity.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {activity.description}
          </p>
        )}

        {/* Task progress bar */}
        {progress > 0 && (
          <div className="flex items-center gap-2 mb-3">
            <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-gray-500">{progress}%</span>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {/* Priority */}
          <span
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${priorityConfig.bg} ${priorityConfig.text}`}
          >
            <AlertCircle className="w-3 h-3" />
            {priorityConfig.label}
          </span>

          {/* Status selector */}
          {canChangeStatus ? (
            <select
              value={activity.status}
              onChange={handleStatusChange}
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-medium rounded-full px-2 py-1 border-0 cursor-pointer bg-gray-100"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          ) : (
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              STATUS_OPTIONS.find(s => s.value === activity.status)?.color || ''
            }`}>
              {STATUS_OPTIONS.find(s => s.value === activity.status)?.label}
            </span>
          )}

          {/* Hours */}
          {activity.estimated_hours && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
              ⏱️ {activity.estimated_hours}h
            </span>
          )}

          {/* Deliverables indicator */}
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700">
            <Paperclip className="w-3 h-3" />
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
          {assignedUser && (
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span className="font-medium">{assignedUser.name.split(' ')[0]}</span>
              <span className="ml-1">{assignedUser.avatar}</span>
            </div>
          )}

          {activity.due_date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>
                {format(new Date(activity.due_date), 'dd MMM', { locale: es })}
              </span>
            </div>
          )}
        </div>

        {/* Completed indicator */}
        {activity.status === 'completed' && activity.completed_at && (
          <div className="mt-2 pt-2 border-t border-green-100 flex items-center gap-1 text-xs text-green-600">
            <span>✓ Completada el</span>
            <span className="font-medium">
              {format(new Date(activity.completed_at), 'dd MMM yyyy', { locale: es })}
            </span>
          </div>
        )}

        {/* Expanded section: TaskList + DeliverablesList */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
            <TaskList activityId={activity.id} />
            <DeliverablesList activityId={activity.id} />
          </div>
        )}
      </div>

      {/* Upload modal */}
      {isUploadOpen && (
        <UploadDeliverableModal
          activityId={activity.id}
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
        />
      )}
    </>
  );
};

export default ActivityCard;
