import { create } from 'zustand';
import { nanoid } from 'nanoid';
import * as db from '../lib/dbV2';

/**
 * Store principal de la aplicación V2 usando Zustand
 * Maneja el estado global con la nueva estructura jerárquica:
 * Proyecto → Sección → Actividad → Tarea → Entregable
 */
const useStore = create((set, get) => ({
  // ============================================================================
  // ESTADO
  // ============================================================================

  currentUser: null,

  // Datos
  users: [],
  projects: [],
  activities: [],
  sections: [],

  // Dashboard stats
  dashboardStats: null,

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

  updateUser: async (id, updates) => {
    try {
      await db.updateUser(id, updates);
      await get().loadUsers();

      const { currentUser } = get();
      if (currentUser?.id === id) {
        const updatedUser = await db.getUser(id);
        set({ currentUser: updatedUser });
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      await db.deleteUser(id);
      await get().loadUsers();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================================
  // ACCIONES - DASHBOARD
  // ============================================================================

  loadDashboardStats: async () => {
    try {
      const stats = await db.getDashboardStats();
      set({ dashboardStats: stats });
    } catch (error) {
      set({ error: error.message });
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

  selectProject: async (projectId) => {
    const { projects } = get();
    const project = projects.find(p => p.id === projectId);
    set({ selectedProject: project });
    if (project) {
      await get().loadActivitiesByProject(projectId);
      await get().loadSectionsByProject(projectId);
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
      await get().loadDashboardStats();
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
      await get().loadDashboardStats();

      const { selectedProject } = get();
      if (selectedProject?.id === id) {
        await get().selectProject(id);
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
      await get().loadDashboardStats();

      const { selectedProject } = get();
      if (selectedProject?.id === id) {
        set({ selectedProject: null, activities: [], sections: [] });
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================================
  // ACCIONES - SECCIONES
  // ============================================================================

  loadSectionsByProject: async (projectId) => {
    try {
      const sections = await db.getSectionsByProject(projectId);
      set({ sections });
    } catch (error) {
      set({ error: error.message });
    }
  },

  createSection: async (sectionData) => {
    try {
      const id = nanoid();
      const { selectedProject } = get();

      await db.createSection({
        id,
        ...sectionData,
      });

      if (selectedProject) {
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadProjects();
        await get().loadDashboardStats();
      }
      return id;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  updateSection: async (id, updates) => {
    try {
      await db.updateSection(id, updates);
      const { selectedProject } = get();
      if (selectedProject) {
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadProjects();
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteSection: async (id) => {
    try {
      await db.deleteSection(id);
      const { selectedProject } = get();
      if (selectedProject) {
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadActivitiesByProject(selectedProject.id);
        await get().loadProjects();
        await get().loadDashboardStats();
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

      if (!activityData.section_id) {
        throw new Error('Se requiere una sección para crear la actividad');
      }

      const activities = await db.getActivitiesByProject(selectedProject.id);
      const statusActivities = activities.filter(a => a.status === activityData.status);
      const order_index = statusActivities.length;

      await db.createActivity({
        id,
        project_id: selectedProject.id,
        ...activityData,
        order_index,
      });

      await get().loadActivitiesByProject(selectedProject.id);
      await get().loadSectionsByProject(selectedProject.id);
      await get().loadProjects();
      await get().loadDashboardStats();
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
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadProjects();
        await get().loadDashboardStats();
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
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadProjects();
        await get().loadDashboardStats();
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  moveActivity: async (activityId, newStatus, newIndex) => {
    try {
      const { activities, selectedProject } = get();
      if (!selectedProject) return;

      const statusActivities = activities.filter(a => a.status === newStatus);
      const activityIds = statusActivities.map(a => a.id);

      const currentIndex = activityIds.indexOf(activityId);
      if (currentIndex !== -1) {
        activityIds.splice(currentIndex, 1);
      }

      activityIds.splice(newIndex, 0, activityId);

      await db.updateActivity(activityId, { status: newStatus });

      await get().loadActivitiesByProject(selectedProject.id);
      await get().loadSectionsByProject(selectedProject.id);
      await get().loadProjects();
      await get().loadDashboardStats();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================================
  // ACCIONES - TAREAS
  // ============================================================================

  createTask: async (taskData) => {
    try {
      const id = nanoid();
      await db.createTask({
        id,
        ...taskData,
      });

      const { selectedProject } = get();
      if (selectedProject) {
        await get().loadActivitiesByProject(selectedProject.id);
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadProjects();
        await get().loadDashboardStats();
      }
      return id;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  updateTask: async (id, updates) => {
    try {
      await db.updateTask(id, updates);

      const { selectedProject } = get();
      if (selectedProject) {
        await get().loadActivitiesByProject(selectedProject.id);
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadProjects();
        await get().loadDashboardStats();
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteTask: async (id) => {
    try {
      await db.deleteTask(id);

      const { selectedProject } = get();
      if (selectedProject) {
        await get().loadActivitiesByProject(selectedProject.id);
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadProjects();
        await get().loadDashboardStats();
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  toggleTask: async (taskId, userId) => {
    try {
      const task = await db.getTask(taskId);
      if (!task) throw new Error('Task not found');

      if (task.is_completed) {
        await db.uncompleteTask(taskId);
      } else {
        await db.completeTask(taskId, userId);
      }

      const { selectedProject } = get();
      if (selectedProject) {
        await get().loadActivitiesByProject(selectedProject.id);
        await get().loadSectionsByProject(selectedProject.id);
        await get().loadProjects();
        await get().loadDashboardStats();
      }
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================================
  // ACCIONES - ENTREGABLES
  // ============================================================================

  uploadDeliverable: async (file, activityId, taskId, userId, description) => {
    try {
      const result = await db.uploadDeliverable(file, activityId, taskId, userId, description);
      return result;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  approveDeliverable: async (deliverableId, userId) => {
    try {
      await db.approveDeliverable(deliverableId, userId);
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteDeliverable: async (id) => {
    try {
      await db.deleteDeliverable(id);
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
      await db.initDB();

      await get().loadUsers();

      const { users } = get();
      if (users.length === 0) {
        await get().seedDatabase();
      }

      // Recargar usuarios después del seed
      const { users: updatedUsers } = get();
      const currentUser = updatedUsers[0] || {
        id: nanoid(),
        name: 'Usuario Demo',
        email: 'demo@prokpil.com',
        role: 'director',
        avatar: '👤',
      };

      if (!updatedUsers[0]) {
        await db.createUser(currentUser);
      }

      set({ currentUser });

      await get().loadProjects();
      await get().loadDashboardStats();

      // Migrar datos V1 si es necesario
      try {
        const activities = await db.getActivitiesByProject('p1');
        const needsMigration = activities.some(a => !a.section_id);
        if (needsMigration) {
          await db.migrateFromV1toV2();
          await get().loadProjects();
        }
      } catch {
        // No hay datos para migrar, ignorar
      }

      set({ isLoading: false });
    } catch (error) {
      console.error('Error initializing app:', error);
      set({ error: error.message, isLoading: false });
    }
  },

  seedDatabase: async () => {
    try {
      const { seedDataV2 } = await import('../data/seedV2');
      await db.importData(seedDataV2);
      await get().loadUsers();
      await get().loadProjects();
      await get().loadDashboardStats();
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
