import { useState } from 'react';
import { Plus, Edit2, Trash2, UserCheck, UserX, Mail, Shield } from 'lucide-react';
import useStore from '../store/useStore';
import CreateUserModal from './CreateUserModal';
import EditUserModal from './EditUserModal';

const UserManagement = () => {
  const { users, currentUser, deleteUser } = useStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'director', 'ejecutor'

  const canManageUsers = currentUser?.role === 'director';

  const handleDeleteUser = async (userId) => {
    if (userId === currentUser?.id) {
      alert('No puedes eliminar tu propio usuario');
      return;
    }

    if (window.confirm('¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer.')) {
      try {
        await deleteUser(userId);
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Error al eliminar usuario');
      }
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
  };

  // Filtrar usuarios
  const filteredUsers = users.filter(user => {
    if (filter === 'all') return true;
    return user.role === filter;
  });

  // Contar por rol
  const directorsCount = users.filter(u => u.role === 'director').length;
  const ejecutoresCount = users.filter(u => u.role === 'ejecutor').length;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Gestión de Usuarios</h2>
          <p className="text-gray-600 mt-1">
            {users.length} {users.length === 1 ? 'usuario registrado' : 'usuarios registrados'}
          </p>
        </div>

        {canManageUsers && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary flex items-center gap-2 shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            Nuevo Usuario
          </button>
        )}
      </div>

      {!canManageUsers && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
          <Shield className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div>
            <p className="font-medium text-yellow-800">Permisos limitados</p>
            <p className="text-sm text-yellow-700 mt-1">
              Solo los directores pueden crear, editar y eliminar usuarios.
            </p>
          </div>
        </div>
      )}

      {/* Filtros y Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`card p-4 transition-all ${
            filter === 'all'
              ? 'ring-2 ring-primary-500 bg-primary-50'
              : 'hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Todos</p>
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
            <span className="text-3xl">👥</span>
          </div>
        </button>

        <button
          onClick={() => setFilter('director')}
          className={`card p-4 transition-all ${
            filter === 'director'
              ? 'ring-2 ring-purple-500 bg-purple-50'
              : 'hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Directores</p>
              <p className="text-2xl font-bold text-purple-600">{directorsCount}</p>
            </div>
            <span className="text-3xl">👨‍💼</span>
          </div>
        </button>

        <button
          onClick={() => setFilter('ejecutor')}
          className={`card p-4 transition-all ${
            filter === 'ejecutor'
              ? 'ring-2 ring-blue-500 bg-blue-50'
              : 'hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ejecutores</p>
              <p className="text-2xl font-bold text-blue-600">{ejecutoresCount}</p>
            </div>
            <span className="text-3xl">👨‍💻</span>
          </div>
        </button>
      </div>

      {/* Lista de Usuarios */}
      {filteredUsers.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-6xl mb-4 block">👤</span>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No hay usuarios en este filtro
          </h3>
          <p className="text-gray-500">
            {filter === 'all'
              ? 'Crea tu primer usuario para comenzar'
              : `No hay usuarios con rol de ${filter === 'director' ? 'Director' : 'Ejecutor'}`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => {
            const isCurrentUser = user.id === currentUser?.id;

            return (
              <div
                key={user.id}
                className={`card p-6 transition-all hover:shadow-xl ${
                  isCurrentUser ? 'ring-2 ring-primary-500' : ''
                }`}
              >
                {/* Avatar y nombre */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-2xl shadow-lg">
                      {user.avatar || '👤'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                        {user.name}
                        {isCurrentUser && (
                          <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                            Tú
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {user.is_active !== false ? (
                    <UserCheck className="w-5 h-5 text-green-500" title="Activo" />
                  ) : (
                    <UserX className="w-5 h-5 text-red-500" title="Inactivo" />
                  )}
                </div>

                {/* Rol */}
                <div className="mb-4">
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                      user.role === 'director'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    <Shield className="w-3 h-3" />
                    {user.role === 'director' ? 'Director' : 'Ejecutor'}
                  </span>
                </div>

                {/* Información adicional */}
                {(user.phone || user.department) && (
                  <div className="mb-4 text-sm text-gray-600 space-y-1">
                    {user.phone && (
                      <p>📞 {user.phone}</p>
                    )}
                    {user.department && (
                      <p>🏢 {user.department}</p>
                    )}
                  </div>
                )}

                {/* Acciones */}
                {canManageUsers && (
                  <div className="flex gap-2 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleEditUser(user)}
                      className="flex-1 btn btn-secondary flex items-center justify-center gap-2 text-sm"
                    >
                      <Edit2 className="w-4 h-4" />
                      Editar
                    </button>
                    {!isCurrentUser && (
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="btn btn-danger flex items-center justify-center gap-2 text-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modales */}
      {isCreateModalOpen && (
        <CreateUserModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {editingUser && (
        <EditUserModal
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          user={editingUser}
        />
      )}
    </div>
  );
};

export default UserManagement;
