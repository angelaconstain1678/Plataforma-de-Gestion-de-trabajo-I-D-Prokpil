import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Plus, Edit2, Trash2 } from 'lucide-react';
import useStore from '../store/useStore';
import * as db from '../lib/dbV2';
import ActivityCard from './ActivityCard';
import CreateActivityModal from './CreateActivityModal';
import EditActivityModal from './EditActivityModal';

const SectionCard = ({ section, onEdit }) => {
  const { currentUser, deleteSection } = useStore();
  const [isExpanded, setIsExpanded] = useState(true);
  const [sectionActivities, setSectionActivities] = useState([]);
  const [isCreateActivityOpen, setIsCreateActivityOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);

  const isDirector = currentUser?.role === 'director';

  useEffect(() => {
    loadActivities();
  }, [section.id]);

  const loadActivities = async () => {
    try {
      const activities = await db.getActivitiesBySection(section.id);
      setSectionActivities(activities);
    } catch (error) {
      console.error('Error loading section activities:', error);
    }
  };

  // Reload activities when store activities change
  const storeActivities = useStore((state) => state.activities);
  useEffect(() => {
    loadActivities();
  }, [storeActivities]);

  const handleDelete = async () => {
    if (window.confirm(`¿Eliminar la sección "${section.name}" y todas sus actividades?`)) {
      await deleteSection(section.id);
    }
  };

  const activityCount = sectionActivities.length;
  const progress = section.progress || 0;

  return (
    <>
      <div className="card overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
          ) : (
            <ChevronRight className="w-5 h-5 text-gray-500 flex-shrink-0" />
          )}

          <span className="text-xl flex-shrink-0">{section.icon || '📋'}</span>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-800 truncate">{section.name}</h3>
              <span className="text-xs text-gray-500 flex-shrink-0">
                {activityCount} {activityCount === 1 ? 'actividad' : 'actividades'}
              </span>
            </div>

            {/* Progress bar */}
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: section.color || '#8B5CF6',
                  }}
                />
              </div>
              <span className="text-xs text-gray-500 flex-shrink-0">{progress}%</span>
            </div>
          </div>

          {isDirector && (
            <div className="flex gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => onEdit(section)}
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                title="Editar sección"
              >
                <Edit2 className="w-4 h-4 text-gray-600" />
              </button>
              <button
                onClick={handleDelete}
                className="p-1.5 hover:bg-red-50 rounded transition-colors"
                title="Eliminar sección"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          )}
        </div>

        {/* Expanded content */}
        {isExpanded && (
          <div className="border-t px-4 pb-4 pt-3 space-y-3">
            {section.description && (
              <p className="text-sm text-gray-500 mb-3">{section.description}</p>
            )}

            {sectionActivities.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">
                No hay actividades en esta sección
              </p>
            ) : (
              <div className="space-y-3">
                {sectionActivities.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    onEdit={setEditingActivity}
                  />
                ))}
              </div>
            )}

            {isDirector && (
              <button
                onClick={() => setIsCreateActivityOpen(true)}
                className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition-all flex items-center justify-center gap-2 text-gray-600 hover:text-primary-600"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm font-medium">Agregar Actividad</span>
              </button>
            )}
          </div>
        )}
      </div>

      {isCreateActivityOpen && (
        <CreateActivityModal
          isOpen={isCreateActivityOpen}
          onClose={() => setIsCreateActivityOpen(false)}
          sectionId={section.id}
          initialStatus="pending"
        />
      )}

      {editingActivity && (
        <EditActivityModal
          isOpen={!!editingActivity}
          onClose={() => setEditingActivity(null)}
          activity={editingActivity}
        />
      )}
    </>
  );
};

export default SectionCard;
