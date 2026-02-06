import { create } from 'zustand';
import { nanoid } from 'nanoid';
import * as db from '../lib/db';

/**
 * Store principal de la aplicación usando Zustand
 * Maneja el estado global de usuarios, proyectos y actividades
 */
const useStore = create((set, get) => ({
  // ============================================================================
  // ESTADO
  // ============================================================================

  // Usuario actual (simulado)
  currentUser: null,

  // Datos
  users: [],
  projects: [],
  activities: [],

  // UI State
  isLoading: false,
  error: null,
  selectedProject: null,

  // ============================================================================
  // ACCIONES - USUARIOS
  // ============================================================================

  setCurrentUser: (user) => set({ currentUser: user }),

  switchUserRole: async (role) => {
    const { currentUser } = get();
    if (!currentUser) return;

    const updatedUser = await db.updateUser(currentUser.id, { role });
    set({ currentUser: updatedUser });
    await get().loadUsers();
  },

  loadUsers: async () => {
    try {
      const users = await db.getAllUsers();
      set({ users });
    } catch (error) {
      set({ error: error.message });
    }
  },

  createUser: async (userData) => {
    try {
      const id = nanoid();
      await db.createUser({ id, ...userData });
      await get().loadUsers();
      return id;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================================
  // ACCIONES - PROYECTOS
  // ============================================================================

  loadProjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const projects = await db.getAllProjects();
      set({ projects, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  selectProject: (projectId) => {
    const { projects } = get();
    const project = projects.find(p => p.id === projectId);
    set({ selectedProject: project });
    if (project) {
      get().loadActivitiesByProject(projectId);
    }
  },

  createProject: async (projectData) => {
    try {
      set({ isLoading: true });
      const id = nanoid();
      await db.createProject({
        id,
        ...projectData,
        status: 'active',
      });
      await get().loadProjects();
      set({ isLoading: false });
      return id;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateProject: async (id, updates) => {
    try {
      await db.updateProject(id, updates);
      await get().loadProjects();

      // Actualizar proyecto seleccionado si es el que se editó
      const { selectedProject } = get();
      if (selectedProject?.id === id) {
        get().selectProject(id);
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteProject: async (id) => {
    try {
      await db.deleteProject(id);
      await get().loadProjects();

      // Limpiar proyecto seleccionado si era el eliminado
      const { selectedProject } = get();
      if (selectedProject?.id === id) {
        set({ selectedProject: null, activities: [] });
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================================
  // ACCIONES - ACTIVIDADES
  // ============================================================================

  loadActivitiesByProject: async (projectId) => {
    try {
      const activities = await db.getActivitiesByProject(projectId);
      set({ activities });
    } catch (error) {
      set({ error: error.message });
    }
  },

  createActivity: async (activityData) => {
    try {
      const { selectedProject } = get();
      if (!selectedProject) throw new Error('No project selected');

      const id = nanoid();

      // Obtener el último order_index para este estado
      const activities = await db.getActivitiesByStatus(
        selectedProject.id,
        activityData.status || 'pending'
      );
      const order_index = activities.length;

      await db.createActivity({
        id,
        project_id: selectedProject.id,
        ...activityData,
        order_index,
      });

      await get().loadActivitiesByProject(selectedProject.id);
      await get().loadProjects(); // Actualizar progreso del proyecto
      return id;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  updateActivity: async (id, updates) => {
    try {
      const { selectedProject } = get();
      await db.updateActivity(id, updates);

      if (selectedProject) {
        await get().loadActivitiesByProject(selectedProject.id);
        await get().loadProjects(); // Actualizar progreso del proyecto
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteActivity: async (id) => {
    try {
      const { selectedProject } = get();
      await db.deleteActivity(id);

      if (selectedProject) {
        await get().loadActivitiesByProject(selectedProject.id);
        await get().loadProjects(); // Actualizar progreso del proyecto
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  /**
   * Mueve una actividad a otro estado (columna)
   * Usado por el drag & drop
   */
  moveActivity: async (activityId, newStatus, newIndex) => {
    try {
      const { activities, selectedProject } = get();
      if (!selectedProject) return;

      // Obtener todas las actividades del nuevo estado
      const statusActivities = activities.filter(a => a.status === newStatus);

      // Crear array de IDs en el nuevo orden
      const activityIds = statusActivities.map(a => a.id);
      const activityToMove = activities.find(a => a.id === activityId);

      // Remover la actividad de su posición actual si ya está en el array
      const currentIndex = activityIds.indexOf(activityId);
      if (currentIndex !== -1) {
        activityIds.splice(currentIndex, 1);
      }

      // Insertar en la nueva posición
      activityIds.splice(newIndex, 0, activityId);

      // Reordenar en la base de datos
      await db.reorderActivities(selectedProject.id, newStatus, activityIds);

      // Recargar datos
      await get().loadActivitiesByProject(selectedProject.id);
      await get().loadProjects(); // Actualizar progreso si cambió de estado
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================================
  // INICIALIZACIÓN
  // ============================================================================

  initializeApp: async () => {
    set({ isLoading: true, error: null });
    try {
      // Inicializar base de datos
      await db.initDB();

      // Cargar usuarios
      await get().loadUsers();

      // Verificar si hay usuarios, si no, crear datos de ejemplo
      const { users } = get();
      if (users.length === 0) {
        await get().seedDatabase();
      }

      // Establecer usuario actual (primer usuario o crear uno temporal)
      const currentUser = users[0] || {
        id: nanoid(),
        name: 'Usuario Demo',
        email: 'demo@prokpil.com',
        role: 'director',
        avatar: '👤',
      };

      if (!users[0]) {
        await db.createUser(currentUser);
      }

      set({ currentUser });

      // Cargar proyectos
      await get().loadProjects();

      set({ isLoading: false });
    } catch (error) {
      console.error('Error initializing app:', error);
      set({ error: error.message, isLoading: false });
    }
  },

  /**
   * Carga datos de ejemplo en la base de datos
   */
  seedDatabase: async () => {
    try {
      // Importar datos semilla
      const { seedData } = await import('../data/seed');
      await db.importData(seedData);
      await get().loadUsers();
      await get().loadProjects();
    } catch (error) {
      console.error('Error seeding database:', error);
    }
  },

  // ============================================================================
  // UTILIDADES
  // ============================================================================

  clearError: () => set({ error: null }),

  exportData: async () => {
    return await db.exportData();
  },

  importData: async (data) => {
    try {
      await db.importData(data);
      await get().initializeApp();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },
}));

export default useStore;
