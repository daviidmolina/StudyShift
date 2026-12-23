# Reglas de StudyShift

Responde siempre en español, claro y breve. El autor está aprendiendo a programar y tiene que poder explicar cada línea.

## Antes de escribir código
- Lee `docs/PROYECTO.md` y la tarea que toque en `docs/TAREAS.md`.
- Haz solo esa tarea. Si ves algo más que mejorar, dilo al final y no lo toques.
- Explica en 3 o 4 líneas qué vas a hacer y en qué archivos.
- No uses la terminal para leer, buscar, crear o editar archivos: usa tus herramientas de archivos.

## Tecnología
- Solo HTML, CSS y JavaScript. Sin frameworks, sin librerías, sin npm y sin servidor.
- La app se abre con doble clic en `index.html`. Usa `<script src="...">` normal, no módulos (`import`/`export` no funcionan así).
- Los datos se guardan en `localStorage`, siempre a través de `js/datos.js`.

## Código
- Nombres de funciones y variables en español, sin tildes ni eñes.
- Funciones cortas. Comentarios solo donde haga falta explicar el porqué.
- `js/datos.js` no toca la pantalla: ni `document`, ni `alert`.
- Muestra los textos del usuario con `textContent`, nunca con `innerHTML`.
- Las fechas son texto `AAAA-MM-DD` y se comparan como texto. No las conviertas a `Date` para ordenarlas.

## Pruebas
- `js/pruebas.js` y `pruebas.html` son el examen. No los modifiques nunca. Si una prueba falla, corrige la app.
- Si crees que una prueba está mal, dilo y para.
- No digas que algo funciona si no se ha comprobado. Di qué tiene que abrir el autor para verlo.
