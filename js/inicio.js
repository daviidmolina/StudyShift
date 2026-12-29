// ---- Inicio ----

function obtenerFechaHoyTexto() {
  const hoy = new Date();
  const ano = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return ano + "-" + mes + "-" + dia;
}

function mostrarInicio() {
  const datos = cargarDatos();
  const pendientes = actividadesPendientes(datos);
  const hoyTexto = obtenerFechaHoyTexto();
  const tarjeta = document.getElementById("resumen-pendientes");
  const lista = document.getElementById("lista-pendientes");
  const sinPendientes = document.getElementById("sin-pendientes");

  tarjeta.style.display = "none";
  lista.style.display = "none";
  lista.innerHTML = "";
  sinPendientes.style.display = "none";

  if (pendientes.length === 0) {
    sinPendientes.style.display = "block";
    return;
  }

  let minutosTotal = 0;
  pendientes.forEach(function(act) {
    minutosTotal += minutosPendientes(act);
  });

  // Tarjeta resumen
  tarjeta.style.display = "block";
  document.getElementById("minutos-total").textContent = formatearMinutos(minutosTotal);
  document.getElementById("cantidad-pendientes").textContent = pendientes.length;

  // Lista de pendientes
  lista.style.display = "block";

  pendientes.forEach(function(act) {
    const li = document.createElement("li");
    li.className = "pendiente-item";

    // Nombre de la actividad
    const spanNombre = document.createElement("span");
    spanNombre.className = "pendiente-nombre";
    spanNombre.textContent = act.nombre;
    li.appendChild(spanNombre);

    // Etiqueta de asignatura con color
    const muestraColor = document.createElement("span");
    muestraColor.className = "etiqueta-asignatura";
    const asig = datos.asignaturas.find(function(a) { return a.id === act.asignaturaId; });
    if (asig) {
      muestraColor.style.borderLeft = "6px solid " + asig.color;
      muestraColor.textContent = asig.nombre;
    }
    li.appendChild(muestraColor);

    // Fecha formateada DD/MM/AAAA
    const spanFecha = document.createElement("span");
    const partes = act.fechaEntrega.split("-");
    spanFecha.textContent = partes[2] + "/" + partes[1] + "/" + partes[0];
    li.appendChild(spanFecha);

    // Fecha hoy o atrasada
    if (act.fechaEntrega < hoyTexto) {
      const badge = document.createElement("span");
      badge.className = "badge atrasada";
      badge.textContent = "Atrasada";
      li.appendChild(badge);
    } else if (act.fechaEntrega === hoyTexto) {
      const badge = document.createElement("span");
      badge.className = "badge hoy";
      badge.textContent = "Hoy";
      li.appendChild(badge);
    }

    // Importancia
    const spanImportancia = document.createElement("span");
    spanImportancia.textContent = act.importancia;
    li.appendChild(spanImportancia);

    // Tiempo restante
    const spanMinutos = document.createElement("span");
    spanMinutos.textContent = formatearMinutos(minutosPendientes(act));
    li.appendChild(spanMinutos);

    // Enlace al enunciado, si la actividad viene del campus
    anadirEnlaceDocumento(li, act.campus);

    // Botón Terminada
    const btnTerminar = document.createElement("button");
    btnTerminar.type = "button";
    btnTerminar.className = "btn-terminar";
    btnTerminar.textContent = "Terminada";
    btnTerminar.addEventListener("click", function() {
      terminarActividad(act.id);
    });
    li.appendChild(btnTerminar);

    lista.appendChild(li);
  });
}

function terminarActividad(id) {
  const datos = cargarDatos();
  const act = datos.actividades.find(function(a) { return a.id === id; });
  if (!act) return;

  const resultado = editarActividad(datos, id, {
    nombre: act.nombre,
    asignaturaId: act.asignaturaId,
    fechaEntrega: act.fechaEntrega,
    tipo: act.tipo,
    importancia: act.importancia,
    minutosEstimados: act.minutosEstimados,
    progreso: 100
  });

  if (resultado.ok) {
    guardarDatos(datos);
    mostrarInicio();
    const siguiente = document.querySelector(".btn-terminar") || document.getElementById("btn-ir-actividades");
    siguiente.focus();
  }
}

// ---- Inicialización ----

document.addEventListener("DOMContentLoaded", function() {
  document.getElementById("btn-ir-actividades").addEventListener("click", function() {
    cambiarPagina("actividades");
  });
});