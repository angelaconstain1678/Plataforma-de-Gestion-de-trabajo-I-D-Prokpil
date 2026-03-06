import { useEffect, useState, useMemo } from 'react';
import { BarChart3, FolderKanban, ListChecks, CheckSquare, ExternalLink, AlertCircle, ChevronUp, ChevronDown, ChevronsUpDown, X } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import StatCard from './StatCard';
import PieChartWidget from './PieChartWidget';
import useStore from '../store/useStore';
import * as db from '../lib/dbV2';

const PRIORITY_CONFIG = {
  high: { label: 'Alta', classes: 'bg-red-100 text-red-700' },
  medium: { label: 'Media', classes: 'bg-yellow-100 text-yellow-700' },
  low: { label: 'Baja', classes: 'bg-gray-100 text-gray-600' },
};

const STATUS_CONFIG = {
  pending: { label: 'Pendiente', classes: 'bg-gray-100 text-gray-700' },
  in_progress: { label: 'En Progreso', classes: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Completada', classes: 'bg-green-100 text-green-700' },
};

const STATUS_COLORS = {
  pending: '#9CA3AF',
  in_progress: '#3B82F6',
  completed: '#10B981',
};

const Dashboard = ({ setView }) => {
  const { dashboardStats, loadDashboardStats, projects, users, selectProject, isLoading } = useStore();
  const [greeting, setGreeting] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [projectActivities, setProjectActivities] = useState([]);
  const [loadingProject, setLoadingProject] = useState(false);
  const [allActivities, setAllActivities] = useState([]);

  // Filtros y ordenamiento de la tabla
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [filterUser, setFilterUser] = useState('');
  const [sortField, setSortField] = useState('priority');
  const [sortDir, setSortDir] = useState('asc');

  useEffect(() => {
    loadDashboardStats();
    loadAllActivities();
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Buenos dias');
    else if (hour < 18) setGreeting('Buenas tardes');
    else setGreeting('Buenas noches');
  }, [loadDashboardStats]);

  const loadAllActivities = async () => {
    try {
      const activities = await db.getAllActivities();
      setAllActivities(activities);
    } catch (e) {
      console.error('Error loading all activities:', e);
    }
  };

  const handleProjectClick = async (project) => {
    if (selectedProjectId === project.id) {
      setSelectedProjectId(null);
      setProjectActivities([]);
      return;
    }
    setSelectedProjectId(project.id);
    setLoadingProject(true);
    try {
      const activities = await db.getActivitiesByProject(project.id);
      setProjectActivities(activities);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProject(false);
    }
  };

  const handleGoToBoard = async (project) => {
    await selectProject(project.id);
    setView('board');
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const stats = dashboardStats || {
    totalProjects: 0,
    activeProjects: 0,
    totalActivities: 0,
    totalTasks: 0,
    activitiesByStatus: { pending: 0, in_progress: 0, completed: 0 },
    pieChartData: [],
  };

  const totalActivities =
    stats.activitiesByStatus.pending +
    stats.activitiesByStatus.in_progress +
    stats.activitiesByStatus.completed;
  const completionRate =
    totalActivities > 0
      ? Math.round((stats.activitiesByStatus.completed / totalActivities) * 100)
      : 0;

  // Datos del grafico de torta del proyecto seleccionado
  const projectPieData = selectedProject
    ? [
        { name: 'Pendiente', value: projectActivities.filter(a => a.status === 'pending').length, color: STATUS_COLORS.pending },
        { name: 'En Progreso', value: projectActivities.filter(a => a.status === 'in_progress').length, color: STATUS_COLORS.in_progress },
        { name: 'Completada', value: projectActivities.filter(a => a.status === 'completed').length, color: STATUS_COLORS.completed },
      ].filter(d => d.value > 0)
    : [];

  const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
  const STATUS_ORDER = { pending: 0, in_progress: 1, completed: 2 };

  const filteredActivities = useMemo(() => {
    let result = [...allActivities];

    if (filterStatus) result = result.filter(a => a.status === filterStatus);
    if (filterPriority) result = result.filter(a => a.priority === filterPriority);
    if (filterProject) result = result.filter(a => a.project_id === filterProject);
    if (filterUser) result = result.filter(a => a.assigned_to === filterUser);

    result.sort((a, b) => {
      let valA, valB;
      if (sortField === 'priority') { valA = PRIORITY_ORDER[a.priority] ?? 1; valB = PRIORITY_ORDER[b.priority] ?? 1; }
      else if (sortField === 'status') { valA = STATUS_ORDER[a.status] ?? 0; valB = STATUS_ORDER[b.status] ?? 0; }
      else if (sortField === 'name') { valA = a.name.toLowerCase(); valB = b.name.toLowerCase(); }
      else if (sortField === 'due_date') { valA = a.due_date || '9999'; valB = b.due_date || '9999'; }
      else if (sortField === 'project') {
        valA = (projects.find(p => p.id === a.project_id)?.name || '').toLowerCase();
        valB = (projects.find(p => p.id === b.project_id)?.name || '').toLowerCase();
      } else if (sortField === 'user') {
        valA = (users.find(u => u.id === a.assigned_to)?.name || '').toLowerCase();
        valB = (users.find(u => u.id === b.assigned_to)?.name || '').toLowerCase();
      }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [allActivities, filterStatus, filterPriority, filterProject, filterUser, sortField, sortDir, projects, users]);

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />;
    return sortDir === 'asc'
      ? <ChevronUp className="w-3.5 h-3.5 text-primary-600" />
      : <ChevronDown className="w-3.5 h-3.5 text-primary-600" />;
  };

  const activeFilterCount = [filterStatus, filterPriority, filterProject, filterUser].filter(Boolean).length;

  const clearFilters = () => {
    setFilterStatus(''); setFilterPriority(''); setFilterProject(''); setFilterUser('');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{greeting} </h1>
        <p className="text-gray-600">Aqui tienes un resumen del estado de tus proyectos</p>
      </div>

      {/* Estadisticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Proyectos Activos"
          value={stats.activeProjects}
          icon={<FolderKanban />}
          color="primary"
          subtitle={`${stats.totalProjects} totales`}
        />
        <StatCard
          title="Total Actividades"
          value={stats.totalActivities}
          icon={<ListChecks />}
          color="info"
          subtitle="En todos los proyectos"
        />
        <StatCard
          title="Completadas"
          value={stats.activitiesByStatus.completed}
          icon={<CheckSquare />}
          color="success"
          subtitle={`${completionRate}% del total`}
        />
        <StatCard
          title="Total Tareas"
          value={stats.totalTasks}
          icon={<BarChart3 />}
          color="secondary"
          subtitle="Distribuidas en actividades"
        />
      </div>

      {/* Graficas y Proyectos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Grafica global */}
        <PieChartWidget
          data={stats.pieChartData}
          title="Distribucion Global de Actividades"
        />

        {/* Panel de proyectos / detalle de proyecto */}
        <div className="card p-6">
          {!selectedProject ? (
            <>
              <h3 className="text-lg font-semibold text-gray-800 mb-1">Proyectos Activos</h3>
              <p className="text-xs text-gray-400 mb-4">Haz click en un proyecto para ver su resumen</p>

              {projects.filter(p => p.status === 'active').length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                  <span className="text-6xl mb-4">📁</span>
                  <p>No hay proyectos activos</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto custom-scrollbar">
                  {projects.filter(p => p.status === 'active').map((project) => (
                    <div
                      key={project.id}
                      className="p-4 bg-gray-50 rounded-lg hover:bg-primary-50 hover:border-primary-200 border border-transparent transition-all cursor-pointer"
                      onClick={() => handleProjectClick(project)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                          <h4 className="font-semibold text-gray-800 line-clamp-1">{project.name}</h4>
                        </div>
                        <span className="text-sm font-bold text-primary-600 flex-shrink-0">{project.progress}%</span>
                      </div>
                      <div className="progress-bar mb-2">
                        <div className="progress-fill" style={{ width: `${project.progress}%` }} />
                      </div>
                      <p className="text-xs text-gray-400 line-clamp-1">{project.description}</p>
                      <p className="text-xs text-primary-500 mt-1 font-medium">Click para ver resumen →</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {/* Detalle del proyecto seleccionado */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: selectedProject.color }} />
                  <h3 className="text-lg font-semibold text-gray-800 truncate">{selectedProject.name}</h3>
                </div>
                <div className="flex gap-2 flex-shrink-0 ml-2">
                  <button
                    onClick={() => handleGoToBoard(selectedProject)}
                    className="btn btn-primary text-xs flex items-center gap-1 py-1.5"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Ver Tablero
                  </button>
                  <button
                    onClick={() => { setSelectedProjectId(null); setProjectActivities([]); }}
                    className="btn btn-secondary text-xs py-1.5"
                  >
                    Volver
                  </button>
                </div>
              </div>

              {loadingProject ? (
                <div className="flex items-center justify-center h-48">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-200 border-t-primary-600" />
                </div>
              ) : (
                <>
                  {/* Resumen de estados */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-gray-700">
                        {projectActivities.filter(a => a.status === 'pending').length}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Pendientes</p>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">
                        {projectActivities.filter(a => a.status === 'in_progress').length}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">En Progreso</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">
                        {projectActivities.filter(a => a.status === 'completed').length}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Completadas</p>
                    </div>
                  </div>

                  {/* Grafica de torta del proyecto */}
                  {projectPieData.length > 0 ? (
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={projectPieData}
                            cx="50%"
                            cy="50%"
                            outerRadius={65}
                            dataKey="value"
                            labelLine={false}
                            label={({ percent }) =>
                              percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : null
                            }
                          >
                            {projectPieData.map((entry, i) => (
                              <Cell key={i} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value, name) => [`${value} actividades`, name]}
                          />
                          <Legend
                            verticalAlign="bottom"
                            height={28}
                            formatter={(value, entry) => (
                              <span className="text-xs text-gray-700">
                                {value} ({entry.payload.value})
                              </span>
                            )}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-44 flex items-center justify-center text-gray-400">
                      <p className="text-sm">No hay actividades en este proyecto</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Tabla de todas las actividades */}
      <div className="card p-6 mb-8">
        {/* Header de la tabla */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Todas las Actividades</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {filteredActivities.length} de {allActivities.length} actividades
              {activeFilterCount > 0 && ` (${activeFilterCount} filtro${activeFilterCount > 1 ? 's' : ''} activo${activeFilterCount > 1 ? 's' : ''})`}
            </p>
          </div>
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-medium border border-red-200 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Filtros */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Estado</label>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-300"
            >
              <option value="">Todos</option>
              <option value="pending">Pendiente</option>
              <option value="in_progress">En Progreso</option>
              <option value="completed">Completada</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Prioridad</label>
            <select
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-300"
            >
              <option value="">Todas</option>
              <option value="high">Alta</option>
              <option value="medium">Media</option>
              <option value="low">Baja</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Proyecto</label>
            <select
              value={filterProject}
              onChange={e => setFilterProject(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-300"
            >
              <option value="">Todos</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Responsable</label>
            <select
              value={filterUser}
              onChange={e => setFilterUser(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-300"
            >
              <option value="">Todos</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>
              ))}
            </select>
          </div>
        </div>

        {allActivities.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <span className="text-4xl block mb-2">📋</span>
            <p>No hay actividades registradas</p>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <span className="text-4xl block mb-2">🔍</span>
            <p>Ningun resultado con los filtros seleccionados</p>
            <button onClick={clearFilters} className="mt-3 text-sm text-primary-600 hover:underline">
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  {/* Columna ordenable: Actividad */}
                  <th className="text-left py-3 px-4">
                    <button
                      onClick={() => handleSort('name')}
                      className="flex items-center gap-1 font-medium text-gray-600 hover:text-primary-600 transition-colors"
                    >
                      Actividad <SortIcon field="name" />
                    </button>
                  </th>
                  {/* Columna ordenable: Proyecto */}
                  <th className="text-left py-3 px-4">
                    <button
                      onClick={() => handleSort('project')}
                      className="flex items-center gap-1 font-medium text-gray-600 hover:text-primary-600 transition-colors"
                    >
                      Proyecto <SortIcon field="project" />
                    </button>
                  </th>
                  {/* Columna ordenable: Responsable */}
                  <th className="text-left py-3 px-4">
                    <button
                      onClick={() => handleSort('user')}
                      className="flex items-center gap-1 font-medium text-gray-600 hover:text-primary-600 transition-colors"
                    >
                      Responsable <SortIcon field="user" />
                    </button>
                  </th>
                  {/* Columna ordenable: Prioridad */}
                  <th className="text-left py-3 px-4">
                    <button
                      onClick={() => handleSort('priority')}
                      className="flex items-center gap-1 font-medium text-gray-600 hover:text-primary-600 transition-colors"
                    >
                      Prioridad <SortIcon field="priority" />
                    </button>
                  </th>
                  {/* Columna ordenable: Estado */}
                  <th className="text-left py-3 px-4">
                    <button
                      onClick={() => handleSort('status')}
                      className="flex items-center gap-1 font-medium text-gray-600 hover:text-primary-600 transition-colors"
                    >
                      Estado <SortIcon field="status" />
                    </button>
                  </th>
                  {/* Columna ordenable: Fecha */}
                  <th className="text-left py-3 px-4">
                    <button
                      onClick={() => handleSort('due_date')}
                      className="flex items-center gap-1 font-medium text-gray-600 hover:text-primary-600 transition-colors"
                    >
                      Vence <SortIcon field="due_date" />
                    </button>
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Ir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredActivities.map((activity) => {
                  const project = projects.find(p => p.id === activity.project_id);
                  const user = users.find(u => u.id === activity.assigned_to);
                  const priority = PRIORITY_CONFIG[activity.priority] || PRIORITY_CONFIG.medium;
                  const status = STATUS_CONFIG[activity.status] || STATUS_CONFIG.pending;

                  return (
                    <tr key={activity.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-medium text-gray-800 line-clamp-1">{activity.name}</p>
                      </td>
                      <td className="py-3 px-4">
                        {project ? (
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                            <span className="text-gray-700 line-clamp-1">{project.name}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {user ? (
                          <div className="flex items-center gap-1.5">
                            <span>{user.avatar}</span>
                            <span className="text-gray-700">{user.name.split(' ')[0]}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">Sin asignar</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${priority.classes}`}>
                          <AlertCircle className="w-3 h-3" />
                          {priority.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${status.classes}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500">
                        {activity.due_date
                          ? format(new Date(activity.due_date), 'dd MMM yyyy', { locale: es })
                          : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="py-3 px-4">
                        {project && (
                          <button
                            onClick={() => handleGoToBoard(project)}
                            className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 font-medium transition-colors whitespace-nowrap"
                            title="Ir al tablero del proyecto"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Ir
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Resumen por Estado */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 border-l-4 border-gray-400">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-700">Pendientes</h4>
            <span className="text-2xl">📋</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{stats.activitiesByStatus.pending}</p>
          <p className="text-sm text-gray-500 mt-1">actividades por comenzar</p>
        </div>

        <div className="card p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-700">En Progreso</h4>
            <span className="text-2xl">⚡</span>
          </div>
          <p className="text-3xl font-bold text-blue-600">{stats.activitiesByStatus.in_progress}</p>
          <p className="text-sm text-gray-500 mt-1">actividades en desarrollo</p>
        </div>

        <div className="card p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-700">Completadas</h4>
            <span className="text-2xl">✅</span>
          </div>
          <p className="text-3xl font-bold text-green-600">{stats.activitiesByStatus.completed}</p>
          <p className="text-sm text-gray-500 mt-1">actividades finalizadas</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
