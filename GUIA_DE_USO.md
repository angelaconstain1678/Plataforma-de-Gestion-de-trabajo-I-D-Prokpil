# 📖 Guía de Uso - Prokpil Project Manager

Esta guía te ayudará a entender y aprovechar al máximo todas las funcionalidades del sistema de gestión de proyectos.

---

## 🎬 Inicio Rápido

### 1. Abrir la Aplicación

Una vez que ejecutes `npm run dev`, la aplicación estará disponible en:
```
http://localhost:3000
```

### 2. Explorar los Datos de Ejemplo

Al cargar por primera vez, verás:
- **3 proyectos** de ejemplo con diferentes niveles de progreso
- **21 actividades** distribuidas en distintos estados
- **4 usuarios** simulados con diferentes roles

---

## 👥 Sistema de Roles

### Cambiar de Rol

1. En la esquina superior derecha, junto a tu avatar
2. Click en el dropdown debajo de tu nombre
3. Selecciona entre **Director** o **Ejecutor**

### Permisos por Rol

#### 🎩 Director
**Puede hacer:**
- ✅ Crear nuevos proyectos
- ✅ Editar proyectos existentes
- ✅ Eliminar proyectos
- ✅ Crear actividades
- ✅ Editar actividades
- ✅ Eliminar actividades
- ✅ Mover actividades entre columnas (drag & drop)
- ✅ Ver todos los proyectos

#### 👨‍💻 Ejecutor
**Puede hacer:**
- ✅ Ver todos los proyectos
- ✅ Ver actividades
- ✅ Mover actividades entre columnas (drag & drop)

**No puede hacer:**
- ❌ Crear proyectos
- ❌ Editar proyectos
- ❌ Eliminar proyectos
- ❌ Crear actividades
- ❌ Editar actividades
- ❌ Eliminar actividades

---

## 📊 Gestión de Proyectos

### Crear un Nuevo Proyecto

1. **Asegúrate de estar como Director**
2. En la vista de proyectos, click en **"Nuevo Proyecto"**
3. Completa el formulario:
   - **Nombre**: Título del proyecto (requerido)
   - **Descripción**: Detalles del proyecto (requerido)
   - **Fecha de Inicio**: Cuando comienza el proyecto
   - **Fecha de Fin**: Cuando debe terminar
   - **Color**: Elige un color identificador
4. Click en **"Crear Proyecto"**

### Editar un Proyecto

1. En la tarjeta del proyecto, click en el ícono de **edición** (lápiz)
2. Modifica los campos que desees
3. Puedes cambiar también el **estado** del proyecto:
   - **Activo**: Proyecto en curso
   - **Completado**: Proyecto terminado
   - **Archivado**: Proyecto pausado o archivado
4. Click en **"Guardar Cambios"**

### Ver el Tablero de un Proyecto

**Opción 1:** Click en el botón **"Ver Tablero"**
**Opción 2:** Click en cualquier parte de la tarjeta del proyecto

### Eliminar un Proyecto

1. Click en el ícono de **papelera** (🗑️)
2. Confirma la acción en el diálogo
3. **⚠️ Importante**: Se eliminarán también todas las actividades del proyecto

---

## 🎯 Gestión de Actividades

### Vista del Tablero Kanban

El tablero está dividido en **3 columnas**:

- **📋 Pendiente**: Actividades por comenzar
- **⚡ En Progreso**: Actividades en desarrollo
- **✅ Completada**: Actividades terminadas

### Crear una Nueva Actividad

1. **Asegúrate de estar como Director**
2. En la columna deseada, click en **"+ Agregar Actividad"**
3. Completa el formulario:
   - **Nombre**: Título de la actividad (requerido)
   - **Descripción**: Detalles de la tarea
   - **Asignado a**: Selecciona un usuario responsable
   - **Estado**: Pendiente, En Progreso o Completada
   - **Prioridad**: Baja, Media o Alta
   - **Horas Estimadas**: Tiempo estimado (ej: 8 horas)
   - **Fecha Límite**: Cuándo debe completarse
4. Click en **"Crear Actividad"**

### Mover Actividades (Drag & Drop)

**Todos los usuarios** pueden mover actividades:

1. **Click y mantén presionado** en una tarjeta de actividad
2. **Arrastra** la tarjeta hacia otra columna
3. **Suelta** en la posición deseada
4. El estado se actualiza automáticamente
5. El progreso del proyecto se recalcula

**Tips:**
- Puedes reordenar actividades dentro de la misma columna
- Al mover a "Completada", se registra automáticamente la fecha de completación

### Editar una Actividad

1. Click en el ícono de **edición** (lápiz) en la tarjeta
2. Modifica los campos necesarios
3. Puedes actualizar:
   - Nombre y descripción
   - Usuario asignado
   - Estado
   - Prioridad
   - Horas estimadas y reales
   - Fecha límite
4. Click en **"Guardar Cambios"**

### Eliminar una Actividad

1. Click en el ícono de **papelera** (🗑️)
2. Confirma la acción
3. El progreso del proyecto se recalcula automáticamente

---

## 📈 Sistema de Progreso

### ¿Cómo se Calcula?

El progreso de cada proyecto se calcula automáticamente:

```
Progreso = (Actividades Completadas / Total de Actividades) × 100
```

### Ejemplo

Si un proyecto tiene:
- 10 actividades totales
- 3 completadas

```
Progreso = (3 / 10) × 100 = 30%
```

### Actualización Automática

El progreso se actualiza cuando:
- ✅ Completas una actividad
- ➕ Agregas una nueva actividad
- ➖ Eliminas una actividad
- 🔄 Cambias el estado de una actividad

---

## 💾 Persistencia de Datos

### Almacenamiento Local

Todos tus datos se guardan **automáticamente** en **IndexedDB**, la base de datos del navegador.

**Ventajas:**
- ✅ No necesitas internet
- ✅ Los datos persisten entre sesiones
- ✅ Funciona offline completamente

**Limitaciones:**
- ⚠️ Los datos solo están en TU navegador
- ⚠️ Si limpias los datos del navegador, se pierden
- ⚠️ No se comparten entre dispositivos

### Ver los Datos en IndexedDB

1. Abre **DevTools** (F12 o Right Click > Inspeccionar)
2. Ve a la pestaña **Application** (o **Almacenamiento**)
3. En el menú lateral, busca **IndexedDB**
4. Expande `prokpil_project_manager`
5. Verás las tablas: `users`, `projects`, `activities`, etc.

### Limpiar Todos los Datos

**Opción 1: Desde DevTools**
1. Application > IndexedDB > `prokpil_project_manager`
2. Click derecho > Delete database

**Opción 2: Desde la Consola**
```javascript
indexedDB.deleteDatabase('prokpil_project_manager')
```

Recarga la página y se volverán a cargar los datos de ejemplo.

---

## 🎨 Personalización

### Colores de Proyecto

Al crear o editar un proyecto, puedes elegir entre **8 colores**:
- 🟣 Púrpura
- 🔵 Azul
- 🟢 Verde
- 🟡 Ámbar
- 🔴 Rojo
- 🌸 Rosa
- 🔷 Turquesa
- 🟠 Naranja

El color aparece:
- En el borde superior de la tarjeta
- En el indicador del tablero

### Prioridades de Actividades

Las actividades pueden tener 3 niveles de prioridad:

- **🔴 Alta**: Tareas urgentes e importantes
- **🟡 Media**: Tareas importantes pero no urgentes
- **⚪ Baja**: Tareas de menor prioridad

---

## 🔍 Tips y Trucos

### 1. Organiza por Prioridad

Crea primero las actividades de **alta prioridad** para que aparezcan arriba en la lista.

### 2. Usa las Fechas Límite

Establece fechas límite realistas para mantener el proyecto en tiempo.

### 3. Estima las Horas

Agregar horas estimadas ayuda a planificar mejor la carga de trabajo.

### 4. Asigna Responsables

Asigna cada actividad a un usuario específico para claridad de responsabilidades.

### 5. Actualiza el Estado Regularmente

Mueve las actividades a medida que avances para que el progreso sea preciso.

### 6. Usa Descripciones Claras

Escribe descripciones detalladas para que todos entiendan qué hacer.

---

## ⚡ Atajos de Teclado

**Navegación:**
- `Esc`: Cerrar modales
- `Tab`: Navegar entre campos de formulario

**Drag & Drop:**
- `Espacio`: Seleccionar actividad (modo accesibilidad)
- `Flechas`: Mover actividad seleccionada
- `Enter`: Soltar actividad

---

## 🐛 Problemas Comunes

### "No veo mis datos después de recargar"

**Solución:**
- Verifica que no hayas limpiado el caché del navegador
- Revisa IndexedDB en DevTools para confirmar que los datos existen

### "El drag & drop no funciona"

**Solución:**
- Asegúrate de hacer click y mantener presionado
- Verifica que no estés intentando arrastrar elementos no arrastrables (como botones)

### "El progreso no se actualiza"

**Solución:**
- Verifica que la actividad esté marcada como "Completada"
- Recarga la página para forzar el recalculo

### "No puedo crear proyectos"

**Solución:**
- Verifica que tu rol sea **Director**
- Cambia el rol en el dropdown del header

---

## 📱 Uso en Dispositivos Móviles

La aplicación es **responsive** y funciona en:
- 📱 Móviles (320px+)
- 📱 Tablets (768px+)
- 💻 Laptops (1024px+)
- 🖥️ Desktops (1440px+)

**En móviles:**
- El drag & drop funciona con touch
- Los modales se adaptan al tamaño de pantalla
- El tablero se vuelve scrolleable horizontalmente

---

## 🚀 Próximos Pasos

Una vez que domines el uso básico, considera:

1. **Explorar el código**: Revisa `src/` para entender la arquitectura
2. **Personalizar estilos**: Modifica `tailwind.config.js` para cambiar colores
3. **Agregar funcionalidades**: Consulta [MEJORAS_FUTURAS.md](./MEJORAS_FUTURAS.md)
4. **Conectar backend**: Migra de IndexedDB a una API REST real

---

## 📞 Soporte

Si tienes dudas o encuentras problemas:

1. Revisa esta guía completa
2. Consulta el [README.md](./README.md) principal
3. Revisa la consola del navegador (F12) para errores
4. Contacta al equipo de desarrollo: dev@prokpil.com

---

**¡Disfruta usando Prokpil Project Manager!** 🎉
