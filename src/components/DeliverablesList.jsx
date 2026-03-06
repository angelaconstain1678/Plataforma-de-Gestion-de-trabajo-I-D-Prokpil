import { useState, useEffect } from 'react';
import { Paperclip, Upload } from 'lucide-react';
import useStore from '../store/useStore';
import * as db from '../lib/dbV2';
import DeliverableCard from './DeliverableCard';
import UploadDeliverableModal from './UploadDeliverableModal';

const DeliverablesList = ({ activityId, taskId }) => {
  const { currentUser, approveDeliverable, deleteDeliverable } = useStore();
  const [deliverables, setDeliverables] = useState([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const isDirector = currentUser?.role === 'director';

  useEffect(() => {
    loadDeliverables();
  }, [activityId, taskId]);

  const loadDeliverables = async () => {
    try {
      let result = [];
      if (taskId) {
        result = await db.getDeliverablesByTask(taskId);
      } else if (activityId) {
        result = await db.getDeliverablesByActivity(activityId);
      }
      setDeliverables(result);
    } catch (error) {
      console.error('Error loading deliverables:', error);
    }
  };

  const handleApprove = async (deliverable) => {
    await approveDeliverable(deliverable.id, currentUser?.id);
    await loadDeliverables();
  };

  const handleDelete = async (deliverable) => {
    if (window.confirm(`¿Eliminar el entregable "${deliverable.file_name}"?`)) {
      await deleteDeliverable(deliverable.id);
      await loadDeliverables();
    }
  };

  if (deliverables.length === 0 && !isDirector) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-sm text-gray-600">
          <Paperclip className="w-4 h-4" />
          <span className="font-medium">
            Entregables ({deliverables.length})
          </span>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          Subir
        </button>
      </div>

      {deliverables.length > 0 && (
        <div className="space-y-2">
          {deliverables.map((deliverable) => (
            <DeliverableCard
              key={deliverable.id}
              deliverable={deliverable}
              onApprove={handleApprove}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {isUploadOpen && (
        <UploadDeliverableModal
          activityId={activityId}
          taskId={taskId}
          isOpen={isUploadOpen}
          onClose={() => {
            setIsUploadOpen(false);
            loadDeliverables();
          }}
        />
      )}
    </div>
  );
};

export default DeliverablesList;
