import { openDB } from 'idb';

const DB_NAME = 'prokpil_project_manager';
const DB_VERSION = 1;

/**
 * Inicializa y configura la base de datos IndexedDB
 * Replica la estructura de SQLite definida en DATABASE_SCHEMA.md
 */
export const initDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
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

      // Object Store: activities
      if (!db.objectStoreNames.contains('activities')) {
        const activityStore = db.createObjectStore('activities', { keyPath: 'id' });
        activityStore.createIndex('project_id', 'project_id', { unique: false });
        activityStore.createIndex('assigned_to', 'assigned_to', { unique: false });
        activityStore.createIndex('status', 'status', { unique: false });
        activityStore.createIndex('project_status_order', ['project_id', 'status', 'order_index'], { unique: false });
      }

      // Object Store: comments
      if (!db.objectStoreNames.contains('comments')) {
        const commentStore = db.createObjectStore('comments', { keyPath: 'id' });
        commentStore.createIndex('activity_id', 'activity_id', { unique: false });
        commentStore.createIndex('user_id', 'user_id', { unique: false });
      }

      // Object Store: attachments
      if (!db.objectStoreNames.contains('attachments')) {
        const attachmentStore = db.createObjectStore('attachments', { keyPath: 'id' });
        attachmentStore.createIndex('activity_id', 'activity_id', { unique: false });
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
    created_at: new Date().toISOString(),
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

  const updatedUser = { ...user, ...updates };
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

export const getProjectsByDirector = async (directorId) => {
  const db = await initDB();
  return await db.getAllFromIndex('projects', 'director_id', directorId);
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

  // Eliminar todas las actividades del proyecto (cascade)
  const activities = await getActivitiesByProject(id);
  for (const activity of activities) {
    await deleteActivity(activity.id);
  }

  return await db.delete('projects', id);
};

/**
 * Recalcula el progreso de un proyecto basado en sus actividades
 */
export const recalculateProjectProgress = async (projectId) => {
  const activities = await getActivitiesByProject(projectId);

  if (activities.length === 0) {
    await updateProject(projectId, { progress: 0 });
    return 0;
  }

  const completedActivities = activities.filter(a => a.status === 'completed').length;
  const progress = Math.round((completedActivities / activities.length) * 100);

  await updateProject(projectId, { progress });
  return progress;
};

// ============================================================================
// ACTIVITIES CRUD
// ============================================================================

export const createActivity = async (activity) => {
  const db = await initDB();
  const now = new Date().toISOString();

  const newActivity = await db.add('activities', {
    ...activity,
    created_at: now,
    updated_at: now,
  });

  // Recalcular progreso del proyecto
  await recalculateProjectProgress(activity.project_id);

  return newActivity;
};

export const getActivity = async (id) => {
  const db = await initDB();
  return await db.get('activities', id);
};

export const getAllActivities = async () => {
  const db = await initDB();
  return await db.getAll('activities');
};

export const getActivitiesByProject = async (projectId) => {
  const db = await initDB();
  const activities = await db.getAllFromIndex('activities', 'project_id', projectId);
  // Ordenar por order_index
  return activities.sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
};

export const getActivitiesByStatus = async (projectId, status) => {
  const db = await initDB();
  const allActivities = await getActivitiesByProject(projectId);
  return allActivities.filter(a => a.status === status);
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

  // Recalcular progreso del proyecto si cambió el estado
  if (updates.status && updates.status !== activity.status) {
    await recalculateProjectProgress(activity.project_id);
  }

  return updatedActivity;
};

export const deleteActivity = async (id) => {
  const db = await initDB();
  const activity = await db.get('activities', id);
  if (!activity) throw new Error('Activity not found');

  // Eliminar comentarios asociados (cascade)
  const comments = await getCommentsByActivity(id);
  for (const comment of comments) {
    await db.delete('comments', comment.id);
  }

  // Eliminar adjuntos asociados (cascade)
  const attachments = await getAttachmentsByActivity(id);
  for (const attachment of attachments) {
    await db.delete('attachments', attachment.id);
  }

  await db.delete('activities', id);

  // Recalcular progreso del proyecto
  await recalculateProjectProgress(activity.project_id);
};

/**
 * Reordena las actividades cuando se mueven en el drag & drop
 */
export const reorderActivities = async (projectId, status, activityIds) => {
  const db = await initDB();

  for (let i = 0; i < activityIds.length; i++) {
    const activity = await db.get('activities', activityIds[i]);
    if (activity) {
      await db.put('activities', {
        ...activity,
        status,
        order_index: i,
        updated_at: new Date().toISOString(),
      });
    }
  }

  // Recalcular progreso si hubo cambios de estado
  await recalculateProjectProgress(projectId);
};

// ============================================================================
// COMMENTS CRUD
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

export const deleteComment = async (id) => {
  const db = await initDB();
  return await db.delete('comments', id);
};

// ============================================================================
// ATTACHMENTS CRUD
// ============================================================================

export const createAttachment = async (attachment) => {
  const db = await initDB();
  return await db.add('attachments', {
    ...attachment,
    created_at: new Date().toISOString(),
  });
};

export const getAttachmentsByActivity = async (activityId) => {
  const db = await initDB();
  return await db.getAllFromIndex('attachments', 'activity_id', activityId);
};

export const deleteAttachment = async (id) => {
  const db = await initDB();
  return await db.delete('attachments', id);
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Limpia toda la base de datos (útil para desarrollo)
 */
export const clearDatabase = async () => {
  const db = await initDB();
  const stores = ['users', 'projects', 'activities', 'comments', 'attachments'];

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
    users: await db.getAll('users'),
    projects: await db.getAll('projects'),
    activities: await db.getAll('activities'),
    comments: await db.getAll('comments'),
    attachments: await db.getAll('attachments'),
    exportedAt: new Date().toISOString(),
  };
};

/**
 * Importa datos desde JSON
 */
export const importData = async (data) => {
  const db = await initDB();

  // Limpiar base de datos antes de importar
  await clearDatabase();

  // Importar usuarios
  for (const user of data.users || []) {
    await db.add('users', user);
  }

  // Importar proyectos
  for (const project of data.projects || []) {
    await db.add('projects', project);
  }

  // Importar actividades
  for (const activity of data.activities || []) {
    await db.add('activities', activity);
  }

  // Importar comentarios
  for (const comment of data.comments || []) {
    await db.add('comments', comment);
  }

  // Importar adjuntos
  for (const attachment of data.attachments || []) {
    await db.add('attachments', attachment);
  }
};
