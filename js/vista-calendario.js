// Pantalla «Calendario»: un mes con las entregas y, debajo, el detalle del día elegido.

const NOMBRES_MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
  "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

let mesVisible = new Date();
let diaElegido = obtenerFechaHoyTexto();

function colorDeAsignatura(datos, actividad) {
  const asignatura = datos.asignaturas.find(function(a) { return a.id === actividad.asignaturaId; });
  return asignatura ? asignatura.color : "#6b7280";
}

function mostrarCalendario() {
  const datos = cargarDatos();
  const ano = mesVisible.getFullYear();
  const mes = mesVisible.getMonth();
  const cuadricula = document.getElementById("cuadricula");

  document.getElementById("titulo-mes").textContent = NOMBRES_MESES[mes] + " " + ano;
  cuadricula.textContent = "";
  diasDelCalendario(ano, mes).forEach(function(dia) {
    cuadricula.appendChild(crearDia(dia, datos));
  });
  mostrarDia(datos);
}

function crearDia(dia, datos) {
  const actividades = actividadesDelDia(datos, dia.fecha);
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "dia";
  boton.dataset.fecha = dia.fecha;
  if (!dia.delMes) boton.classList.add("otro-mes");
  if (dia.fecha === obtenerFechaHoyTexto()) boton.classList.add("dia-hoy");
  boton.setAttribute("aria-pressed", dia.fecha === diaElegido);
  // Lo que lee un lector de pantalla en lugar de los colores.
  boton.setAttribute("aria-label", escribirFecha(dia.fecha) + ", entregas: " + actividades.length);

  anadirTexto(boton, "span", "numero-dia", Number(dia.fecha.slice(8)));
  actividades.forEach(function(actividad) {
    const marca = anadirTexto(boton, "span", "marca", actividad.nombre);
    // La hoja de estilos usa este color de una forma en el ordenador y de otra en el móvil.
    marca.style.setProperty("--color", colorDeAsignatura(datos, actividad));
    if (actividad.progreso === 100) marca.classList.add("hecha");
  });
  boton.addEventListener("click", function() { elegirDia(dia.fecha); });
  return boton;
}

function elegirDia(fecha) {
  diaElegido = fecha;
  mostrarCalendario();
  // Al redibujar se pierde el foco: se devuelve al día para seguir con el teclado.
  document.querySelector('[data-fecha="' + fecha + '"]').focus();
}

function mostrarDia(datos) {
  const actividades = actividadesDelDia(datos, diaElegido);
  const lista = document.getElementById("lista-dia");
  document.getElementById("titulo-dia").textContent = escribirFecha(diaElegido);
  document.getElementById("dia-vacio").hidden = actividades.length > 0;
  lista.textContent = "";
  actividades.forEach(function(actividad) { lista.appendChild(crearDetalle(actividad, datos)); });
}

function crearDetalle(actividad, datos) {
  const li = document.createElement("li");
  li.className = "pendiente-item";
  li.style.borderLeft = "6px solid " + colorDeAsignatura(datos, actividad);
  anadirTexto(li, "span", "pendiente-nombre", actividad.nombre);
  const asignatura = datos.asignaturas.find(function(a) { return a.id === actividad.asignaturaId; });
  if (asignatura) anadirTexto(li, "span", "", asignatura.nombre);
  anadirEnlaceDocumento(li, actividad.campus);

  if (actividad.progreso === 100) {
    anadirTexto(li, "span", "", "Terminada");
    return li;
  }
  anadirTexto(li, "span", "", formatearMinutos(minutosPendientes(actividad)));
  const boton = anadirTexto(li, "button", "btn-terminar", "Terminada");
  boton.type = "button";
  boton.addEventListener("click", function() {
    terminarActividad(actividad.id);
    elegirDia(diaElegido);
  });
  return li;
}

function cambiarMes(cantidad) {
  // Siempre el día 1: sumar un mes al 31 de enero saltaría a marzo.
  mesVisible = new Date(mesVisible.getFullYear(), mesVisible.getMonth() + cantidad, 1);
  mostrarCalendario();
}

function irAHoy() {
  mesVisible = new Date();
  diaElegido = obtenerFechaHoyTexto();
  mostrarCalendario();
}

document.getElementById("mes-anterior").addEventListener("click", function() { cambiarMes(-1); });
document.getElementById("mes-siguiente").addEventListener("click", function() { cambiarMes(1); });
document.getElementById("mes-hoy").addEventListener("click", irAHoy);
