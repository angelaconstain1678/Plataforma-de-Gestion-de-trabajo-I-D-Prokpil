# 📋 Plan de Implementación V2 - Prokpil Project Manager

## 🎯 Nuevas Funcionalidades Requeridas

### 1. **Gestión de Usuarios por Director**
- ✅ Director puede editar nombre de usuarios
- ✅ Director puede agregar nuevos usuarios
- ✅ Director puede eliminar usuarios

### 2. **Permisos Ampliados para Usuarios**
- ✅ Usuarios pueden marcar actividades: `Pendiente → En Progreso → Completada`
- ✅ Usuarios pueden subir entregables/evidencias

### 3. **Dashboard con Gráfica de Torta**
- ✅ Vista principal muestra gráfica de progreso tipo pie chart
- ✅ Visualización de actividades por estado

### 4. **Nueva Estructura Jerárquica**
**Antes (V1):**
```
Proyecto → Actividad
```

**Ahora (V2):**
```
Proyecto → Sección → Actividad → Tarea
```

- ✅ **Secciones**: Agrupación de actividades (ej: Fases)
- ✅ **Tareas**: Subtareas dentro de cada actividad
- ✅ Cada tarea puede tener entregables

---

## ✅ Trabajo Completado

### 1. **Actualización del Modelo de Datos**

✅ Creado `DATABASE_SCHEMA_V2.md` con:
- Tabla `sections` (secciones dentro de proyectos)
- Tabla `tasks` (tareas dentro de actividades)
- Tabla `deliverables` (entregables/evidencias)
- Actualizadas relaciones y jerarquías
- Documentación completa de permisos

### 2. **Nueva Base de Datos (dbV2.js)**

✅ Implementado en `src/lib/dbV2.js` (~850 líneas):

**Nuevas funcionalidades:**
- ✅ CRUD completo de secciones
- ✅ CRUD completo de tareas
- ✅ CRUD completo de entregables
- ✅ Sistema de upload de archivos (base64, límite 5MB)
- ✅ Aprobación de entregables por director
- ✅ Cálculo jerárquico de progreso (Task → Activity → Section → Project)
- ✅ Función `getDashboardStats()` para pie chart
- ✅ Función `migrateFromV1toV2()` para migrar datos existentes
- ✅ Exportar/Importar datos V2

**Progreso calculado automáticamente:**
```javascript
// Tarea
progress = is_completed ? 100 : 0

// Actividad
progress = (tareas_completadas / total_tareas) * 100

// Sección
progress = promedio(progreso_actividades)

// Proyecto
progress = promedio(progreso_secciones)
```

### 3. **Dependencias Actualizadas**

✅ `package.json` actualizado a v2.0.0:
- ✅ Agregado `recharts@^2.10.4` para gráficas
- ✅ Todas las dependencias existentes mantenidas

---

## 📝 Trabajo Pendiente

### Fase 1: Componentes Core (Crítico)

#### 1.1 Gestión de Usuarios
**Archivos a crear:**
- `src/components/UserManagement.jsx` - Lista de usuarios con CRUD
- `src/components/CreateUserModal.jsx` - Modal para crear usuario
- `src/components/EditUserModal.jsx` - Modal para editar usuario

**Funcionalidades:**
- Listar todos los usuarios
- Formulario de creación (nombre, email, rol, avatar)
- Formulario de edición (solo director)
- Confirmación de eliminación
- Validaciones (email único, campos requeridos)

#### 1.2 Dashboard con Gráfica
**Archivos a crear:**
- `src/components/Dashboard.jsx` - Vista principal del dashboard
- `src/components/StatCard.jsx` - Tarjetas de estadísticas
- `src/components/PieChartWidget.jsx` - Gráfica de torta con recharts

**Funcionalidades:**
- Estadísticas generales (proyectos, actividades, tareas)
- Gráfica pie chart de actividades por estado
- Tarjetas con métricas clave
- Lista de proyectos activos

#### 1.3 Sistema de Secciones
**Archivos a crear:**
- `src/components/SectionList.jsx` - Lista de secciones en un proyecto
- `src/components/SectionCard.jsx` - Tarjeta de sección con progreso
- `src/components/CreateSectionModal.jsx` - Modal para crear sección
- `src/components/EditSectionModal.jsx` - Modal para editar sección

**Funcionalidades:**
- Vista de secciones en tablero estilo acordeón
- Crear/editar/eliminar secciones
- Barra de progreso por sección
- Drag & drop de secciones para reordenar

#### 1.4 Sistema de Tareas
**Archivos a crear:**
- `src/components/TaskList.jsx` - Lista de tareas dentro de actividad
- `src/components/TaskItem.jsx` - Checkbox de tarea con detalles
- `src/components/CreateTaskModal.jsx` - Modal para crear tarea
- `src/components/EditTaskModal.jsx` - Modal para editar tarea

**Funcionalidades:**
- Lista tipo checklist dentro de actividad
- Marcar/desmarcar tareas (usuarios y director)
- Asignar tareas a usuarios
- Mostrar quién completó y cuándo
- Progreso visual de tareas completadas

#### 1.5 Sistema de Entregables
**Archivos a crear:**
- `src/components/DeliverablesList.jsx` - Lista de archivos subidos
- `src/components/DeliverableCard.jsx` - Tarjeta de entregable
- `src/components/UploadDeliverableModal.jsx` - Modal para subir archivo

**Funcionalidades:**
- Upload de archivos (drag & drop opcional)
- Preview de archivos (imágenes, PDFs)
- Descargar archivos
- Aprobar/rechazar entregables (director)
- Indicador de estado (pendiente/aprobado)
- Límite de 5MB por archivo

### Fase 2: Actualización de Componentes Existentes

#### 2.1 Actualizar Store (useStore.js)
**Cambios necesarios:**
- Importar funciones de `dbV2.js` en lugar de `db.js`
- Agregar acciones para secciones
- Agregar acciones para tareas
- Agregar acciones para entregables
- Agregar acción `loadDashboardStats()`
- Actualizar permisos según rol

#### 2.2 Actualizar ProjectBoard.jsx
**Cambios:**
- Mostrar secciones en lugar de columnas de estado
- Cada sección tiene sus propias actividades
- Actividades se expanden para mostrar tareas
- Botón para agregar sección
- Mantener drag & drop funcional

#### 2.3 Actualizar ActivityCard.jsx
**Cambios:**
- Mostrar progreso basado en tareas
- Botón para ver/editar tareas
- Indicador de entregables
- Permitir a ejecutores cambiar estado

#### 2.4 Actualizar Header.jsx
**Cambios:**
- Agregar link a "Gestión de Usuarios" (solo director)
- Agregar link a "Dashboard"

#### 2.5 Actualizar App.jsx
**Cambios:**
- Agregar vista de Dashboard
- Agregar vista de Gestión de Usuarios
- Navegación entre vistas
- Llamar a `migrateFromV1toV2()` si es necesario

### Fase 3: Datos de Ejemplo

#### 3.1 Crear seedV2.js
**Archivo:** `src/data/seedV2.js`

**Contenido:**
- 4-5 usuarios de ejemplo
- 2-3 proyectos
- 3-4 secciones por proyecto
- 10-15 actividades distribuidas
- 20-30 tareas
- Algunos entregables de ejemplo

### Fase 4: Testing y Ajustes

- Probar creación de usuarios
- Probar jerarquía completa (Proyecto → Sección → Actividad → Tarea)
- Verificar cálculo de progreso
- Probar upload de archivos
- Verificar permisos por rol
- Testing de dashboard y gráficas
- Optimización de rendimiento

---

## 🗂️ Estructura de Archivos (Nueva)

```
src/
├── components/
│   ├── Dashboard.jsx                 🆕
│   ├── StatCard.jsx                  🆕
│   ├── PieChartWidget.jsx            🆕
│   ├── UserManagement.jsx            🆕
│   ├── CreateUserModal.jsx           🆕
│   ├── EditUserModal.jsx             🆕
│   ├── SectionList.jsx               🆕
│   ├── SectionCard.jsx               🆕
│   ├── CreateSectionModal.jsx        🆕
│   ├── EditSectionModal.jsx          🆕
│   ├── TaskList.jsx                  🆕
│   ├── TaskItem.jsx                  🆕
│   ├── CreateTaskModal.jsx           🆕
│   ├── EditTaskModal.jsx             🆕
│   ├── DeliverablesList.jsx          🆕
│   ├── DeliverableCard.jsx           🆕
│   ├── UploadDeliverableModal.jsx    🆕
│   ├── Header.jsx                    ✏️ Actualizar
│   ├── ProjectList.jsx               ✏️ Actualizar
│   ├── ProjectBoard.jsx              ✏️ Actualizar
│   ├── ActivityCard.jsx              ✏️ Actualizar
│   └── ... (otros componentes)
├── lib/
│   ├── db.js                         ⚠️ Deprecado (V1)
│   └── dbV2.js                       ✅ Nueva (V2)
├── store/
│   └── useStore.js                   ✏️ Actualizar
├── data/
│   ├── seed.js                       ⚠️ Deprecado (V1)
│   └── seedV2.js                     🆕 Nueva (V2)
└── App.jsx                           ✏️ Actualizar
```

**Leyenda:**
- 🆕 = Archivo nuevo
- ✏️ = Archivo a actualizar
- ⚠️ = Deprecado (mantener para compatibilidad)
- ✅ = Ya creado

---

## ⚡ Estimación de Tiempo

| Fase | Componentes | Tiempo Estimado |
|------|-------------|-----------------|
| Fase 1.1 | Gestión Usuarios (3 componentes) | 2-3 horas |
| Fase 1.2 | Dashboard (3 componentes) | 2-3 horas |
| Fase 1.3 | Secciones (4 componentes) | 2-3 horas |
| Fase 1.4 | Tareas (4 componentes) | 2-3 horas |
| Fase 1.5 | Entregables (3 componentes) | 3-4 horas |
| Fase 2 | Actualizar existentes (5 archivos) | 2-3 horas |
| Fase 3 | Datos de ejemplo | 1 hora |
| Fase 4 | Testing y ajustes | 2-3 horas |
| **TOTAL** | **~25 componentes** | **16-25 horas** |

---

## 🚨 Decisiones Importantes

### Opción A: Implementación Completa
- Implementar todas las fases (16-25 horas)
- Aplicación completamente funcional con todas las nuevas features
- Todos los componentes nuevos creados
- Testing completo

### Opción B: Implementación por Fases
- **Fase 1**: Implementar solo Dashboard y Gestión de Usuarios (4-6 horas)
- **Fase 2**: Luego Secciones y Tareas (4-6 horas)
- **Fase 3**: Finalmente Entregables y ajustes (4-6 horas)
- Permite probar y validar cada fase antes de continuar

### Opción C: Prototipo Funcional Mínimo
- Dashboard simple con gráfica (2 horas)
- Gestión básica de usuarios (2 horas)
- Estructura básica de secciones (2 horas)
- Sistema simple de tareas (2 horas)
- **Total: ~8 horas**
- Sin todas las validaciones y polish

---

## 🎯 Recomendación

**Opción B** (Implementación por Fases) es la más recomendada:

**Ventajas:**
- Permite validar cada funcionalidad antes de continuar
- Reduces el riesgo de errores acumulativos
- Puedes usar la app mientras se desarrolla el resto
- Más fácil de debuggear

**Próximo Paso Sugerido:**
Comenzar con **Fase 1.1 y 1.2**:
1. Dashboard con gráfica de torta
2. Gestión de usuarios (CRUD)

Esto te dará una base visual clara del progreso y la capacidad de gestionar el equipo.

---

## ❓ Pregunta para ti

**¿Qué opción prefieres?**

**A)** Implementación completa en una sola sesión (16-25 horas)
**B)** Implementación por fases, empezando con Dashboard + Usuarios (4-6 horas ahora)
**C)** Prototipo mínimo funcional (~8 horas)
**D)** Otra prioridad diferente

También puedes decirme qué funcionalidad es la MÁS importante para ti y empiezo por ahí.

---

**Estado Actual:** Base de datos V2 completada ✅
**Siguiente:** Crear componentes según tu elección
