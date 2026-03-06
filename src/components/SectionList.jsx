import { useState } from 'react';
import { Plus, Layers } from 'lucide-react';
import useStore from '../store/useStore';
import SectionCard from './SectionCard';
import CreateSectionModal from './CreateSectionModal';
import EditSectionModal from './EditSectionModal';

const SectionList = () => {
  const { sections, selectedProject, currentUser } = useStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);

  const isDirector = currentUser?.role === 'director';

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-gray-600">
          <Layers className="w-5 h-5" />
          <span className="font-medium">
            {sections.length} {sections.length === 1 ? 'sección' : 'secciones'}
          </span>
        </div>

        {isDirector && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Agregar Sección
          </button>
        )}
      </div>

      {/* Section cards */}
      {sections.length === 0 ? (
        <div className="text-center py-12 card">
          <div className="text-5xl mb-4">📂</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            No hay secciones aún
          </h3>
          <p className="text-gray-500 mb-6">
            Las secciones organizan las actividades de tu proyecto
          </p>
          {isDirector && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Crear Primera Sección
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section) => (
            <SectionCard
              key={section.id}
              section={section}
              onEdit={setEditingSection}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {isCreateModalOpen && (
        <CreateSectionModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {editingSection && (
        <EditSectionModal
          isOpen={!!editingSection}
          onClose={() => setEditingSection(null)}
          section={editingSection}
        />
      )}
    </div>
  );
};

export default SectionList;
