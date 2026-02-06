# ⚡ Quick Start - Despliegue en Vercel

Guía ultra-rápida para desplegar en 5 minutos.

---

## 🚀 Opción 1: Desde GitHub (Recomendado)

### 1️⃣ Subir a GitHub

```bash
# En la terminal, dentro del proyecto:

git init
git add .
git commit -m "Initial commit: Prokpil Project Manager"

# Crear repositorio en GitHub:
# https://github.com/new

# Conectar y subir:
git remote add origin https://github.com/TU-USUARIO/prokpil-project-manager.git
git branch -M main
git push -u origin main
```

### 2️⃣ Desplegar en Vercel

1. Ve a: **https://vercel.com**
2. Click en **"Sign Up"** (con GitHub)
3. Click en **"New Project"**
4. Importa **"prokpil-project-manager"**
5. Click en **"Deploy"**

### 3️⃣ ¡Listo!

Tu app estará en:
```
https://prokpil-project-manager-XXXXX.vercel.app
```

---

## 🎯 Opción 2: CLI (Más Rápido)

```bash
# 1. Instalar Vercel CLI
npm install -g vercel

# 2. Login
vercel login

# 3. Desplegar
vercel

# 4. Producción
vercel --prod
```

**URL:** Vercel te dará el link al finalizar.

---

## 🔄 Actualizar Después

### Si usaste GitHub:
```bash
git add .
git commit -m "Update: descripción del cambio"
git push
```
**Vercel redesplegará automáticamente.**

### Si usaste CLI:
```bash
vercel --prod
```

---

## 📋 Verificar

- ✅ Build exitoso: `npm run build`
- ✅ Preview local: `npm run preview`
- ✅ HTTPS funcionando
- ✅ Drag & Drop funcionando
- ✅ Datos se guardan en IndexedDB

---

## ❓ Problemas

### Build falla
```bash
npm run build
# Ver errores y corregir
```

### 404 en rutas
Ya está configurado en `vercel.json`. Si persiste, redeployar.

### No se ven cambios
Limpiar caché del navegador o abrir en modo incógnito.

---

## 📚 Más Detalles

Para una guía completa, ver: **[DEPLOYMENT.md](./DEPLOYMENT.md)**

---

**¡Disfruta tu app en producción!** 🎉
