# Tareas de la primera versión

Una cada vez y en orden. Al terminar cada una: comprobarla, entenderla y guardar un commit.

## Tarea 1. Datos de las asignaturas (PB-01)

Crear `js/datos.js` con `cargarDatos`, `guardarDatos`, `crearAsignatura`, `editarAsignatura` y `eliminarAsignatura`, tal como se describen en `docs/PROYECTO.md`. No crear ninguna pantalla.

**Hecha cuando:** en `pruebas.html` el bloque «Tarea 1» sale entero en verde.

## Tarea 2. Pantalla de asignaturas (PB-01)

Crear `index.html`, `css/estilos.css` y `js/app.js`. Cabecera con el nombre y menú: Inicio, Actividades, Asignaturas. Solo funciona Asignaturas: formulario (nombre y color), lista, editar y eliminar. Los errores se muestran junto al formulario, no con `alert`. Antes de eliminar, pedir confirmación.

**Hecha cuando:**
- Añado tres asignaturas, cierro el navegador, lo abro y siguen ahí.
- Un nombre vacío o repetido muestra un error y no se guarda.
- Se ve bien con la ventana estrecha, como en un móvil.

## Tarea 3. Datos de las actividades (PB-02 y PB-03)

Añadir a `js/datos.js` las funciones de actividades, `actividadesPendientes`, `minutosPendientes` y `formatearMinutos`.

**Hecha cuando:** los bloques «Tarea 1» y «Tarea 3» de `pruebas.html` salen enteros en verde.

## Tarea 4. Pantalla de actividades (PB-02)

Formulario con todos los campos y lista con editar y eliminar. El tiempo se pide en horas y minutos. Si no hay asignaturas, avisar y enlazar a esa pantalla.

**Hecha cuando:**
- Creo, edito y elimino una actividad, y los cambios siguen ahí al volver a abrir.
- Cada campo mal rellenado muestra su error.
- No puedo eliminar una asignatura que tenga actividades, y se me explica por qué.

## Tarea 5. Inicio con las pendientes (PB-03)

Tarjeta con el trabajo pendiente total y lista de actividades sin terminar: nombre, asignatura con su color, fecha, importancia y tiempo que falta. Marcar las atrasadas. Un botón para darlas por terminadas.

**Hecha cuando:** con tres actividades de fechas distintas salen en orden, y al terminar una desaparece de la lista y baja el total.

## Tarea 6. Repaso y publicación

Probar con textos muy largos, sin datos, solo con el teclado y en el móvil. Escribir el `README.md` con capturas y publicar en GitHub Pages.
