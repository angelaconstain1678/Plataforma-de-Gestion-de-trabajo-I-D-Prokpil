import { useDroppable } from '@dnd-kit/core';

const DroppableColumn = ({ id, title, color, icon, count, children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`${color} rounded-xl p-4 min-h-[500px] transition-all ${
        isOver ? 'ring-4 ring-primary-400 scale-105' : ''
      }`}
    >
      {/* Header de la columna */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{icon}</span>
          <h3 className="font-bold text-gray-800">{title}</h3>
        </div>
        <span className="bg-white px-2.5 py-1 rounded-full text-sm font-semibold text-gray-700 shadow-sm">
          {count}
        </span>
      </div>

      {/* Contenido (actividades) */}
      <div className="custom-scrollbar overflow-y-auto max-h-[calc(100vh-300px)]">
        {children}
      </div>
    </div>
  );
};

export default DroppableColumn;
