# Proyecto HTML · Funciones y gráficas · 2º ESO

Proyecto listo para subir a GitHub y publicar con GitHub Pages.

## Qué incluye

- `index.html`: actividad principal.
- `assets/styles.css`: estilos.
- `js/app.js`: lógica de corrección, intentos, historial y envío por EmailJS.
- MathJax para mostrar fórmulas en LaTeX.
- Gráficas exactas dibujadas en SVG con JavaScript.
- Un ejemplo incrustado de GeoGebra.
- Corrección inmediata en pantalla.
- Múltiples intentos con cambio de nombre.
- Descarga local de resultados en JSON.

## Cómo subirlo a GitHub

1. Crea un repositorio nuevo en GitHub, por ejemplo `funciones-graficas-2eso`.
2. Sube todos los archivos de esta carpeta a la raíz del repositorio.
3. En GitHub entra en **Settings > Pages**.
4. En **Build and deployment**, elige:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` y carpeta `/root`
5. Guarda y espera a que GitHub Pages publique la web.

## Cómo configurar EmailJS

1. Crea una cuenta en EmailJS.
2. Añade un servicio de correo.
3. Crea una plantilla de email.
4. Sustituye en `index.html`:
   - `TU_PUBLIC_KEY`
5. Sustituye en `js/app.js`:
   - `TU_SERVICE_ID`
   - `TU_TEMPLATE_ID`

### Variables recomendadas para la plantilla

Usa estas variables dentro de tu plantilla de EmailJS:

- `{{student_name}}`
- `{{student_group}}`
- `{{attempt_number}}`
- `{{score_text}}`
- `{{percent}}`
- `{{date}}`
- `{{message}}`

## Personalización rápida

- Cambia los enunciados dentro de `index.html`.
- Cambia respuestas y explicaciones dentro de `js/app.js`.
- Puedes duplicar bloques `<div class="question">...</div>` para añadir más actividades.
- Si quieres quitar GeoGebra, elimina el bloque de la sección 7 y el script final en `index.html`.

## Nota didáctica

Las actividades están inspiradas en los contenidos habituales del tema de funciones y gráficas de 2º ESO: coordenadas cartesianas, concepto de función, representación gráfica, dominio, continuidad y crecimiento.
