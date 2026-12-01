# Topografía Zenit — Landing Page

Landing page ligera en HTML, CSS y JavaScript puro (sin dependencias ni procesos de compilación), lista para abrirse directamente en **Visual Studio Code** (por ejemplo con la extensión *Live Server*) o abriendo `index.html` en cualquier navegador.

## Cómo personalizar más adelante

### 1. Cambiar el número de WhatsApp
Abre `script.js` y cambia la línea `WHATSAPP_NUMBER` al inicio del archivo:

```js
const CONFIG = {
  WHATSAPP_NUMBER: "+525641194051", // Reemplaza con tu número definitivo (código de país + 10 dígitos)
  DEFAULT_MESSAGE: "Hola Topografía Zenit, me gustaría solicitar una cotización.",
};
```

> Todos los botones de **Cotizar** (barra superior, hero, tarjetas de servicio, botón flotante y sección exclusiva de cotización) se actualizan automáticamente desde esta constante.

### 2. Agregar el logotipo
1. Crea una carpeta `img/` junto a `index.html` y guarda tu archivo (por ejemplo `img/logo.svg` o `img/logo.png`).
2. En `index.html`, reemplaza los dos bloques `<div class="logo-placeholder">...</div>` (en el `<header>` y el `<footer>`) por:

```html
<img src="img/logo.png" alt="Topografía Zenit" class="brand-logo" width="160" height="44" />
```

### 3. Agregar fotografías a los carruseles y tarjetas
Cada recuadro gris indica la proporción y tamaño sugerido:
- **Carrusel principal (Hero):** `1600 × 900 px` (relación `16:9`)
- **Tarjetas de servicios y carrusel de galería:** `800 × 600 px` (relación `4:3`)
- **Imagen de cobertura (CDMX y EDOMEX):** `900 × 675 px` (relación `4:3`)

Para colocar una foto, reemplaza el contenido interno de `<div class="img-placeholder ...">...</div>` por `<img src="img/tu-foto.jpg" alt="Descripción" class="media-img" />` y quita el borde punteado (o reemplaza directamente el `div` por la imagen dentro del contenedor).
