# Estructura de Base de Datos - Prokpil Project Manager

Este documento describe la estructura de datos que se utilizará en el proyecto, diseñada como si fuera una base de datos SQLite pero implementada con IndexedDB en el navegador.

## 📋 Tablas

### 1. **users** (Usuarios - Simulados)
Almacena los usuarios del sistema (simulados para el prototipo).

```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK(role IN ('director', 'ejecutor')),
    avatar TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `name`: Nombre completo del usuario
- `email`: Email del usuario
- `role`: Rol del usuario ('director' o 'ejecutor')
- `avatar`: URL o emoji del avatar
- `created_at`: Fecha de creación

---

### 2. **projects** (Proyectos)
Almacena los proyectos principales del laboratorio.

```sql
CREATE TABLE projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    director_id TEXT NOT NULL,
    color TEXT DEFAULT '#3B82F6',
    progress REAL DEFAULT 0 CHECK(progress >= 0 AND progress <= 100),
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'completed', 'archived')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (director_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `name`: Nombre del proyecto
- `description`: Descripción detallada
- `start_date`: Fecha de inicio
- `end_date`: Fecha de finalización estimada
- `director_id`: ID del director responsable
- `color`: Color identificador del proyecto (hex)
- `progress`: Porcentaje de avance (0-100, calculado automáticamente)
- `status`: Estado del proyecto
- `created_at`: Fecha de creación
- `updated_at`: Fecha de última actualización

---

### 3. **activities** (Actividades)
Actividades o tareas dentro de cada proyecto.

```sql
CREATE TABLE activities (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    assigned_to TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed')),
    priority TEXT DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
    order_index INTEGER DEFAULT 0,
    estimated_hours REAL,
    actual_hours REAL,
    due_date DATE,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `project_id`: ID del proyecto al que pertenece
- `name`: Nombre de la actividad
- `description`: Descripción detallada
- `assigned_to`: ID del usuario responsable
- `status`: Estado de la actividad ('pending', 'in_progress', 'completed')
- `priority`: Prioridad de la actividad
- `order_index`: Orden de visualización en el tablero
- `estimated_hours`: Horas estimadas
- `actual_hours`: Horas reales trabajadas
- `due_date`: Fecha límite
- `completed_at`: Fecha y hora de completación
- `created_at`: Fecha de creación
- `updated_at`: Fecha de última actualización

---

### 4. **comments** (Comentarios)
Comentarios en actividades para seguimiento y colaboración.

```sql
CREATE TABLE comments (
    id TEXT PRIMARY KEY,
    activity_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `activity_id`: ID de la actividad comentada
- `user_id`: ID del usuario que comenta
- `content`: Contenido del comentario
- `created_at`: Fecha de creación

---

### 5. **attachments** (Adjuntos)
Archivos adjuntos a actividades (simulados con base64 o URLs).

```sql
CREATE TABLE attachments (
    id TEXT PRIMARY KEY,
    activity_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size INTEGER,
    uploaded_by TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `activity_id`: ID de la actividad
- `file_name`: Nombre del archivo
- `file_type`: Tipo MIME del archivo
- `file_url`: URL o datos base64 del archivo
- `file_size`: Tamaño en bytes
- `uploaded_by`: ID del usuario que subió el archivo
- `created_at`: Fecha de creación

---

## 📐 Relaciones

```
users (1) ──── (N) projects (director_id)
projects (1) ──── (N) activities (project_id)
users (1) ──── (N) activities (assigned_to)
activities (1) ──── (N) comments (activity_id)
users (1) ──── (N) comments (user_id)
activities (1) ──── (N) attachments (activity_id)
users (1) ──── (N) attachments (uploaded_by)
```

---

## 🔄 Cálculo Automático de Progreso

El porcentaje de avance de cada proyecto se calcula automáticamente usando la siguiente fórmula:

```javascript
progress = (actividades_completadas / total_actividades) * 100
```

**Reglas de negocio:**
- Si un proyecto no tiene actividades, su progreso es 0%
- Solo las actividades con `status = 'completed'` cuentan como completadas
- El progreso se actualiza automáticamente cada vez que:
  - Se completa una actividad
  - Se agrega una nueva actividad
  - Se elimina una actividad

---

## 🗂️ Índices Recomendados

Para optimizar las consultas en IndexedDB:

```sql
-- Índice para buscar proyectos por director
CREATE INDEX idx_projects_director ON projects(director_id);

-- Índice para buscar actividades por proyecto
CREATE INDEX idx_activities_project ON activities(project_id);

-- Índice para buscar actividades por usuario asignado
CREATE INDEX idx_activities_assigned ON activities(assigned_to);

-- Índice para buscar actividades por estado
CREATE INDEX idx_activities_status ON activities(status);

-- Índice compuesto para ordenar actividades en el tablero
CREATE INDEX idx_activities_order ON activities(project_id, status, order_index);
```

---

## 💾 Implementación en IndexedDB

En IndexedDB, esto se traducirá a **Object Stores** con los siguientes índices:

```javascript
// Object Store: users
{
  keyPath: 'id',
  indexes: [
    { name: 'email', unique: true }
  ]
}

// Object Store: projects
{
  keyPath: 'id',
  indexes: [
    { name: 'director_id', unique: false },
    { name: 'status', unique: false }
  ]
}

// Object Store: activities
{
  keyPath: 'id',
  indexes: [
    { name: 'project_id', unique: false },
    { name: 'assigned_to', unique: false },
    { name: 'status', unique: false },
    { name: 'project_status_order', unique: false, keyPath: ['project_id', 'status', 'order_index'] }
  ]
}

// Object Store: comments
{
  keyPath: 'id',
  indexes: [
    { name: 'activity_id', unique: false },
    { name: 'user_id', unique: false }
  ]
}

// Object Store: attachments
{
  keyPath: 'id',
  indexes: [
    { name: 'activity_id', unique: false }
  ]
}
```

---

## 🌱 Datos de Ejemplo (Seeds)

### Usuarios iniciales:
```javascript
[
  {
    id: 'u1',
    name: 'María García',
    email: 'maria.garcia@prokpil.com',
    role: 'director',
    avatar: '👩‍💼'
  },
  {
    id: 'u2',
    name: 'Carlos Rodríguez',
    email: 'carlos.rodriguez@prokpil.com',
    role: 'ejecutor',
    avatar: '👨‍💻'
  },
  {
    id: 'u3',
    name: 'Ana Martínez',
    email: 'ana.martinez@prokpil.com',
    role: 'ejecutor',
    avatar: '👩‍🔬'
  }
]
```

### Proyecto de ejemplo:
```javascript
{
  id: 'p1',
  name: 'Plataforma de Gestión I+D',
  description: 'Desarrollo de plataforma web para gestión de proyectos de investigación',
  start_date: '2026-01-15',
  end_date: '2026-06-30',
  director_id: 'u1',
  color: '#8B5CF6',
  progress: 0,
  status: 'active'
}
```

---

## 📝 Notas de Implementación

1. **UUIDs**: Usar `crypto.randomUUID()` para generar IDs únicos
2. **Timestamps**: Usar `new Date().toISOString()` para fechas
3. **Validaciones**: Implementar validaciones en el frontend antes de guardar
4. **Transacciones**: Usar transacciones de IndexedDB para operaciones atómicas
5. **Backup**: Implementar exportación/importación de datos en JSON

---

**Versión del esquema:** 1.0.0
**Última actualización:** 2026-02-05
