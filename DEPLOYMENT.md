# 🚀 Guía de Despliegue en Vercel

Esta guía te ayudará a desplegar **Prokpil Project Manager** en Vercel de forma rápida y sencilla.

---

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener:

- ✅ Una cuenta en [Vercel](https://vercel.com) (gratis)
- ✅ Una cuenta en [GitHub](https://github.com) (gratis)
- ✅ Git instalado en tu computadora
- ✅ El proyecto funcionando localmente

---

## 🎯 Método 1: Despliegue desde GitHub (Recomendado)

Este es el método más profesional y permite actualizaciones automáticas.

### Paso 1: Preparar el Repositorio

```bash
# 1. Inicializar Git (si aún no lo has hecho)
git init

# 2. Agregar todos los archivos
git add .

# 3. Hacer el primer commit
git commit -m "Initial commit: Prokpil Project Manager"

# 4. Crear repositorio en GitHub
# Ve a: https://github.com/new
# Nombre sugerido: prokpil-project-manager
# Descripción: Plataforma de gestión de proyectos I+D
# Público o Privado (tu elección)
# NO inicialices con README (ya lo tienes)

# 5. Conectar repositorio remoto (reemplaza con tu URL)
git remote add origin https://github.com/TU-USUARIO/prokpil-project-manager.git

# 6. Subir código a GitHub
git branch -M main
git push -u origin main
```

### Paso 2: Conectar Vercel con GitHub

1. **Ir a Vercel**
   - Visita: https://vercel.com
   - Click en **"Sign Up"** o **"Log In"**
   - Elige **"Continue with GitHub"**

2. **Autorizar Vercel**
   - GitHub te pedirá permiso
   - Click en **"Authorize Vercel"**

3. **Importar Proyecto**
   - Click en **"Add New Project"**
   - Click en **"Import Git Repository"**
   - Busca **"prokpil-project-manager"**
   - Click en **"Import"**

### Paso 3: Configurar el Proyecto

Vercel detectará automáticamente que es un proyecto Vite. Verifica:

```
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

**Nota:** Ya está configurado en `vercel.json`, no necesitas cambiar nada.

### Paso 4: Desplegar

1. Click en **"Deploy"**
2. Espera 1-2 minutos (Vercel construirá tu proyecto)
3. ¡Listo! 🎉

**URL de producción:**
```
https://prokpil-project-manager.vercel.app
```

O un dominio personalizado como:
```
https://tu-proyecto-custom.vercel.app
```

---

## 🎯 Método 2: Despliegue Directo (Más Rápido)

Si no quieres usar GitHub, puedes desplegar directamente.

### Opción A: Usando Vercel CLI

```bash
# 1. Instalar Vercel CLI globalmente
npm install -g vercel

# 2. Login en Vercel
vercel login

# 3. Desplegar (desde la raíz del proyecto)
vercel

# 4. Seguir las instrucciones:
# - Set up and deploy? Y
# - Which scope? (tu cuenta)
# - Link to existing project? N
# - What's your project's name? prokpil-project-manager
# - In which directory is your code located? ./
# - Want to override the settings? N

# 5. Desplegar a producción
vercel --prod
```

### Opción B: Drag & Drop (Sin Git)

1. **Hacer build local**
```bash
npm run build
```

2. **Ir a Vercel**
   - https://vercel.com/new
   - Arrastra la carpeta **`dist`** al área de drop

3. **Esperar despliegue**
   - Vercel subirá y desplegará automáticamente

**⚠️ Limitación:** No tendrás actualizaciones automáticas.

---

## ⚙️ Configuraciones Opcionales

### Variables de Entorno

Aunque este proyecto no las usa, si quisieras agregar:

1. En Vercel Dashboard > Project Settings > Environment Variables
2. Agregar variables:
```
VITE_APP_NAME=Prokpil Project Manager
VITE_APP_VERSION=1.0.0
```

3. Redeployar:
```bash
vercel --prod
```

### Dominio Personalizado

1. **En Vercel Dashboard**
   - Ve a tu proyecto
   - Click en **"Settings"** > **"Domains"**
   - Click en **"Add"**

2. **Opciones:**

   **Opción A - Subdominio de Vercel (Gratis):**
   ```
   prokpil-id.vercel.app
   ```

   **Opción B - Dominio Propio:**
   ```
   proyectos.prokpil.com
   ```
   - Necesitas tener el dominio
   - Agregar registros DNS según instrucciones de Vercel

### HTTPS

Vercel incluye **HTTPS automático** con certificado SSL gratis. No necesitas configurar nada.

---

## 🔄 Actualizaciones Automáticas

Si usaste el **Método 1 (GitHub)**:

```bash
# Cada vez que hagas cambios:

# 1. Guardar cambios
git add .
git commit -m "Descripción del cambio"
git push

# 2. Vercel detectará el push y redesplegará automáticamente
# 3. En 1-2 minutos tu sitio estará actualizado
```

**Preview Deployments:**
- Cada push a una branch crea un preview
- La branch `main` se despliega a producción
- Puedes crear branches para features: `git checkout -b feature/nueva-funcionalidad`

---

## 📊 Monitoreo y Analytics

### Ver Estadísticas

1. **Dashboard de Vercel**
   - Visitas
   - Tiempo de carga
   - Errores
   - Bandwidth usado

2. **Logs en Tiempo Real**
   - Vercel Dashboard > Project > Deployments
   - Click en cualquier deployment
   - Ver logs de build

### Límites del Plan Gratuito

Vercel Free incluye:
- ✅ 100 GB bandwidth/mes
- ✅ Despliegues ilimitados
- ✅ HTTPS automático
- ✅ Preview deployments
- ✅ Analytics básicos

**Suficiente para:**
- Proyectos personales
- Prototipos
- Demos
- Proyectos pequeños a medianos

---

## 🐛 Solución de Problemas

### Error: "Build failed"

**Problema:** El build falla en Vercel

**Solución:**
```bash
# 1. Verificar que el build funcione localmente
npm run build

# 2. Si falla localmente, corregir errores
# 3. Si funciona localmente, revisar logs en Vercel Dashboard

# 4. Verificar que vercel.json esté correcto
# 5. Limpiar caché de Vercel y redeployar
```

### Error: "404 Not Found" en rutas

**Problema:** Al recargar una ruta, aparece 404

**Solución:** Ya está configurado en `vercel.json`:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Si persiste, verifica que el archivo exista en el repositorio.

### Error: "Module not found"

**Problema:** Falta alguna dependencia

**Solución:**
```bash
# Asegurar que todas las dependencias estén en package.json
npm install

# Hacer commit y push
git add package.json package-lock.json
git commit -m "Fix dependencies"
git push
```

### Sitio muy lento

**Problema:** El sitio tarda mucho en cargar

**Soluciones:**
1. **Verificar tamaño del bundle:**
```bash
npm run build
# Revisar tamaño en dist/
```

2. **Optimizar imágenes** (si agregas en el futuro)

3. **Habilitar caché** (ya configurado en `vercel.json`)

### IndexedDB no funciona

**Problema:** Los datos no se guardan en producción

**Verificar:**
- IndexedDB funciona en HTTPS (Vercel lo tiene)
- El navegador permite IndexedDB
- No hay errores en la consola del navegador

---

## 📱 Compartir tu Proyecto

Una vez desplegado, puedes compartir:

### URL Principal
```
https://prokpil-project-manager.vercel.app
```

### QR Code
Vercel genera un QR automático en el Dashboard para compartir en móviles.

### Embed
```html
<iframe
  src="https://prokpil-project-manager.vercel.app"
  width="100%"
  height="600px"
></iframe>
```

---

## 🔒 Proteger el Sitio (Opcional)

Si quieres que solo ciertas personas accedan:

### Opción 1: Vercel Password Protection (Pro Plan)
- Requiere plan de pago
- Password simple para todo el sitio

### Opción 2: Implementar Autenticación
- Agregar NextAuth, Auth0, etc.
- Requiere desarrollo adicional

### Opción 3: Mantener URL Privada
- No compartir la URL
- Vercel genera URLs difíciles de adivinar

---

## 📈 Siguiente Nivel

Una vez desplegado, considera:

1. **Analytics Avanzado**
   - Integrar Google Analytics
   - Vercel Analytics (plan Pro)

2. **Monitoreo de Errores**
   - Sentry
   - LogRocket

3. **CDN y Performance**
   - Vercel Edge Network (incluido)
   - Optimización de imágenes

4. **CI/CD Avanzado**
   - Tests automáticos antes de deploy
   - Linting automático

---

## 📞 Soporte

### Recursos Útiles

- **Vercel Docs:** https://vercel.com/docs
- **Vercel Support:** https://vercel.com/support
- **Vite Deploy Docs:** https://vitejs.dev/guide/static-deploy.html#vercel
- **GitHub Issues:** https://github.com/vercel/vercel/issues

### Comunidad

- **Vercel Discord:** https://vercel.com/discord
- **Vercel Community:** https://github.com/vercel/vercel/discussions

---

## ✅ Checklist Final

Antes de considerar el deployment completo:

- [ ] Build exitoso localmente (`npm run build`)
- [ ] Código subido a GitHub
- [ ] Proyecto importado en Vercel
- [ ] Primer deployment exitoso
- [ ] Sitio funciona en la URL de producción
- [ ] IndexedDB funciona en producción
- [ ] Drag & drop funciona en producción
- [ ] Responsive en móviles y tablets
- [ ] HTTPS activo (candado verde en navegador)
- [ ] URL compartida con el equipo

---

## 🎉 ¡Felicitaciones!

Tu **Prokpil Project Manager** ahora está en producción y accesible desde cualquier parte del mundo.

**URL de ejemplo:**
```
🌐 https://prokpil-project-manager.vercel.app
```

Compártela con tu equipo y comienza a gestionar proyectos de I+D de forma profesional.

---

**¿Problemas con el deployment?** Revisa los logs en Vercel Dashboard o contacta al equipo de desarrollo.

**¿Todo funcionando?** ¡Excelente! Ahora puedes enfocarte en agregar más funcionalidades o conectar un backend real.
