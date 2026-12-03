# Topografía Zenit — Landing Page

Landing page ligera para **Topografía Zenit (Ingeniería Topográfica)** con cobertura en **CDMX y Estado de México**, construida con **Tailwind CSS v4** y buenas prácticas de **Google Modern Web Guidance**.

- **Sitio en Cloudflare Pages:** https://topografia-zenit.pages.dev
- **Sitio en GitHub Pages:** https://kuchauwe.github.io/Topografia-Zenit/

## Estructura del proyecto
- `index.html` — Estructura semántica accesible (skip link, landmarks, navegación con Popover nativo, prioridad de imágenes LCP con `fetchpriority`, carruseles nativos con scroll-snap y cotización directa a WhatsApp).
- `src/input.css` — Fuente de estilos en **Tailwind CSS v4** (`@import "tailwindcss";` y `@theme`).
- `styles.css` — Hoja de estilos minificada generada con Tailwind CSS v4 CLI para carga inmediata en GitHub Pages.
- `script.js` — Módulo ES (`type="module"`) para enlaces de WhatsApp, barra de navegación responsiva, carruseles accesibles y ocultamiento con `inert` del botón flotante en `#cotizar`.
- `images/` — Logotipo (`logo.jpg`) y fotografías reales de obra (`img1.jpeg` – `img12.jpeg`).

## Cómo compilar Tailwind CSS v4 tras editar estilos o clases
Con el binario CLI de Tailwind CSS v4 (instalado en `C:\Users\hugog\Downloads\tailwindcss-v4\tailwindcss.exe`):

```powershell
C:\Users\hugog\Downloads\tailwindcss-v4\tailwindcss.exe -i src/input.css -o styles.css --minify
```

## Cómo actualizar el número de WhatsApp o correo
Abre `script.js` y modifica `WHATSAPP_NUMBER`, `WHATSAPP_DISPLAY` y `CONTACT_EMAIL`:

```js
const CONFIG = {
  WHATSAPP_NUMBER: "+525644737940",
  WHATSAPP_DISPLAY: "+52 56 4473 7940",
  CONTACT_EMAIL: "zenittopografia905@gmail.com",
  DEFAULT_MESSAGE: "Hola Topografía Zenit, me gustaría solicitar una cotización.",
};
```
