import { useState } from 'react';
import { X } from 'lucide-react';
import useStore from '../store/useStore';

const AVATARS = ['👤', '👨‍💼', '👩‍💼', '👨‍💻', '👩‍💻', '👨‍🔬', '👩‍🔬', '👨‍🎨', '👩‍🎨', '🧑‍💼', '🧑‍💻', '🧑‍🔬'];

const EditUserModal = ({ isOpen, onClose, user }) => {
  const { updateUser } = useStore();

  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || AVATARS[0],
    phone: user.phone || '',
    department: user.department || '',
    is_active: user.is_active !== false,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es obligatorio';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es obligatorio';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no es válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await updateUser(user.id, formData);
      onClose();
    } catch (error) {
      console.error('Error updating user:', error);
      if (error.message && error.message.includes('email')) {
        setErrors({ email: 'Este email ya está en uso por otro usuario' });
      } else {
        alert('Error al actualizar usuario. Por favor intenta de nuevo.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Editar Usuario</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre Completo *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`input ${errors.name ? 'border-red-500' : ''}`}
              placeholder="Ej: Juan Pérez"
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`input ${errors.email ? 'border-red-500' : ''}`}
              placeholder="Ej: juan.perez@prokpil.com"
              disabled={isSubmitting}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          {/* Rol */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rol *
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="input"
              disabled={isSubmitting}
            >
              <option value="ejecutor">Ejecutor</option>
              <option value="director">Director</option>
            </select>
            <p className="mt-1 text-xs text-gray-500">
              {formData.role === 'director'
                ? 'Puede crear, editar y eliminar proyectos y usuarios'
                : 'Puede trabajar en actividades y subir entregables'}
            </p>
          </div>

          {/* Avatar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Avatar
            </label>
            <div className="flex flex-wrap gap-3">
              {AVATARS.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, avatar }))}
                  className={`w-12 h-12 text-2xl rounded-lg transition-all ${
                    formData.avatar === avatar
                      ? 'ring-4 ring-primary-500 scale-110 bg-primary-50'
                      : 'hover:scale-110 hover:bg-gray-100'
                  }`}
                  disabled={isSubmitting}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          {/* Teléfono (opcional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Teléfono (opcional)
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="input"
              placeholder="Ej: +1234567890"
              disabled={isSubmitting}
            />
          </div>

          {/* Departamento (opcional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Departamento (opcional)
            </label>
            <input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="input"
              placeholder="Ej: Innovación y Desarrollo"
              disabled={isSubmitting}
            />
          </div>

          {/* Estado activo/inactivo */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              disabled={isSubmitting}
            />
            <label htmlFor="is_active" className="flex-1 cursor-pointer">
              <span className="block text-sm font-medium text-gray-700">
                Usuario Activo
              </span>
              <span className="block text-xs text-gray-500 mt-0.5">
                Los usuarios inactivos no pueden acceder al sistema
              </span>
            </label>
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary flex items-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Guardando...
                </>
              ) : (
                'Guardar Cambios'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
