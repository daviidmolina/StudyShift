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

# Importar el calendario del campus (PB-15)

El usuario exporta el `.ics` del campus y lo suelta en la app. Los calendarios reales no se guardan en esta carpeta: las pruebas usan datos inventados.

## Tarea 7. Leer el archivo

Crear `js/calendario.js` con `leerCalendario(texto)`. Devuelve `{ ok: true, entregas }`, con `uid`, `nombre`, `curso`, `fechaEntrega` y `tipo` de cada una, o `{ ok: false, error }`. Sin pantalla.

**Hecha cuando:** en `pruebas.html` el bloque «Tarea 7» sale entero en verde.

Queda como alternativa a la extensión, por ejemplo para el móvil. De momento no se sigue por aquí.

# Conectar con el campus (PB-13)

Una extensión de Chrome, en la carpeta `extension`, lee el campus con la sesión del usuario y pasa las entregas a StudyShift. Solo lee: no entrega ni cambia nada. Los datos y documentos reales no se guardan en esta carpeta.

## Tarea 8. Leer todas las asignaturas

Cada asignatura se añade una sola vez. Un botón las actualiza todas y recoge de cada entrega la fecha de cierre, si está entregada, su PDF y el tiempo estimado. Si el PDF no dice el tiempo, propone 2 h para una AP y 3 h para una AEV, marcado como estimado.

**Hecha cuando:** añado mis asignaturas, pulso «Actualizar todas» y las fechas, los PDF y los tiempos coinciden con el campus.

## Tarea 9. Pasar las entregas a StudyShift

Al abrir la web publicada en el mismo Chrome, `extension/puente.js` le deja las entregas en `localStorage` (clave `studyshift-campus`). `js/importar.js` las convierte en actividades. Al repetir no duplica, actualiza el nombre y la fecha si cambian en el campus, y respeta lo que el usuario haya corregido. Las entregadas no se importan; si ya estaban, pasan a terminadas.

**Hecha cuando:** en `pruebas.html` el bloque «Tarea 9» sale entero en verde.

## Tarea 10. Confirmar lo que entra

Pantalla con lo nuevo y lo que ha cambiado, con una casilla por entrega. Las pasadas y las que no tienen fecha salen sin marcar; a estas últimas hay que ponerles una. Nada se guarda hasta confirmar.

**Hecha cuando:** importo mis entregas, repito y no hay nada duplicado.

# El calendario, centro de la app (PB-19)

Decidido el 29/12/2026: trabajar sobre un calendario, como el del campus, e ir sumándole funciones. Va antes que la disponibilidad (PB-04), que después se dibujará encima.

## Tarea 11. Calendario por meses

Es la primera pantalla que se abre. Cada día enseña sus entregas con el color de la asignatura. Al pulsar un día salen debajo sus entregas, con el enunciado, el tiempo que falta y el botón «Terminada». Se puede cambiar de mes y volver a hoy. En el móvil, cada entrega es una raya de color. La pantalla «Inicio» pasa a llamarse «Pendientes».

**Hecha cuando:** en `pruebas.html` el bloque «Tarea 11» sale entero en verde y mis entregas importadas aparecen en su día.

# Más adelante

- **Foros con fecha.** La extensión solo lee entregas. En el calendario hay foros que también vencen.
- **Conexión directa con Moodle.** Solo si el centro la permite. Necesita un servidor.
