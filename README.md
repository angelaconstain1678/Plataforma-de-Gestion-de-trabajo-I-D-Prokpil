# 🚀 Prokpil Project Manager

Plataforma web moderna para la planificación y seguimiento de proyectos del **Laboratorio de Innovación y Desarrollo de Prokpil**. Inspirada en Trello, esta aplicación permite gestionar proyectos, actividades y entregables de forma visual e intuitiva.

![Prokpil Project Manager](https://img.shields.io/badge/version-1.0.0-blue) ![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react) ![Vite](https://img.shields.io/badge/Vite-5.1.4-646CFF?logo=vite) ![Tailwind](https://img.shields.io/badge/Tailwind-3.4.1-38B2AC?logo=tailwind-css)

---

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Demo y Capturas](#-demo-y-capturas)
- [Stack Tecnológico](#-stack-tecnológico)
- [Instalación](#-instalación)
- [Uso](#-uso)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Modelo de Datos](#-modelo-de-datos)
- [Funcionalidades](#-funcionalidades)
- [Mejoras Futuras](#-mejoras-futuras)
- [Licencia](#-licencia)

---

## ✨ Características

- 📊 **Gestión completa de proyectos**: Crear, editar y eliminar proyectos con seguimiento de progreso automático
- 🎯 **Tableros Kanban**: Interfaz tipo Trello con columnas Pendiente, En Progreso y Completada
- 🔄 **Drag & Drop**: Arrastra actividades entre columnas para cambiar su estado
- 👥 **Roles de usuario**: Modo demo con roles Director y Ejecutor intercambiables
- 📈 **Progreso automático**: Cálculo en tiempo real del porcentaje de avance de cada proyecto
- 💾 **Persistencia local**: Datos almacenados en IndexedDB (sin necesidad de backend)
- 🎨 **Diseño moderno**: Interfaz juvenil y vibrante con animaciones suaves
- 📱 **Responsive**: Diseño adaptable a diferentes tamaños de pantalla
- 🔒 **Offline-first**: Funciona completamente sin conexión a internet

---

## 🎥 Demo y Capturas

### Vista de Proyectos
Lista de proyectos con barras de progreso y acciones CRUD.

### Tablero Kanban
Gestión visual de actividades con drag & drop entre columnas.

### Sistema de Roles
Cambio de rol en tiempo real para probar diferentes permisos.

---

## 🛠️ Stack Tecnológico

### Frontend
- **React 18.3.1** - Biblioteca de interfaz de usuario
- **Vite 5.1.4** - Herramienta de desarrollo rápida y ligera
- **Tailwind CSS 3.4.1** - Framework de estilos utility-first

### Estado y Datos
- **Zustand 4.5.0** - Gestión de estado minimalista
- **IndexedDB (idb 8.0.0)** - Base de datos local en el navegador
- **nanoid 5.0.5** - Generación de IDs únicos

### Drag & Drop
- **@dnd-kit/core 6.1.0** - Sistema de drag & drop moderno
- **@dnd-kit/sortable 8.0.0** - Listas ordenables
- **@dnd-kit/utilities 3.2.2** - Utilidades para dnd-kit

### Utilidades
- **date-fns 3.3.1** - Manejo y formato de fechas
- **lucide-react 0.344.0** - Iconos modernos de alta calidad

---

## 📦 Instalación

### Prerrequisitos
- Node.js 18+ (recomendado: v20+)
- npm 9+ o yarn 1.22+

### Pasos

1. **Instalar dependencias**
```bash
npm install
```

2. **Iniciar servidor de desarrollo**
```bash
npm run dev
```

3. **Abrir en el navegador**
```
http://localhost:3000
```

### Scripts Disponibles

```bash
npm run dev      # Inicia servidor de desarrollo
npm run build    # Genera build de producción
npm run preview  # Preview del build de producción
npm run lint     # Ejecuta ESLint
```

---

## 🌐 Despliegue en Vercel

El proyecto está **completamente configurado** para desplegar en Vercel con un solo click.

### Despliegue Rápido

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/TU-USUARIO/prokpil-project-manager)

### Pasos Manuales

1. **Conectar con GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/TU-USUARIO/prokpil-project-manager.git
git push -u origin main
```

2. **Importar en Vercel**
   - Ve a [vercel.com](https://vercel.com)
   - Click en "New Project"
   - Importa tu repositorio de GitHub
   - Click en "Deploy"

3. **¡Listo!** Tu app estará en:
```
https://prokpil-project-manager.vercel.app
```

Para más detalles, consulta la [Guía Completa de Deployment](./DEPLOYMENT.md).

---

## 🚀 Uso

### Primera Ejecución

Al abrir la aplicación por primera vez, se cargarán automáticamente **datos de ejemplo** que incluyen:
- 4 usuarios simulados
- 3 proyectos de ejemplo
- 21 actividades distribuidas en diferentes estados

### Cambiar de Rol

En el header, junto a tu avatar, puedes cambiar entre:
- **Director**: Puede crear, editar y eliminar proyectos y actividades
- **Ejecutor**: Puede ver proyectos y mover actividades (sin crear/eliminar)

### Gestión de Proyectos

1. **Crear Proyecto**: Click en "Nuevo Proyecto"
2. **Editar Proyecto**: Click en el ícono de edición en una tarjeta
3. **Ver Tablero**: Click en "Ver Tablero" o en cualquier parte de la tarjeta
4. **Eliminar Proyecto**: Click en el ícono de papelera

### Gestión de Actividades

1. **Crear Actividad**: Click en "+ Agregar Actividad" en cualquier columna
2. **Mover Actividad**: Arrastra la tarjeta a otra columna
3. **Editar Actividad**: Click en el ícono de edición en la tarjeta
4. **Eliminar Actividad**: Click en el ícono de papelera

### Persistencia de Datos

Los datos se guardan automáticamente en **IndexedDB**. Para:
- **Limpiar datos**: Abrir DevTools > Application > IndexedDB > Eliminar `prokpil_project_manager`

---

## 📂 Estructura del Proyecto

```
prokpil-project-manager/
├── src/
│   ├── components/           # Componentes de React
│   │   ├── Header.jsx
│   │   ├── LoadingSpinner.jsx
│   │   ├── ProjectList.jsx
│   │   ├── ProjectBoard.jsx
│   │   ├── ActivityCard.jsx
│   │   ├── DroppableColumn.jsx
│   │   ├── CreateProjectModal.jsx
│   │   ├── EditProjectModal.jsx
│   │   ├── CreateActivityModal.jsx
│   │   └── EditActivityModal.jsx
│   ├── lib/                  # Librerías y utilidades
│   │   └── db.js            # Capa de persistencia IndexedDB
│   ├── store/                # Gestión de estado
│   │   └── useStore.js      # Store principal de Zustand
│   ├── data/                 # Datos de ejemplo
│   │   └── seed.js          # Datos semilla para inicialización
│   ├── App.jsx              # Componente raíz
│   ├── main.jsx             # Punto de entrada
│   └── index.css            # Estilos globales
├── public/                   # Archivos estáticos
├── DATABASE_SCHEMA.md        # Documentación del modelo de datos
├── package.json              # Dependencias y scripts
├── vite.config.js           # Configuración de Vite
├── tailwind.config.js       # Configuración de Tailwind
├── postcss.config.js        # Configuración de PostCSS
└── README.md                # Este archivo
```

---

## 🗄️ Modelo de Datos

La aplicación simula una base de datos SQLite usando IndexedDB. Ver [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) para documentación completa.

### Cálculo de Progreso

El progreso de cada proyecto se calcula automáticamente:

```javascript
progress = (actividades_completadas / total_actividades) * 100
```

Se actualiza cada vez que:
- Se completa una actividad
- Se agrega una nueva actividad
- Se elimina una actividad
- Se cambia el estado de una actividad

---

## 🎯 Funcionalidades

### Implementadas

- ✅ Sistema de roles (Director/Ejecutor) simulado
- ✅ CRUD completo de proyectos
- ✅ CRUD completo de actividades
- ✅ Tablero Kanban con 3 columnas (Pendiente, En Progreso, Completada)
- ✅ Drag & Drop entre columnas
- ✅ Cálculo automático de progreso
- ✅ Persistencia local con IndexedDB
- ✅ Diseño responsive y moderno
- ✅ Animaciones suaves
- ✅ Validaciones de formularios
- ✅ Datos de ejemplo pre-cargados

---

## 🔮 Mejoras Futuras

### Corto Plazo
1. **Sistema de comentarios**: Agregar comentarios colaborativos en actividades
2. **Adjuntos**: Permitir subir archivos a las actividades
3. **Filtros avanzados**: Filtrar proyectos por estado, fecha, director, etc.
4. **Búsqueda**: Búsqueda global de proyectos y actividades

### Mediano Plazo
5. **Gráficos**: Dashboard con gráficos de progreso (Chart.js o Recharts)
6. **Notificaciones**: Sistema de notificaciones para actividades vencidas
7. **Exportar reportes**: Generar reportes en PDF o Excel
8. **Historial de cambios**: Registro de modificaciones en proyectos

### Largo Plazo (Requiere Backend)
9. **Autenticación real**: Login con JWT y sesiones
10. **Base de datos real**: Migrar a PostgreSQL o MongoDB
11. **API REST**: Crear backend con Node.js/Express o Django
12. **Colaboración en tiempo real**: WebSockets para actualizaciones live

---

## 📝 Notas Técnicas

### ¿Por qué IndexedDB?

Se eligió **IndexedDB** sobre LocalStorage porque:
- Soporta estructuras de datos complejas (objetos, arrays)
- Mayor capacidad de almacenamiento (>50MB vs 5MB)
- Mejor rendimiento para operaciones complejas
- Soporte de índices para búsquedas rápidas

### ¿Por qué Zustand?

Se eligió **Zustand** porque:
- Menos boilerplate que Context API
- Mejor rendimiento (menos re-renders innecesarios)
- API más simple y directa

### ¿Por qué @dnd-kit?

Se eligió **@dnd-kit** porque:
- Más moderno y mantenido activamente
- Mejor soporte de TypeScript
- Más ligero y performante

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver archivo [LICENSE](./LICENSE) para más detalles.

---

## 👥 Autores

- **Diseño UX/UI y Desarrollo**: Claude Code + Prokpil I+D Team

---

**¡Gracias por usar Prokpil Project Manager!** 🚀