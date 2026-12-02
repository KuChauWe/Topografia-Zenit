# Topografía Zenit — Landing Page

Landing page ligera en HTML, CSS y JavaScript puro para **Topografía Zenit (Ingeniería Topográfica)**, con cobertura en **CDMX y EDOMEX**.

- **Sitio publicado (GitHub Pages):** https://kuchauwe.github.io/Topografia-Zenit/

## Estructura del proyecto
- `index.html` — Estructura principal, logotipo oficial, servicios, carruseles de obras reales y sección de cotización directa.
- `styles.css` — Diseño editorial limpio (línea visual tipo Meta), 100% responsive (optimizado para móvil / iPhone 16 y escritorio) con carruseles edge-to-edge sin bordes laterales.
- `script.js` — Configuración centralizada de WhatsApp, control de carruseles táctiles y ocultamiento automático del botón flotante al llegar a `#cotizar`.
- `images/` — Logotipo (`logo.jpg`) y fotografías reales de campo (`img1.jpeg` – `img12.jpeg`).

## Cómo actualizar el número de WhatsApp
Abre `script.js` y edita `WHATSAPP_NUMBER` y `WHATSAPP_DISPLAY`:

```js
const CONFIG = {
  WHATSAPP_NUMBER: "+525641194051",
  WHATSAPP_DISPLAY: "+52 56 4119 4051",
  DEFAULT_MESSAGE: "Hola Topografía Zenit, me gustaría solicitar una cotización.",
};
```
