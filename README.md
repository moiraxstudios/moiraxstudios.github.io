# Moirax Studios — Página web

Web estática con estética de **fantasía oscura épica**: escena de tormenta animada en canvas (nubes, rayos, lluvia, ascuas, cordilleras con una fortaleza y un dragón que cruza el cielo de vez en cuando), tipografía clásica (Cinzel + EB Garamond), detalles dorados y un enfoque comercial (servicios, proceso de trabajo, proyectos y llamada a la acción). Todas las ilustraciones se generan con JavaScript, sin imágenes externas. Está pensada para publicarse en **GitHub Pages**. Sin dependencias ni paso de build: HTML, CSS y JavaScript puros.

## Estructura

```
├── index.html        # Página principal
├── css/styles.css    # Estilos (variables de color en :root)
├── js/main.js        # Escena de tormenta, ilustraciones de proyectos, contadores
├── css/fonts.css     # Fuentes alojadas en el propio sitio
├── assets/fonts/     # Fuentes (woff2) y sus licencias OFL
├── assets/favicon.svg
└── .nojekyll         # Sirve los archivos tal cual en Pages
```

## Verla en local

Abre `index.html` en el navegador, o levanta un servidor:

```bash
python -m http.server 8000
# http://localhost:8000
```

## Publicar en GitHub Pages

1. Sube el repo a GitHub.
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Rama `main`, carpeta `/ (root)` → **Save**.
4. En un minuto estará en `https://<usuario>.github.io/<repo>/`.

## Personalizar

- **Colores**: variables de `:root` en `css/styles.css` (`--gold`, `--gold-2`, `--parch`, `--ember`…).
- **Escena del hero**: función `storm()` en `js/main.js` (colores del cielo, capas de nubes, frecuencia de rayos y del dragón).
- **Ilustraciones de proyectos**: objeto `ART` en `js/main.js`.
- **Proyectos y contacto**: secciones `#proyectos` y `#contacto` en `index.html`.

## Al publicar cambios

En `index.html`, el CSS, el JS y el favicon se enlazan con un número de versión (`styles.css?v=9`). Cuando cambies alguno de esos archivos, **sube el número** (`?v=10`, `?v=11`…) para que los visitantes no mezclen archivos nuevos con otros antiguos guardados en caché.

## Seguridad y privacidad

- **Sin terceros**: las fuentes se sirven desde `assets/fonts/`, así que la web no hace ninguna petición a Google ni a otros servicios (no se comparte la IP de los visitantes).
- **Content-Security-Policy** en `index.html`: el navegador solo acepta scripts, estilos, imágenes y fuentes del propio sitio. Si algún día añades un recurso externo (analítica, vídeos, fuentes…), tendrás que permitir su dominio en esa etiqueta.
- **Correo de contacto**: el enlace `mailto:` se monta con JavaScript a partir de `data-u` y `data-d` (en `index.html`) para que no aparezca en el HTML que leen los robots de spam.
