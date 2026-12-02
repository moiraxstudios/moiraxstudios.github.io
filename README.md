# Moirax Studios — Página web

Web estática con estética street pop de arte urbano japonés (pegatinas, graffiti, tramas de puntos, consola de doble pantalla) pensada para publicarse en **GitHub Pages**. Sin dependencias ni paso de build: HTML, CSS y JavaScript puros.

## Estructura

```
├── index.html        # Página principal
├── css/styles.css    # Estilos (variables de color en :root)
├── js/main.js        # Pegatinas con parallax, texto rotativo, consola interactiva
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

- **Colores**: cambia `--red`, `--yellow`, `--cyan` y `--lime` en `css/styles.css`.
- **Textos rotativos del hero**: array `words` en `js/main.js`.
- **Proyectos y contacto**: secciones `#proyectos` y `#contacto` en `index.html`.

## Al publicar cambios

En `index.html`, el CSS, el JS y el favicon se enlazan con un número de versión (`styles.css?v=3`). Cuando cambies alguno de esos archivos, **sube el número** (`?v=3`, `?v=4`…) para que los visitantes no mezclen archivos nuevos con otros antiguos guardados en caché.
