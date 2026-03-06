import { openDB } from 'idb';

const DB_NAME = 'prokpil_project_manager';
const DB_VERSION = 2; // Actualizado a v2

/**
 * Inicializa y configura la base de datos IndexedDB V2
 * Nueva estructura: Proyecto → Sección → Actividad → Tarea
 */
export const initDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion, transaction) {
      // Object Store: users
      if (!db.objectStoreNames.contains('users')) {
        const userStore = db.createObjectStore('users', { keyPath: 'id' });
        userStore.createIndex('email', 'email', { unique: true });
        userStore.createIndex('role', 'role', { unique: false });
      }

      // Object Store: projects
      if (!db.objectStoreNames.contains('projects')) {
        const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
        projectStore.createIndex('director_id', 'director_id', { unique: false });
        projectStore.createIndex('status', 'status', { unique: false });
      }

      // Object Store: sections (NUEVO)
      if (!db.objectStoreNames.contains('sections')) {
        const sectionStore = db.createObjectStore('sections', { keyPath: 'id' });
        sectionStore.createIndex('project_id', 'project_id', { unique: false });
      }

      // Object Store: activities (actualizado con section_id)
      if (!db.objectStoreNames.contains('activities')) {
        const activityStore = db.createObjectStore('activities', { keyPath: 'id' });
        activityStore.createIndex('project_id', 'project_id', { unique: false });
        activityStore.createIndex('section_id', 'section_id', { unique: false });
        activityStore.createIndex('assigned_to', 'assigned_to', { unique: false });
        activityStore.createIndex('status', 'status', { unique: false });
      } else if (oldVersion < 2) {
        // Migración: agregar índice section_id a activities existente
        const activityStore = transaction.objectStore('activities');
        if (!activityStore.indexNames.contains('section_id')) {
          activityStore.createIndex('section_id', 'section_id', { unique: false });
        }
      }

      // Object Store: tasks (NUEVO)
      if (!db.objectStoreNames.contains('tasks')) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('activity_id', 'activity_id', { unique: false });
        taskStore.createIndex('assigned_to', 'assigned_to', { unique: false });
        taskStore.createIndex('is_completed', 'is_completed', { unique: false });
      }

      // Object Store: deliverables (NUEVO - reemplaza attachments)
      if (!db.objectStoreNames.contains('deliverables')) {
        const deliverableStore = db.createObjectStore('deliverables', { keyPath: 'id' });
        deliverableStore.createIndex('activity_id', 'activity_id', { unique: false });
        deliverableStore.createIndex('task_id', 'task_id', { unique: false });
        deliverableStore.createIndex('uploaded_by', 'uploaded_by', { unique: false });
      }

      // Object Store: comments
      if (!db.objectStoreNames.contains('comments')) {
        const commentStore = db.createObjectStore('comments', { keyPath: 'id' });
        commentStore.createIndex('activity_id', 'activity_id', { unique: false });
        commentStore.createIndex('task_id', 'task_id', { unique: false });
        commentStore.createIndex('user_id', 'user_id', { unique: false });
      } else if (oldVersion < 2) {
        // Migración: agregar índice task_id
        const commentStore = transaction.objectStore('comments');
        if (!commentStore.indexNames.contains('task_id')) {
          commentStore.createIndex('task_id', 'task_id', { unique: false });
        }
      }
    },
  });
};

// ============================================================================
// USERS CRUD
// ============================================================================

export const createUser = async (user) => {
  const db = await initDB();
  return await db.add('users', {
    ...user,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
};

export const getUser = async (id) => {
  const db = await initDB();
  return await db.get('users', id);
};

export const getAllUsers = async () => {
  const db = await initDB();
  return await db.getAll('users');
};

export const updateUser = async (id, updates) => {
  const db = await initDB();
  const user = await db.get('users', id);
  if (!user) throw new Error('User not found');

  const updatedUser = {
    ...user,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  await db.put('users', updatedUser);
  return updatedUser;
};

export const deleteUser = async (id) => {
  const db = await initDB();
  return await db.delete('users', id);
};

// ============================================================================
// PROJECTS CRUD
// ============================================================================

export const createProject = async (project) => {
  const db = await initDB();
  const now = new Date().toISOString();
  return await db.add('projects', {
    ...project,
    progress: 0,
    total_sections: 0,
    total_activities: 0,
    total_tasks: 0,
    created_at: now,
    updated_at: now,
  });
};

export const getProject = async (id) => {
  const db = await initDB();
  return await db.get('projects', id);
};

export const getAllProjects = async () => {
  const db = await initDB();
  return await db.getAll('projects');
};

export const updateProject = async (id, updates) => {
  const db = await initDB();
  const project = await db.get('projects', id);
  if (!project) throw new Error('Project not found');

  const updatedProject = {
    ...project,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  await db.put('projects', updatedProject);
  return updatedProject;
};

export const deleteProject = async (id) => {
  const db = await initDB();

  // Cascade: eliminar secciones (y sus actividades en cascada)
  const sections = await getSectionsByProject(id);
  for (const section of sections) {
    await deleteSection(section.id);
  }

  return await db.delete('projects', id);
};

/**
 * Recalcula el progreso de un proyecto basado en sus secciones
 */
export const recalculateProjectProgress = async (projectId) => {
  const sections = await getSectionsByProject(projectId);

  if (sections.length === 0) {
    await updateProject(projectId, {
      progress: 0,
      total_sections: 0,
      total_activities: 0,
      total_tasks: 0,
    });
    return 0;
  }

  // Recalcular progreso de cada sección primero
  for (const section of sections) {
    await recalculateSectionProgress(section.id);
  }

  // Obtener secciones actualizadas
  const updatedSections = await getSectionsByProject(projectId);
  const totalProgress = updatedSections.reduce((sum, s) => sum + (s.progress || 0), 0);
  const progress = Math.round(totalProgress / updatedSections.length);

  // Contar totales
  let totalActivities = 0;
  let totalTasks = 0;
  for (const section of updatedSections) {
    const activities = await getActivitiesBySection(section.id);
    totalActivities += activities.length;
    for (const activity of activities) {
      const tasks = await getTasksByActivity(activity.id);
      totalTasks += tasks.length;
    }
  }

  await updateProject(projectId, {
    progress,
    total_sections: updatedSections.length,
    total_activities: totalActivities,
    total_tasks: totalTasks,
  });

  return progress;
};

// ============================================================================
// SECTIONS CRUD (NUEVO)
// ============================================================================

export const createSection = async (section) => {
  const db = await initDB();
  const now = new Date().toISOString();

  const newSection = await db.add('sections', {
    ...section,
    progress: 0,
    created_at: now,
    updated_at: now,
  });

  await recalculateProjectProgress(section.project_id);
  return newSection;
};

export const getSection = async (id) => {
  const db = await initDB();
  return await db.get('sections', id);
};

export const getSectionsByProject = async (projectId) => {
  const db = await initDB();
  const sections = await db.getAllFromIndex('sections', 'project_id', projectId);
  return sections.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
};

export const updateSection = async (id, updates) => {
  const db = await initDB();
  const section = await db.get('sections', id);
  if (!section) throw new Error('Section not found');

  const updatedSection = {
    ...section,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  await db.put('sections', updatedSection);

  await recalculateProjectProgress(section.project_id);
  return updatedSection;
};

export const deleteSection = async (id) => {
  const db = await initDB();
  const section = await db.get('sections', id);
  if (!section) throw new Error('Section not found');

  // Cascade: eliminar actividades de la sección
  const activities = await getActivitiesBySection(id);
  for (const activity of activities) {
    await deleteActivity(activity.id);
  }

  await db.delete('sections', id);
  await recalculateProjectProgress(section.project_id);
};

/**
 * Recalcula el progreso de una sección basado en sus actividades
 */
export const recalculateSectionProgress = async (sectionId) => {
  const activities = await getActivitiesBySection(sectionId);

  if (activities.length === 0) {
    await updateSection(sectionId, { progress: 0 });
    return 0;
  }

  // Recalcular progreso de cada actividad primero
  for (const activity of activities) {
    await recalculateActivityProgress(activity.id);
  }

  // Obtener actividades actualizadas
  const updatedActivities = await getActivitiesBySection(sectionId);
  const totalProgress = updatedActivities.reduce((sum, a) => sum + (a.progress || 0), 0);
  const progress = Math.round(totalProgress / updatedActivities.length);

  await updateSection(sectionId, { progress });
  return progress;
};

// ============================================================================
// ACTIVITIES CRUD (Actualizado)
// ============================================================================

export const createActivity = async (activity) => {
  const db = await initDB();
  const now = new Date().toISOString();

  const newActivity = await db.add('activities', {
    ...activity,
    progress: 0,
    created_at: now,
    updated_at: now,
  });

  // Recalcular progreso de sección y proyecto
  await recalculateSectionProgress(activity.section_id);
  await recalculateProjectProgress(activity.project_id);

  return newActivity;
};

export const getActivity = async (id) => {
  const db = await initDB();
  return await db.get('activities', id);
};

export const getActivitiesBySection = async (sectionId) => {
  const db = await initDB();
  const activities = await db.getAllFromIndex('activities', 'section_id', sectionId);
  return activities.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
};

export const getActivitiesByProject = async (projectId) => {
  const db = await initDB();
  const activities = await db.getAllFromIndex('activities', 'project_id', projectId);
  return activities.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
};

export const updateActivity = async (id, updates) => {
  const db = await initDB();
  const activity = await db.get('activities', id);
  if (!activity) throw new Error('Activity not found');

  // Si se completa la actividad, registrar la fecha
  if (updates.status === 'completed' && activity.status !== 'completed') {
    updates.completed_at = new Date().toISOString();
  }

  const updatedActivity = {
    ...activity,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  await db.put('activities', updatedActivity);

  // Recalcular progreso si cambió el estado
  if (updates.status && updates.status !== activity.status) {
    await recalculateSectionProgress(activity.section_id);
    await recalculateProjectProgress(activity.project_id);
  }

  return updatedActivity;
};

export const deleteActivity = async (id) => {
  const db = await initDB();
  const activity = await db.get('activities', id);
  if (!activity) throw new Error('Activity not found');

  // Cascade: eliminar tareas
  const tasks = await getTasksByActivity(id);
  for (const task of tasks) {
    await deleteTask(task.id);
  }

  // Cascade: eliminar comentarios
  const comments = await getCommentsByActivity(id);
  for (const comment of comments) {
    await db.delete('comments', comment.id);
  }

  // Cascade: eliminar entregables
  const deliverables = await getDeliverablesByActivity(id);
  for (const deliverable of deliverables) {
    await db.delete('deliverables', deliverable.id);
  }

  await db.delete('activities', id);

  // Recalcular progreso
  await recalculateSectionProgress(activity.section_id);
  await recalculateProjectProgress(activity.project_id);
};

/**
 * Recalcula el progreso de una actividad basado en sus tareas
 */
export const recalculateActivityProgress = async (activityId) => {
  const tasks = await getTasksByActivity(activityId);

  if (tasks.length === 0) {
    // Si no tiene tareas, usar el estado de la actividad
    const activity = await getActivity(activityId);
    let progress = 0;
    if (activity.status === 'in_progress') progress = 50;
    if (activity.status === 'completed') progress = 100;
    await updateActivity(activityId, { progress });
    return progress;
  }

  const completedTasks = tasks.filter(t => t.is_completed).length;
  const progress = Math.round((completedTasks / tasks.length) * 100);

  await updateActivity(activityId, { progress });
  return progress;
};

// Continúa en el siguiente bloque...
// Continuación de dbV2.js - Parte 2

// ============================================================================
// TASKS CRUD (NUEVO)
// ============================================================================

export const createTask = async (task) => {
  const db = await initDB();
  const now = new Date().toISOString();

  const newTask = await db.add('tasks', {
    ...task,
    is_completed: false,
    created_at: now,
    updated_at: now,
  });

  // Recalcular progreso de la actividad
  await recalculateActivityProgress(task.activity_id);

  return newTask;
};

export const getTask = async (id) => {
  const db = await initDB();
  return await db.get('tasks', id);
};

export const getTasksByActivity = async (activityId) => {
  const db = await initDB();
  const tasks = await db.getAllFromIndex('tasks', 'activity_id', activityId);
  return tasks.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
};

export const getTasksByUser = async (userId) => {
  const db = await initDB();
  return await db.getAllFromIndex('tasks', 'assigned_to', userId);
};

export const updateTask = async (id, updates) => {
  const db = await initDB();
  const task = await db.get('tasks', id);
  if (!task) throw new Error('Task not found');

  // Si se completa la tarea, registrar fecha y usuario
  if (updates.is_completed && !task.is_completed) {
    updates.completed_at = new Date().toISOString();
    // completed_by se debe pasar en updates
  }

  const updatedTask = {
    ...task,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  await db.put('tasks', updatedTask);

  // Recalcular progreso si cambió el estado
  if (updates.is_completed !== undefined && updates.is_completed !== task.is_completed) {
    const activity = await getActivity(task.activity_id);
    await recalculateActivityProgress(task.activity_id);
    await recalculateSectionProgress(activity.section_id);
    await recalculateProjectProgress(activity.project_id);
  }

  return updatedTask;
};

export const deleteTask = async (id) => {
  const db = await initDB();
  const task = await db.get('tasks', id);
  if (!task) throw new Error('Task not found');

  // Cascade: eliminar comentarios de la tarea
  const comments = await getCommentsByTask(id);
  for (const comment of comments) {
    await db.delete('comments', comment.id);
  }

  // Cascade: eliminar entregables de la tarea
  const deliverables = await getDeliverablesByTask(id);
  for (const deliverable of deliverables) {
    await db.delete('deliverables', deliverable.id);
  }

  await db.delete('tasks', id);

  // Recalcular progreso
  const activity = await getActivity(task.activity_id);
  await recalculateActivityProgress(task.activity_id);
  await recalculateSectionProgress(activity.section_id);
  await recalculateProjectProgress(activity.project_id);
};

/**
 * Marca una tarea como completada por un usuario
 */
export const completeTask = async (taskId, userId) => {
  return await updateTask(taskId, {
    is_completed: true,
    completed_by: userId,
    completed_at: new Date().toISOString(),
  });
};

/**
 * Desmarca una tarea como completada
 */
export const uncompleteTask = async (taskId) => {
  return await updateTask(taskId, {
    is_completed: false,
    completed_by: null,
    completed_at: null,
  });
};

// ============================================================================
// DELIVERABLES CRUD (NUEVO)
// ============================================================================

export const createDeliverable = async (deliverable) => {
  const db = await initDB();
  const now = new Date().toISOString();

  return await db.add('deliverables', {
    ...deliverable,
    upload_date: now,
    is_approved: false,
    created_at: now,
  });
};

export const getDeliverable = async (id) => {
  const db = await initDB();
  return await db.get('deliverables', id);
};

export const getDeliverablesByActivity = async (activityId) => {
  const db = await initDB();
  const deliverables = await db.getAllFromIndex('deliverables', 'activity_id', activityId);
  return deliverables.sort((a, b) => new Date(b.upload_date) - new Date(a.upload_date));
};

export const getDeliverablesByTask = async (taskId) => {
  const db = await initDB();
  const deliverables = await db.getAllFromIndex('deliverables', 'task_id', taskId);
  return deliverables.sort((a, b) => new Date(b.upload_date) - new Date(a.upload_date));
};

export const getDeliverablesByUser = async (userId) => {
  const db = await initDB();
  return await db.getAllFromIndex('deliverables', 'uploaded_by', userId);
};

export const updateDeliverable = async (id, updates) => {
  const db = await initDB();
  const deliverable = await db.get('deliverables', id);
  if (!deliverable) throw new Error('Deliverable not found');

  const updatedDeliverable = {
    ...deliverable,
    ...updates,
  };

  await db.put('deliverables', updatedDeliverable);
  return updatedDeliverable;
};

export const deleteDeliverable = async (id) => {
  const db = await initDB();
  return await db.delete('deliverables', id);
};

/**
 * Aprueba un entregable (solo director)
 */
export const approveDeliverable = async (deliverableId, approvedBy) => {
  return await updateDeliverable(deliverableId, {
    is_approved: true,
    approved_by: approvedBy,
    approved_at: new Date().toISOString(),
  });
};

/**
 * Convierte archivo a base64 para almacenamiento
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Sube un archivo como entregable
 */
export const uploadDeliverable = async (file, activityId, taskId, userId, description = '') => {
  // Límite de 5MB para archivos en base64
  const MAX_SIZE = 5 * 1024 * 1024;

  if (file.size > MAX_SIZE) {
    throw new Error('El archivo es demasiado grande. Máximo 5MB.');
  }

  const fileData = await fileToBase64(file);

  return await createDeliverable({
    activity_id: activityId || null,
    task_id: taskId || null,
    file_name: file.name,
    file_type: file.type,
    file_size: file.size,
    file_data: fileData,
    description: description,
    uploaded_by: userId,
  });
};

/**
 * Obtiene todas las actividades de todos los proyectos, ordenadas por prioridad
 */
export const getAllActivities = async () => {
  const db = await initDB();
  const activities = await db.getAll('activities');
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return activities.sort((a, b) => (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1));
};

// ============================================================================
// COMMENTS CRUD (Actualizado)
// ============================================================================

export const createComment = async (comment) => {
  const db = await initDB();
  return await db.add('comments', {
    ...comment,
    created_at: new Date().toISOString(),
  });
};

export const getCommentsByActivity = async (activityId) => {
  const db = await initDB();
  const comments = await db.getAllFromIndex('comments', 'activity_id', activityId);
  return comments.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
};

export const getCommentsByTask = async (taskId) => {
  const db = await initDB();
  const comments = await db.getAllFromIndex('comments', 'task_id', taskId);
  return comments.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
};

export const deleteComment = async (id) => {
  const db = await initDB();
  return await db.delete('comments', id);
};

// ============================================================================
// DASHBOARD & STATISTICS
// ============================================================================

/**
 * Obtiene estadísticas para el dashboard
 */
export const getDashboardStats = async () => {
  const projects = await getAllProjects();
  const activeProjects = projects.filter(p => p.status === 'active');

  let totalActivities = 0;
  let totalTasks = 0;
  let pendingActivities = 0;
  let inProgressActivities = 0;
  let completedActivities = 0;

  for (const project of activeProjects) {
    const activities = await getActivitiesByProject(project.id);
    totalActivities += activities.length;

    pendingActivities += activities.filter(a => a.status === 'pending').length;
    inProgressActivities += activities.filter(a => a.status === 'in_progress').length;
    completedActivities += activities.filter(a => a.status === 'completed').length;

    for (const activity of activities) {
      const tasks = await getTasksByActivity(activity.id);
      totalTasks += tasks.length;
    }
  }

  return {
    totalProjects: projects.length,
    activeProjects: activeProjects.length,
    totalActivities,
    totalTasks,
    activitiesByStatus: {
      pending: pendingActivities,
      in_progress: inProgressActivities,
      completed: completedActivities,
    },
    // Datos para pie chart
    pieChartData: [
      { name: 'Pendiente', value: pendingActivities, color: '#9CA3AF' },
      { name: 'En Progreso', value: inProgressActivities, color: '#3B82F6' },
      { name: 'Completada', value: completedActivities, color: '#10B981' },
    ],
  };
};

/**
 * Obtiene estadísticas de un proyecto específico
 */
export const getProjectStats = async (projectId) => {
  const project = await getProject(projectId);
  const sections = await getSectionsByProject(projectId);

  let totalActivities = 0;
  let totalTasks = 0;
  let completedTasks = 0;

  for (const section of sections) {
    const activities = await getActivitiesBySection(section.id);
    totalActivities += activities.length;

    for (const activity of activities) {
      const tasks = await getTasksByActivity(activity.id);
      totalTasks += tasks.length;
      completedTasks += tasks.filter(t => t.is_completed).length;
    }
  }

  return {
    ...project,
    totalSections: sections.length,
    totalActivities,
    totalTasks,
    completedTasks,
    taskCompletionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
  };
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Limpia toda la base de datos
 */
export const clearDatabase = async () => {
  const db = await initDB();
  const stores = ['users', 'projects', 'sections', 'activities', 'tasks', 'deliverables', 'comments'];

  for (const store of stores) {
    const tx = db.transaction(store, 'readwrite');
    await tx.objectStore(store).clear();
  }
};

/**
 * Exporta todos los datos a JSON
 */
export const exportData = async () => {
  const db = await initDB();

  return {
    version: 2,
    users: await db.getAll('users'),
    projects: await db.getAll('projects'),
    sections: await db.getAll('sections'),
    activities: await db.getAll('activities'),
    tasks: await db.getAll('tasks'),
    deliverables: await db.getAll('deliverables'),
    comments: await db.getAll('comments'),
    exportedAt: new Date().toISOString(),
  };
};

/**
 * Importa datos desde JSON
 */
export const importData = async (data) => {
  const db = await initDB();

  await clearDatabase();

  // Importar en orden de dependencias
  const stores = ['users', 'projects', 'sections', 'activities', 'tasks', 'deliverables', 'comments'];

  for (const store of stores) {
    if (data[store]) {
      for (const item of data[store]) {
        await db.add(store, item);
      }
    }
  }
};

/**
 * Migra datos de V1 a V2
 */
export const migrateFromV1toV2 = async () => {
  const db = await initDB();

  // Obtener todos los proyectos
  const projects = await db.getAll('projects');

  for (const project of projects) {
    // Crear una sección por defecto para actividades sin sección
    const defaultSection = {
      id: `section-default-${project.id}`,
      project_id: project.id,
      name: 'Actividades Generales',
      description: 'Sección por defecto para actividades migradas',
      order_index: 0,
      progress: 0,
      icon: '📋',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await db.put('sections', defaultSection);

    // Actualizar actividades para que apunten a esta sección
    const activities = await db.getAllFromIndex('activities', 'project_id', project.id);
    for (const activity of activities) {
      if (!activity.section_id) {
        activity.section_id = defaultSection.id;
        await db.put('activities', activity);
      }
    }
  }

  console.log('Migración de V1 a V2 completada');
};
