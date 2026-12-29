# StudyShift

> Tu planificación académica adaptada al tiempo que realmente tienes.

Resumen del documento de visión y del backlog del proyecto.

**Estado (29/12/2026):** la primera versión está programada (PB-01, PB-02 y PB-03). El resto del backlog está por hacer.

## Qué problema resuelve

Quien estudia y trabaja tiene pocas horas y la información repartida entre el campus, el correo y el calendario. La fecha de entrega no basta para organizarse:

- Una entrega exige trabajo previo: leer, ver un webinar, hacer la actividad y revisarla.
- No todas las tareas pesan igual en la nota.
- Si cambia un turno o una tarea se alarga, hay que rehacer la semana a mano.

StudyShift responde a tres preguntas: **qué hago primero, cuándo puedo hacerlo y si tengo horas suficientes**.

Ejemplo: con 13 horas de tareas y 10 horas libres, avisa de que faltan 3 y propone priorizar lo más urgente y evaluable.

## Para quién

- **Principal:** estudiante de FP o universidad que trabaja.
- **Secundario:** estudiante con otras obligaciones (familia, deporte...).

## Qué lo diferencia

MyStudyLife centraliza la vida académica, Planea genera calendarios para la UNED y Motion coloca tareas en el calendario. StudyShift combina la disponibilidad real con las entregas concretas, su importancia, el trabajo previo que exigen y sus recursos.

## Límites de la primera versión

- Aplicación web, con los datos introducidos a mano.
- El plan es orientativo y el usuario puede cambiarlo.
- Fuera: registro con contraseña, conexión con Outlook, Google Calendar o el campus, lectura de correos, análisis con IA, app móvil nativa y funciones para profesores.

## Product Backlog

| ID | Nombre | Qué hace | Prioridad |
|---|---|---|---|
| PB-01 | Registrar asignaturas | Crear, editar y eliminar asignaturas | Alta |
| PB-02 | Registrar actividades | Crear, editar y eliminar actividades con asignatura, fecha, tipo, importancia, tiempo estimado y progreso | Alta |
| PB-03 | Consultar pendientes | Lista de actividades sin terminar, ordenadas por fecha de entrega | Alta |
| PB-04 | Registrar disponibilidad | Indicar trabajo, clases y franjas ocupadas para obtener las horas libres | Alta |
| PB-05 | Priorizar actividades | Ordenar según fecha límite, importancia y duración | Alta |
| PB-06 | Planificación semanal | Repartir las actividades en bloques dentro de las horas libres y verlas por semana | Alta |
| PB-07 | Dividir una actividad | Separar el tiempo en preparación, webinar, realización y revisión | Media |
| PB-08 | Ficha de recursos | Documentos, enlaces, webinars y acceso a la entrega de cada actividad | Media |
| PB-09 | Aviso de sobrecarga | Comparar horas necesarias y disponibles, y decir cuántas faltan | Media |
| PB-14 | Filtrar por asignatura | Filtrar la lista de pendientes | Media |
| PB-10 | Replanificar la semana | Repartir de nuevo lo pendiente si algo cambia | Media |
| PB-11 | Ajustar el plan a mano | Cambiar tiempos, prioridades y bloques | Media |
| PB-12 | Sincronizar calendarios | Outlook o Google Calendar, más adelante | Baja |
| PB-13 | Conectar con el campus | Recibir entregas de forma automática, más adelante | Baja |

**Primera versión:** PB-01, PB-02 y PB-03. **Después:** PB-04.

### Ideas añadidas el 23/12/2026

No están en el backlog original. Se harán después de la primera versión.

| ID | Nombre | Qué hace |
|---|---|---|
| PB-15 | Importar entregas del campus | Leer el archivo `.ics` que exporta el calendario del campus y crear las actividades, sin duplicarlas |
| PB-16 | Avisos a mano | Pegar el texto de un correo de un profesor y asociarlo a una asignatura o actividad |
| PB-17 | Avisos con IA local | Un modelo en el propio PC propone asignatura, fecha y qué ha cambiado. No se guarda nada sin que el usuario lo confirme |
| PB-18 | Avisos automáticos | Leer los avisos del centro que llegan por correo. Necesita servidor y permisos |
| PB-19 | Calendario | Sección de StudyShift que muestra las entregas por mes. Pedida el 29/12/2026 |

Los correos y calendarios reales no se guardan nunca en esta carpeta. Para pruebas y capturas se usan datos inventados.

## Definición de Hecho

1. Hace lo que indica su elemento del backlog.
2. Se ha probado con datos correctos, incorrectos y vacíos.
3. Se ha revisado de nuevo, a ser posible otro día.
4. Lo que ya estaba terminado sigue funcionando.

## Boceto

`docs/boceto.png` muestra dos pantallas:

- **Vista semanal:** menú (Inicio, Actividades, Disponibilidad), resumen con tres tarjetas (tiempo para estudiar, trabajo pendiente, estado de la semana), actividades pendientes y plan de lunes a viernes.
- **Ficha de actividad:** datos de la entrega, pasos con casillas y recursos.

El boceto enseña la aplicación completa. En la primera versión **no** se dibujan el tiempo para estudiar, el estado de la semana ni el plan semanal, porque dependen de PB-04 y PB-06.

## Decisiones técnicas (23/12/2026)

No venían en el documento de visión ni en el backlog. Se pueden cambiar.

- HTML, CSS y JavaScript, sin librerías. Datos en el navegador (`localStorage`).
- El menú de la primera versión es: Inicio, Actividades, Asignaturas.
- El tiempo se guarda en **minutos** (el boceto usa valores como 1 h 15 min).
- El progreso va de 0 a 100. Una actividad con 100 está terminada.
- Se admiten fechas pasadas, porque una entrega puede ir con retraso.

### Archivos

| Archivo | Para qué |
|---|---|
| `index.html` | La página |
| `css/estilos.css` | El aspecto |
| `js/datos.js` | Guardar, cargar y validar. No toca la pantalla |
| `js/calendario.js` | Leer un calendario `.ics`. De momento solo se usa en las pruebas |
| `js/importar.js` | Convertir lo que lee la extensión en asignaturas y actividades |
| `js/confirmar.js` | La pantalla «Campus», para elegir qué entregas se guardan |
| `js/mes.js` | Calcular los días de cada mes del calendario |
| `js/vista-calendario.js` | La pantalla «Calendario», la primera que se ve |
| `extension/` | La extensión de Chrome que lee el campus |
| `js/app.js` | El menú y la pantalla de asignaturas |
| `js/actividades.js` | La pantalla de actividades |
| `js/inicio.js` | La pantalla de inicio, con lo pendiente |
| `pruebas.html`, `js/pruebas.js` | Pruebas de `datos.js`. No se modifican |

### Datos

```js
const datos = {
  asignaturas: [
    { id: "a1", nombre: "Historia", color: "#2563eb" }
  ],
  actividades: [
    {
      id: "t1",
      nombre: "AP4",
      asignaturaId: "a1",
      fechaEntrega: "2027-01-08",  // AAAA-MM-DD
      tipo: "AP",                  // AP, AEV, Examen, Webinar u Otro
      importancia: "Media",        // Alta, Media o Baja
      minutosEstimados: 120,
      progreso: 0                  // de 0 a 100
    }
  ]
};
```

### Funciones de `js/datos.js`

Las que crean, editan o eliminan modifican el objeto `datos` que reciben. Devuelven `{ ok: true }` si ha ido bien, o `{ ok: false, error: "mensaje para el usuario" }` sin haber cambiado nada.

| Función | Qué hace |
|---|---|
| `cargarDatos()` | Lee `localStorage` (clave `studyshift`). Si no hay nada o está dañado, devuelve las dos listas vacías |
| `guardarDatos(datos)` | Guarda en `localStorage` |
| `crearAsignatura(datos, { nombre, color })` | El nombre es obligatorio, sin espacios sobrantes, y no se repite aunque cambien las mayúsculas |
| `editarAsignatura(datos, id, { nombre, color })` | Las mismas normas. Puede conservar su propio nombre |
| `eliminarAsignatura(datos, id)` | No permite eliminar una asignatura que tenga actividades |
| `crearActividad(datos, campos)` | Valida todos los campos: nombre, asignatura que exista, fecha real, tipo e importancia de la lista, minutos enteros mayores que 0 y progreso de 0 a 100 |
| `editarActividad(datos, id, campos)` | Las mismas normas. Recibe todos los campos |
| `eliminarActividad(datos, id)` | La elimina |
| `actividadesPendientes(datos)` | Lista nueva con las de progreso menor que 100, por fecha de entrega. No cambia el orden de `datos` |
| `minutosPendientes(actividad)` | Minutos que faltan según el progreso, redondeados |
| `formatearMinutos(minutos)` | `45` → `"45 min"`, `120` → `"2 h"`, `75` → `"1 h 15 min"` |
