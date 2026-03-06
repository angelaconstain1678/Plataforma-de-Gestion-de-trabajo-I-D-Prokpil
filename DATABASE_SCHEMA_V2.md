# Estructura de Base de Datos V2 - Prokpil Project Manager

Este documento describe la estructura de datos actualizada con las nuevas funcionalidades.

## 🔄 Cambios Principales en V2

- ✅ Agregada tabla **sections** (secciones dentro de proyectos)
- ✅ Agregada tabla **tasks** (tareas dentro de actividades)
- ✅ Actualizada tabla **deliverables** (evidencias/entregables)
- ✅ Mejorado sistema de permisos de usuarios
- ✅ Nueva jerarquía: **Proyecto → Sección → Actividad → Tarea**

---

## 📐 Nueva Jerarquía

```
Project (Proyecto)
  └── Section (Sección)
        └── Activity (Actividad)
              └── Task (Tarea)
                    └── Deliverable (Entregable/Evidencia)
```

---

## 📋 Tablas

### 1. **users** (Usuarios)
Almacena los usuarios del sistema con permisos actualizados.

```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK(role IN ('director', 'ejecutor')),
    avatar TEXT,
    phone TEXT,
    department TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    can_edit_profile BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `name`: Nombre completo (editable por director)
- `email`: Email único
- `role`: 'director' o 'ejecutor'
- `avatar`: Emoji o URL del avatar
- `phone`: Teléfono de contacto
- `department`: Departamento o área
- `is_active`: Usuario activo/inactivo
- `can_edit_profile`: Permiso para editar su propio perfil
- `created_at`: Fecha de creación
- `updated_at`: Última actualización

**Permisos por Rol:**
- **Director**: CRUD de usuarios, proyectos, secciones, actividades, tareas
- **Ejecutor**: Marcar actividades como en progreso/completadas, subir evidencias

---

### 2. **projects** (Proyectos)
Proyectos principales del laboratorio.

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
    total_sections INTEGER DEFAULT 0,
    total_activities INTEGER DEFAULT 0,
    total_tasks INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (director_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Campos Nuevos:**
- `total_sections`: Conteo de secciones
- `total_activities`: Conteo de actividades
- `total_tasks`: Conteo de tareas

---

### 3. **sections** (Secciones) 🆕
Secciones dentro de cada proyecto para mejor organización.

```sql
CREATE TABLE sections (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    progress REAL DEFAULT 0 CHECK(progress >= 0 AND progress <= 100),
    color TEXT,
    icon TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `project_id`: ID del proyecto al que pertenece
- `name`: Nombre de la sección (ej: "Fase 1: Investigación")
- `description`: Descripción de la sección
- `order_index`: Orden de visualización
- `progress`: Progreso calculado de la sección (0-100)
- `color`: Color opcional para la sección
- `icon`: Emoji o icono para la sección
- `created_at`: Fecha de creación
- `updated_at`: Última actualización

**Ejemplos de Secciones:**
- "Fase 1: Planificación"
- "Fase 2: Desarrollo"
- "Fase 3: Pruebas"
- "Fase 4: Implementación"

---

### 4. **activities** (Actividades)
Actividades dentro de cada sección (antes estaban directamente en proyectos).

```sql
CREATE TABLE activities (
    id TEXT PRIMARY KEY,
    section_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    assigned_to TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed')),
    priority TEXT DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
    order_index INTEGER DEFAULT 0,
    estimated_hours REAL,
    actual_hours REAL,
    progress REAL DEFAULT 0 CHECK(progress >= 0 AND progress <= 100),
    due_date DATE,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);
```

**Cambios:**
- Ahora tiene `section_id` (pertenece a una sección)
- Agregado campo `progress` (calculado por tareas completadas)
- Mantiene `project_id` para consultas rápidas

---

### 5. **tasks** (Tareas) 🆕
Tareas específicas dentro de cada actividad.

```sql
CREATE TABLE tasks (
    id TEXT PRIMARY KEY,
    activity_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    assigned_to TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    order_index INTEGER DEFAULT 0,
    completed_at TIMESTAMP,
    completed_by TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (completed_by) REFERENCES users(id) ON DELETE SET NULL
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `activity_id`: ID de la actividad padre
- `name`: Nombre de la tarea (ej: "Revisar documentación")
- `description`: Descripción opcional
- `assigned_to`: Usuario asignado a la tarea
- `is_completed`: Marcada como completada (true/false)
- `order_index`: Orden de visualización
- `completed_at`: Fecha de completación
- `completed_by`: Quién completó la tarea
- `created_at`: Fecha de creación
- `updated_at`: Última actualización

**Funcionalidad:**
- ✅ Cualquier usuario asignado puede marcar como completada
- ✅ Se registra quién completó la tarea
- ✅ El progreso de la actividad se calcula: `(tareas_completadas / total_tareas) * 100`

---

### 6. **deliverables** (Entregables/Evidencias) 🆕
Archivos, evidencias y entregables subidos por usuarios.

```sql
CREATE TABLE deliverables (
    id TEXT PRIMARY KEY,
    activity_id TEXT,
    task_id TEXT,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INTEGER,
    file_url TEXT,
    file_data TEXT,
    description TEXT,
    uploaded_by TEXT NOT NULL,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_approved BOOLEAN DEFAULT FALSE,
    approved_by TEXT,
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);
```

**Campos:**
- `id`: Identificador único (UUID)
- `activity_id`: ID de actividad (opcional)
- `task_id`: ID de tarea (opcional)
- `file_name`: Nombre del archivo
- `file_type`: Tipo MIME (image/png, application/pdf, etc.)
- `file_size`: Tamaño en bytes
- `file_url`: URL externa (si aplica)
- `file_data`: Datos en base64 (para archivos pequeños)
- `description`: Descripción del entregable
- `uploaded_by`: Usuario que subió
- `upload_date`: Fecha de subida
- `is_approved`: Aprobado por director
- `approved_by`: Quién aprobó
- `approved_at`: Cuándo fue aprobado
- `created_at`: Fecha de creación

**Tipos de Archivos Soportados:**
- 📄 Documentos: PDF, DOCX, XLSX
- 🖼️ Imágenes: PNG, JPG, GIF
- 📦 Comprimidos: ZIP, RAR
- 🔗 Enlaces externos

---

### 7. **comments** (Comentarios)
Comentarios en actividades y tareas.

```sql
CREATE TABLE comments (
    id TEXT PRIMARY KEY,
    activity_id TEXT,
    task_id TEXT,
    user_id TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Campos:**
- Ahora soporta comentarios en tareas además de actividades

---

## 📐 Nuevas Relaciones

```
users (1) ──── (N) projects (director_id)
projects (1) ──── (N) sections (project_id)
sections (1) ──── (N) activities (section_id)
activities (1) ──── (N) tasks (activity_id)
activities (1) ──── (N) deliverables (activity_id)
tasks (1) ──── (N) deliverables (task_id)
users (1) ──── (N) tasks (assigned_to)
users (1) ──── (N) deliverables (uploaded_by)
```

---

## 🔄 Cálculo de Progreso (Actualizado)

### Progreso de Tarea
```javascript
is_completed ? 100 : 0
```

### Progreso de Actividad
```javascript
progress = (tareas_completadas / total_tareas) * 100
```

Si no tiene tareas, usa el estado:
- Pending: 0%
- In Progress: 50%
- Completed: 100%

### Progreso de Sección
```javascript
progress = (sum(actividades.progress) / total_actividades)
```

### Progreso de Proyecto
```javascript
progress = (sum(secciones.progress) / total_secciones)
```

---

## 📊 Dashboard - Datos para Gráfica de Torta

```javascript
// Obtener datos para pie chart
{
  pending: count(activities WHERE status = 'pending'),
  in_progress: count(activities WHERE status = 'in_progress'),
  completed: count(activities WHERE status = 'completed')
}

// O por proyecto:
{
  project_1: { completed: X, total: Y },
  project_2: { completed: A, total: B },
  ...
}
```

---

## 🔒 Permisos Actualizados

### Director
- ✅ Editar nombre de cualquier usuario
- ✅ Crear/eliminar usuarios
- ✅ CRUD completo de proyectos, secciones, actividades, tareas
- ✅ Aprobar entregables
- ✅ Ver todas las métricas

### Ejecutor
- ✅ Ver proyectos asignados
- ✅ Marcar actividades: Pending → In Progress → Completed
- ✅ Completar tareas asignadas
- ✅ Subir entregables/evidencias
- ✅ Comentar en actividades y tareas
- ❌ No puede crear/editar estructura del proyecto

---

## 🗂️ Índices Recomendados

```sql
-- Secciones por proyecto
CREATE INDEX idx_sections_project ON sections(project_id);

-- Actividades por sección
CREATE INDEX idx_activities_section ON activities(section_id);

-- Tareas por actividad
CREATE INDEX idx_tasks_activity ON tasks(activity_id);

-- Entregables por actividad
CREATE INDEX idx_deliverables_activity ON deliverables(activity_id);

-- Entregables por tarea
CREATE INDEX idx_deliverables_task ON deliverables(task_id);

-- Tareas por usuario
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to);

-- Tareas completadas
CREATE INDEX idx_tasks_completed ON tasks(is_completed);
```

---

## 💾 Implementación en IndexedDB

```javascript
// Object Store: sections
{
  keyPath: 'id',
  indexes: [
    { name: 'project_id', unique: false }
  ]
}

// Object Store: tasks
{
  keyPath: 'id',
  indexes: [
    { name: 'activity_id', unique: false },
    { name: 'assigned_to', unique: false },
    { name: 'is_completed', unique: false }
  ]
}

// Object Store: deliverables
{
  keyPath: 'id',
  indexes: [
    { name: 'activity_id', unique: false },
    { name: 'task_id', unique: false },
    { name: 'uploaded_by', unique: false }
  ]
}
```

---

## 🌱 Datos de Ejemplo Actualizados

Ver archivo `src/data/seedV2.js` para ejemplos completos con la nueva estructura.

---

**Versión del esquema:** 2.0.0
**Última actualización:** 2026-02-05
