# 🌿 Hábito Diario — Guía de instalación y publicación

## Lo que necesitas (todo gratuito)
- Cuenta en **GitHub** → github.com
- Cuenta en **Vercel** → vercel.com

---

## Paso 1 — Sube el proyecto a GitHub

1. Entra a **github.com** e inicia sesión
2. Clic en **"New repository"** (botón verde)
3. Nombre: `habito-diario` → clic en **"Create repository"**
4. En tu computadora, abre la carpeta `habito-diario` que descargaste
5. Desde la terminal (o usa GitHub Desktop):
   ```
   cd habito-diario
   git init
   git add .
   git commit -m "primer commit"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/habito-diario.git
   git push -u origin main
   ```

---

## Paso 2 — Publica en Vercel

1. Entra a **vercel.com** → clic en **"Add New Project"**
2. Conecta tu cuenta de GitHub si aún no lo has hecho
3. Selecciona el repositorio **habito-diario**
4. Vercel detecta automáticamente que es React — solo clic en **"Deploy"**
5. En 2 minutos tendrás una URL como:
   ```
   https://habito-diario.vercel.app
   ```

---

## Paso 3 — Comparte con tus colaboradores

Envíales la URL por WhatsApp o email con estas instrucciones:

### En iPhone:
1. Abrir el link en **Safari**
2. Tocar el ícono de compartir (cuadro con flecha) ↑
3. Seleccionar **"Agregar a pantalla de inicio"**
4. La app aparece como ícono en tu teléfono ✅

### En Android:
1. Abrir el link en **Chrome**
2. El navegador muestra automáticamente un banner **"Instalar app"**
3. Tocar **"Instalar"**
4. La app aparece como ícono en tu teléfono ✅

---

## Notas importantes

- **Datos personales**: cada persona tiene sus propios datos guardados en su teléfono (localStorage). No se comparten entre usuarios.
- **Notificaciones**: funcionan cuando la app está abierta en el teléfono. El usuario debe aceptar el permiso la primera vez.
- **Sin internet**: una vez instalada, funciona sin conexión gracias al Service Worker.
- **Actualizaciones**: si modificas el código y haces push a GitHub, Vercel publica la nueva versión automáticamente.

---

## ¿Necesitas un dominio personalizado?
En Vercel puedes agregar un dominio propio como `habitos.tuempresa.com` desde la sección **"Domains"** en tu proyecto — también es gratuito si ya tienes el dominio.
