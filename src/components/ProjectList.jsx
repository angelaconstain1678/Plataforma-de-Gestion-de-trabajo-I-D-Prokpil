import { useState } from 'react';
import { Plus, Calendar, TrendingUp, Edit2, Trash2, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import useStore from '../store/useStore';
import CreateProjectModal from './CreateProjectModal';
import EditProjectModal from './EditProjectModal';

const ProjectList = ({ onViewBoard }) => {
  const { projects, currentUser, selectProject, deleteProject } = useStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const handleProjectClick = (project) => {
    selectProject(project.id);
    onViewBoard();
  };

  const handleEditClick = (e, project) => {
    e.stopPropagation();
    setEditingProject(project);
  };

  const handleDeleteClick = async (e, projectId) => {
    e.stopPropagation();
    if (window.confirm('¿Estás seguro de eliminar este proyecto? Se eliminarán todas sus actividades.')) {
      await deleteProject(projectId);
    }
  };

  const canEditProjects = currentUser?.role === 'director';

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Mis Proyectos</h2>
          <p className="text-gray-600 mt-1">
            {projects.length} {projects.length === 1 ? 'proyecto activo' : 'proyectos activos'}
          </p>
        </div>

        {canEditProjects && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary flex items-center gap-2 shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            Nuevo Proyecto
          </button>
        )}
      </div>

      {/* Lista de proyectos */}
      {projects.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No hay proyectos todavía
          </h3>
          <p className="text-gray-500 mb-6">
            {canEditProjects
              ? 'Crea tu primer proyecto para comenzar'
              : 'No tienes proyectos asignados'}
          </p>
          {canEditProjects && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Crear Primer Proyecto
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="card p-6 cursor-pointer hover:scale-105 transition-transform duration-200 animate-scale-in"
              onClick={() => handleProjectClick(project)}
              style={{ borderTop: `4px solid ${project.color}` }}
            >
              {/* Header del proyecto */}
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800 flex-1 line-clamp-2">
                  {project.name}
                </h3>

                {canEditProjects && (
                  <div className="flex gap-2 ml-2">
                    <button
                      onClick={(e) => handleEditClick(e, project)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Editar proyecto"
                    >
                      <Edit2 className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteClick(e, project.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar proyecto"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                )}
              </div>

              {/* Descripción */}
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {project.description}
              </p>

              {/* Barra de progreso */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    Progreso
                  </span>
                  <span className="text-sm font-bold text-primary-600">
                    {project.progress}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${project.progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Fechas */}
              <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>
                    {format(new Date(project.start_date), 'dd MMM yyyy', { locale: es })}
                  </span>
                </div>
                <span>→</span>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>
                    {format(new Date(project.end_date), 'dd MMM yyyy', { locale: es })}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <button
                className="w-full btn btn-secondary flex items-center justify-center gap-2 text-sm"
                onClick={() => handleProjectClick(project)}
              >
                <Eye className="w-4 h-4" />
                Ver Tablero
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modales */}
      {isCreateModalOpen && (
        <CreateProjectModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {editingProject && (
        <EditProjectModal
          isOpen={!!editingProject}
          onClose={() => setEditingProject(null)}
          project={editingProject}
        />
      )}
    </div>
  );
};

export default ProjectList;
