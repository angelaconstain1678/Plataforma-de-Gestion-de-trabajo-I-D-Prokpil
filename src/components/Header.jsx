import { User, Briefcase, Settings, BarChart3, Users } from 'lucide-react';
import useStore from '../store/useStore';

const Header = ({ view, setView }) => {
  const { currentUser, switchUserRole } = useStore();

  const handleRoleChange = async (e) => {
    const newRole = e.target.value;
    await switchUserRole(newRole);
  };

  const isDirector = currentUser?.role === 'director';

  return (
    <header className="bg-white shadow-md border-b border-gray-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo y título */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center text-white text-2xl shadow-lg">
              🚀
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gradient">
                Prokpil Project Manager
              </h1>
              <p className="text-xs text-gray-500">
                Laboratorio de Innovación y Desarrollo
              </p>
            </div>
          </div>

          {/* Navegación y usuario */}
          <div className="flex items-center gap-4">
            {/* Navegación */}
            <nav className="hidden md:flex gap-2">
              <button
                onClick={() => setView('dashboard')}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  view === 'dashboard'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Dashboard
              </button>

              <button
                onClick={() => setView('projects')}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  view === 'projects'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                Proyectos
              </button>

              {isDirector && (
                <button
                  onClick={() => setView('users')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    view === 'users'
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Usuarios
                </button>
              )}
            </nav>

            {/* Selector de rol (modo demo) */}
            {currentUser && (
              <div className="flex items-center gap-3 border-l pl-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{currentUser.avatar}</span>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium text-gray-800">
                      {currentUser.name}
                    </p>
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3 text-gray-400" />
                      <select
                        value={currentUser.role}
                        onChange={handleRoleChange}
                        className="text-xs text-gray-600 bg-transparent border-none focus:outline-none cursor-pointer hover:text-primary-600"
                      >
                        <option value="director">Director</option>
                        <option value="ejecutor">Ejecutor</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Badge de modo demo */}
                <div className="hidden lg:block">
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                    <Settings className="w-3 h-3" />
                    Modo Demo
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
