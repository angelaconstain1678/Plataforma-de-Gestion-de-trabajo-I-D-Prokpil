import { Download, Trash2, CheckCircle, Clock, FileText, Image, FileSpreadsheet, Archive } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import useStore from '../store/useStore';

const FILE_ICONS = {
  'application/pdf': { icon: FileText, color: 'text-red-500' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { icon: FileText, color: 'text-blue-500' },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': { icon: FileSpreadsheet, color: 'text-green-500' },
  'application/zip': { icon: Archive, color: 'text-yellow-600' },
  'application/x-rar-compressed': { icon: Archive, color: 'text-yellow-600' },
};

const isImage = (type) => type?.startsWith('image/');

const getFileIcon = (type) => {
  if (isImage(type)) return { icon: Image, color: 'text-purple-500' };
  return FILE_ICONS[type] || { icon: FileText, color: 'text-gray-500' };
};

const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const DeliverableCard = ({ deliverable, onApprove, onDelete }) => {
  const { users, currentUser } = useStore();

  const uploadedByUser = users.find((u) => u.id === deliverable.uploaded_by);
  const approvedByUser = users.find((u) => u.id === deliverable.approved_by);
  const isDirector = currentUser?.role === 'director';
  const isUploader = currentUser?.id === deliverable.uploaded_by;
  const canDelete = isDirector || isUploader;

  const { icon: FileIcon, color: iconColor } = getFileIcon(deliverable.file_type);

  const handleDownload = () => {
    if (!deliverable.file_data) return;
    const link = document.createElement('a');
    link.href = deliverable.file_data;
    link.download = deliverable.file_name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      {/* File icon / thumbnail */}
      <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0 border">
        {isImage(deliverable.file_type) && deliverable.file_data ? (
          <img
            src={deliverable.file_data}
            alt={deliverable.file_name}
            className="w-10 h-10 rounded-lg object-cover"
          />
        ) : (
          <FileIcon className={`w-5 h-5 ${iconColor}`} />
        )}
      </div>

      {/* File info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{deliverable.file_name}</p>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          {formatFileSize(deliverable.file_size) && (
            <span>{formatFileSize(deliverable.file_size)}</span>
          )}
          {uploadedByUser && (
            <span>por {uploadedByUser.name.split(' ')[0]}</span>
          )}
          {deliverable.upload_date && (
            <span>{format(new Date(deliverable.upload_date), 'dd MMM', { locale: es })}</span>
          )}
        </div>
        {deliverable.description && (
          <p className="text-xs text-gray-400 mt-0.5 truncate">{deliverable.description}</p>
        )}
      </div>

      {/* Status badge */}
      {deliverable.is_approved ? (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 flex-shrink-0">
          <CheckCircle className="w-3 h-3" />
          Aprobado
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 flex-shrink-0">
          <Clock className="w-3 h-3" />
          Pendiente
        </span>
      )}

      {/* Actions */}
      <div className="flex gap-1 flex-shrink-0">
        {isDirector && !deliverable.is_approved && (
          <button
            onClick={() => onApprove(deliverable)}
            className="p-1.5 hover:bg-green-50 rounded transition-colors"
            title="Aprobar entregable"
          >
            <CheckCircle className="w-4 h-4 text-green-600" />
          </button>
        )}

        {deliverable.file_data && (
          <button
            onClick={handleDownload}
            className="p-1.5 hover:bg-blue-50 rounded transition-colors"
            title="Descargar"
          >
            <Download className="w-4 h-4 text-blue-600" />
          </button>
        )}

        {canDelete && (
          <button
            onClick={() => onDelete(deliverable)}
            className="p-1.5 hover:bg-red-50 rounded transition-colors"
            title="Eliminar"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        )}
      </div>
    </div>
  );
};

export default DeliverableCard;
