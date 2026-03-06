import { useEffect, useState } from 'react';
import useStore from './store/useStore';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ProjectList from './components/ProjectList';
import ProjectBoard from './components/ProjectBoard';
import UserManagement from './components/UserManagement';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const {
    isLoading,
    error,
    selectedProject,
    initializeApp,
    clearError,
  } = useStore();

  const [view, setView] = useState('dashboard'); // 'dashboard' | 'projects' | 'board' | 'users'

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  useEffect(() => {
    // Cambiar a vista de tablero cuando se selecciona un proyecto
    if (selectedProject && view !== 'board') {
      setView('board');
    }
  }, [selectedProject]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Renderizar vista según estado
  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard setView={setView} />;
      case 'projects':
        return <ProjectList onViewBoard={() => setView('board')} />;
      case 'board':
        return <ProjectBoard onBackToProjects={() => setView('projects')} />;
      case 'users':
        return <UserManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <Header view={view} setView={setView} />

      <main className="container mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between animate-slide-down">
            <div className="flex items-center gap-2">
              <span className="text-red-600">⚠️</span>
              <p className="text-red-800">{error}</p>
            </div>
            <button
              onClick={clearError}
              className="text-red-600 hover:text-red-800 font-medium"
            >
              ✕
            </button>
          </div>
        )}

        {renderView()}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center text-gray-600 text-sm">
        <p>
          Prokpil Project Manager V2 - Laboratorio de Innovación y Desarrollo
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Con Dashboard, Gestión de Usuarios y más • Datos en IndexedDB
        </p>
      </footer>
    </div>
  );
}

export default App;
