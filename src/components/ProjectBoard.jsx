import { useState } from 'react';
import { ArrowLeft, Plus, Calendar, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import useStore from '../store/useStore';
import ActivityCard from './ActivityCard';
import DroppableColumn from './DroppableColumn';
import CreateActivityModal from './CreateActivityModal';
import EditActivityModal from './EditActivityModal';

const COLUMNS = [
  { id: 'pending', title: 'Pendiente', color: 'bg-gray-100', icon: '📋' },
  { id: 'in_progress', title: 'En Progreso', color: 'bg-blue-100', icon: '⚡' },
  { id: 'completed', title: 'Completada', color: 'bg-green-100', icon: '✅' },
];

const ProjectBoard = ({ onBackToProjects }) => {
  const {
    selectedProject,
    activities,
    currentUser,
    moveActivity,
    selectProject,
  } = useStore();

  const [activeId, setActiveId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createModalStatus, setCreateModalStatus] = useState('pending');
  const [editingActivity, setEditingActivity] = useState(null);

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

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const activeId = active.id;
    const overId = over.id;

    // Determinar la nueva columna
    let newStatus = null;
    if (COLUMNS.some(col => col.id === overId)) {
      // Se soltó sobre una columna
      newStatus = overId;
    } else {
      // Se soltó sobre otra actividad
      const overActivity = activities.find(a => a.id === overId);
      if (overActivity) {
        newStatus = overActivity.status;
      }
    }

    if (newStatus) {
      // Obtener índice de inserción
      const activitiesInColumn = activities.filter(a => a.status === newStatus);
      const overIndex = activitiesInColumn.findIndex(a => a.id === overId);
      const newIndex = overIndex >= 0 ? overIndex : activitiesInColumn.length;

      moveActivity(activeId, newStatus, newIndex);
    }

    setActiveId(null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  const handleCreateActivity = (status) => {
    setCreateModalStatus(status);
    setIsCreateModalOpen(true);
  };

  const handleEditActivity = (activity) => {
    setEditingActivity(activity);
  };

  const getActivitiesByStatus = (status) => {
    return activities.filter((activity) => activity.status === status);
  };

  const canEditActivities = currentUser?.role === 'director';

  if (!selectedProject) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🎯</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No hay proyecto seleccionado
        </h3>
        <p className="text-gray-500 mb-6">
          Selecciona un proyecto para ver su tablero
        </p>
        <button onClick={onBackToProjects} className="btn btn-primary">
          Ver Proyectos
        </button>
      </div>
    );
  }

  const activeActivity = activeId
    ? activities.find((activity) => activity.id === activeId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="animate-fade-in">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={onBackToProjects}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver a Proyectos
          </button>

          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: selectedProject.color }}
                ></div>
                <h2 className="text-3xl font-bold text-gray-800">
                  {selectedProject.name}
                </h2>
              </div>
              <p className="text-gray-600 mb-4">{selectedProject.description}</p>

              {/* Info del proyecto */}
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600">
                    {format(new Date(selectedProject.start_date), 'dd MMM yyyy', { locale: es })}
                    {' → '}
                    {format(new Date(selectedProject.end_date), 'dd MMM yyyy', { locale: es })}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600">
                    Progreso: <strong className="text-primary-600">{selectedProject.progress}%</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-gray-600">
                    {activities.length} {activities.length === 1 ? 'actividad' : 'actividades'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Barra de progreso del proyecto */}
          <div className="mt-4">
            <div className="progress-bar h-3">
              <div
                className="progress-fill"
                style={{ width: `${selectedProject.progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Tablero Kanban */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COLUMNS.map((column) => {
            const columnActivities = getActivitiesByStatus(column.id);

            return (
              <DroppableColumn
                key={column.id}
                id={column.id}
                title={column.title}
                color={column.color}
                icon={column.icon}
                count={columnActivities.length}
              >
                <SortableContext
                  items={columnActivities.map((a) => a.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3 mb-3">
                    {columnActivities.map((activity) => (
                      <ActivityCard
                        key={activity.id}
                        activity={activity}
                        onEdit={handleEditActivity}
                      />
                    ))}
                  </div>
                </SortableContext>

                {/* Botón para agregar actividad */}
                {canEditActivities && (
                  <button
                    onClick={() => handleCreateActivity(column.id)}
                    className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition-all flex items-center justify-center gap-2 text-gray-600 hover:text-primary-600"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="text-sm font-medium">Agregar Actividad</span>
                  </button>
                )}
              </DroppableColumn>
            );
          })}
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeActivity && (
            <div className="opacity-90">
              <ActivityCard activity={activeActivity} isDragging />
            </div>
          )}
        </DragOverlay>
      </div>

      {/* Modales */}
      {isCreateModalOpen && (
        <CreateActivityModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          initialStatus={createModalStatus}
        />
      )}

      {editingActivity && (
        <EditActivityModal
          isOpen={!!editingActivity}
          onClose={() => setEditingActivity(null)}
          activity={editingActivity}
        />
      )}
    </DndContext>
  );
};

export default ProjectBoard;
