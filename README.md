# StudyShift

> Tu planificación académica adaptada al tiempo que realmente tienes.

**Pruébala:** https://daviidmolina.github.io/StudyShift/

## Qué problema resuelve

Quien estudia y trabaja tiene pocas horas y la información repartida entre el campus, el correo y el calendario. El objetivo de StudyShift es responder a tres preguntas: **qué hago primero, cuándo puedo hacerlo y si tengo horas suficientes**.

## Qué hace ahora

- **Asignaturas:** crear, editar y eliminar asignaturas con nombre y color.
- **Actividades:** crear, editar y eliminar actividades con asignatura, fecha de entrega, tipo, importancia, tiempo estimado y progreso.
- **Campus:** importar las entregas del campus virtual (Moodle) con una extensión de Chrome, con su fecha, su enunciado y el tiempo estimado. Se elige qué guardar y no se duplica nada.
- **Calendario:** las entregas de cada mes en su día, con el color de su asignatura.
- **Pendientes:** lista de actividades pendientes ordenadas por fecha, con el tiempo que falta y un botón para marcarlas como terminadas.

## Capturas

Las asignaturas y las entregas son inventadas.

### Calendario

![Calendario](docs/capturas/calendario.png)

### Pendientes

![Pendientes](docs/capturas/inicio.png)

### Actividades

![Actividades](docs/capturas/actividades.png)

### Vista móvil

![Vista móvil](docs/capturas/movil.png)

## Cómo abrirla

En la [web](https://daviidmolina.github.io/StudyShift/), o descarga el proyecto y haz doble clic en `index.html`. Los datos se guardan en `localStorage` de ese navegador: si cierras y vuelves a abrir, siguen ahí. StudyShift no los envía a ningún sitio.

### La extensión

1. En `chrome://extensions`, activa el **Modo de desarrollador** y carga la carpeta `extension`.
2. Abre cada asignatura en el campus y añádela desde el icono de la extensión.
3. En **Ver mis entregas**, pulsa **Actualizar todas** y después **Abrir StudyShift**.
4. En la pantalla **Campus**, elige qué entregas quieres guardar.

Usa la sesión que ya tienes abierta y solo lee.

## Tecnología

HTML, CSS y JavaScript, sin servidores. La web no usa librerías; la extensión usa pdf.js para leer los PDF. Los datos se guardan con `localStorage`.

## Pruebas

Abre `pruebas.html` para ejecutar el conjunto de pruebas.

## Próximos pasos

- Disponibilidad de horas libres (PB-04)
- Priorizar actividades (PB-05)
- Planificación semanal (PB-06)

Todavía no están hechos.

## Autoría

StudyShift es una idea de [daviidmolina](https://github.com/daviidmolina), que dirige el proyecto: decide qué hace la aplicación, cómo se usa y qué se construye en cada paso, prueba cada versión con su propio día a día y ha participado en el código con arreglos hechos a mano.

El código se ha escrito con ayuda de inteligencia artificial, siguiendo esas decisiones: la primera versión con un modelo local (Qwen) y, después, con Claude.
