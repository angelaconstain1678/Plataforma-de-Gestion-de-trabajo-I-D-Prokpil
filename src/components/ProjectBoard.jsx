import { ArrowLeft, Calendar, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import useStore from '../store/useStore';
import SectionList from './SectionList';

const STATUS_COLORS = {
  pending: '#9CA3AF',
  in_progress: '#3B82F6',
  completed: '#10B981',
};

const CHART_COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

const ProjectBoard = ({ onBackToProjects }) => {
  const { selectedProject, activities, users } = useStore();

  if (!selectedProject) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🎯</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No hay proyecto seleccionado</h3>
        <p className="text-gray-500 mb-6">Selecciona un proyecto para ver su tablero</p>
        <button onClick={onBackToProjects} className="btn btn-primary">
          Ver Proyectos
        </button>
      </div>
    );
  }

  // Datos para grafica de actividades por estado
  const statusChartData = [
    { name: 'Pendiente', value: activities.filter(a => a.status === 'pending').length, color: STATUS_COLORS.pending },
    { name: 'En Progreso', value: activities.filter(a => a.status === 'in_progress').length, color: STATUS_COLORS.in_progress },
    { name: 'Completada', value: activities.filter(a => a.status === 'completed').length, color: STATUS_COLORS.completed },
  ].filter(d => d.value > 0);

  // Datos para grafica de actividades por ejecutor
  const executorChartData = users
    .map((user, index) => ({
      name: user.name.split(' ')[0],
      fullName: user.name,
      avatar: user.avatar,
      total: activities.filter(a => a.assigned_to === user.id).length,
      completadas: activities.filter(a => a.assigned_to === user.id && a.status === 'completed').length,
      color: CHART_COLORS[index % CHART_COLORS.length],
    }))
    .filter(d => d.total > 0);

  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = executorChartData.find(d => d.name === label);
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-800 mb-1">
            {data?.avatar} {data?.fullName || label}
          </p>
          <p className="text-sm text-gray-600">{payload[0].value} actividades totales</p>
          {data && (
            <p className="text-xs text-green-600">{data.completadas} completadas</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={onBackToProjects}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Volver a Proyectos
        </button>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: selectedProject.color }} />
              <h2 className="text-3xl font-bold text-gray-800">{selectedProject.name}</h2>
            </div>
            <p className="text-gray-600 mb-4">{selectedProject.description}</p>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-gray-600">
                  {format(new Date(selectedProject.start_date), 'dd MMM yyyy', { locale: es })}
                  {' → '}
                  {format(new Date(selectedProject.end_date), 'dd MMM yyyy', { locale: es })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gray-500" />
                <span className="text-gray-600">
                  Progreso: <strong className="text-primary-600">{selectedProject.progress}%</strong>
                </span>
              </div>
              <span className="text-gray-600">
                {activities.length} {activities.length === 1 ? 'actividad' : 'actividades'}
              </span>
            </div>
          </div>
        </div>

        {/* Barra de progreso del proyecto */}
        <div className="mt-4">
          <div className="progress-bar h-3">
            <div className="progress-fill" style={{ width: `${selectedProject.progress}%` }} />
          </div>
        </div>
      </div>

      {/* Graficas del proyecto */}
      {activities.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Grafica 1: Actividades por estado (torta) */}
          <div className="card p-6">
            <h3 className="text-base font-semibold text-gray-800 mb-4">Progreso por Estado</h3>
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    labelLine={false}
                    label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                      if (percent < 0.05) return null;
                      const RADIAN = Math.PI / 180;
                      const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                      const x = cx + radius * Math.cos(-midAngle * RADIAN);
                      const y = cy + radius * Math.sin(-midAngle * RADIAN);
                      return (
                        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-sm font-bold">
                          {`${(percent * 100).toFixed(0)}%`}
                        </text>
                      );
                    }}
                  >
                    {statusChartData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value} actividades`, name]}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value, entry) => (
                      <span className="text-sm text-gray-700">
                        {value} ({entry.payload.value})
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-60 flex items-center justify-center text-gray-400">
                <p className="text-sm">Sin datos suficientes</p>
              </div>
            )}
          </div>

          {/* Grafica 2: Actividades por ejecutor (barras) */}
          <div className="card p-6">
            <h3 className="text-base font-semibold text-gray-800 mb-4">Actividades por Ejecutor</h3>
            {executorChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={executorChartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={60}>
                    {executorChartData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-60 flex items-center justify-center text-gray-400">
                <p className="text-sm">Sin actividades asignadas</p>
              </div>
            )}

            {/* Leyenda de ejecutores */}
            {executorChartData.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-3">
                {executorChartData.map((exec, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: exec.color }} />
                    <span>{exec.avatar} {exec.fullName}</span>
                    <span className="font-semibold text-gray-800">({exec.total})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lista de secciones */}
      <SectionList />
    </div>
  );
};

export default ProjectBoard;
