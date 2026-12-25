// Estado
let idActividadEnEdicion = null;

// ---- Funciones auxiliares ----

function mostrarErrorActividad(mensaje) {
  document.getElementById("error-actividad").textContent = mensaje;
}

// ---- Formulario ----

function cargarDesplegableAsignaturas() {
  const datos = cargarDatos();
  const select = document.getElementById("asignatura");
  select.innerHTML = "<option value=\"\">Selecciona una asignatura</option>";
  datos.asignaturas.forEach(function(asig) {
    const opcion = document.createElement("option");
    opcion.value = asig.id;
    opcion.textContent = asig.nombre;
    select.appendChild(opcion);
  });
}

function mostrarAvisoSinAsignaturas() {
  const datos = cargarDatos();
  if (datos.asignaturas.length === 0) {
    document.getElementById("form-actividades").style.display = "none";
    document.getElementById("aviso-sin-asignaturas").style.display = "flex";
  } else {
    document.getElementById("form-actividades").style.display = "";
    document.getElementById("aviso-sin-asignaturas").style.display = "none";
  }
}

function limpiarFormulario() {
  document.getElementById("nombre-actividad").value = "";
  document.getElementById("fecha-entrega").value = "";
  document.getElementById("tipo").value = "AP";
  document.getElementById("importancia").value = "Media";
  document.getElementById("horas").value = "";
  document.getElementById("minutos").value = "";
  document.getElementById("progreso").value = "0";
  document.getElementById("asignatura").value = "";
  mostrarErrorActividad("");
  const btn = document.querySelector("#form-actividades button[type='submit']");
  btn.textContent = "Añadir actividad";
  idActividadEnEdicion = null;
}

// ---- Lista ----

function mostrarActividades() {
  const datos = cargarDatos();
  const lista = document.getElementById("lista-actividades");
  lista.innerHTML = "";
  datos.actividades.forEach(function(act) {
    const li = document.createElement("li");
    li.className = "actividad-item";

    const spanNombre = document.createElement("span");
    spanNombre.textContent = act.nombre;
    li.appendChild(spanNombre);

    const muestraColor = document.createElement("span");
    muestraColor.className = "etiqueta-asignatura";
    const asig = datos.asignaturas.find(function(a) { return a.id === act.asignaturaId; });
    if (asig) {
      muestraColor.style.borderLeft = "6px solid " + asig.color;
      muestraColor.textContent = asig.nombre;
    }
    li.appendChild(muestraColor);

    const spanFecha = document.createElement("span");
    const partes = act.fechaEntrega.split("-");
    spanFecha.textContent = partes[2] + "/" + partes[1] + "/" + partes[0];
    li.appendChild(spanFecha);

    const spanTipo = document.createElement("span");
    spanTipo.textContent = act.tipo;
    li.appendChild(spanTipo);

    const spanImportancia = document.createElement("span");
    spanImportancia.textContent = act.importancia;
    li.appendChild(spanImportancia);

    const spanMinutos = document.createElement("span");
    spanMinutos.textContent = formatearMinutos(act.minutosEstimados);
    li.appendChild(spanMinutos);

    const spanProgreso = document.createElement("span");
    spanProgreso.textContent = act.progreso + "%";
    li.appendChild(spanProgreso);

    const divBotones = document.createElement("div");
    divBotones.className = "botones-lista";

    const btnEditar = document.createElement("button");
    btnEditar.className = "btn-editar";
    btnEditar.type = "button";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", function() { prepararEdicionActividad(act.id); });
    divBotones.appendChild(btnEditar);

    const btnEliminar = document.createElement("button");
    btnEliminar.className = "btn-eliminar";
    btnEliminar.type = "button";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", function() { confirmarEliminarActividad(act.id, act.nombre); });
    divBotones.appendChild(btnEliminar);

    li.appendChild(divBotones);
    lista.appendChild(li);
  });
}

// ---- Edición ----

function prepararEdicionActividad(id) {
  const datos = cargarDatos();
  const act = datos.actividades.find(function(a) { return a.id === id; });
  if (!act) return;

  idActividadEnEdicion = id;
  mostrarErrorActividad("");

  document.getElementById("nombre-actividad").value = act.nombre;
  document.getElementById("asignatura").value = act.asignaturaId;
  document.getElementById("fecha-entrega").value = act.fechaEntrega;
  document.getElementById("tipo").value = act.tipo;
  document.getElementById("importancia").value = act.importancia;

  const horas = Math.floor(act.minutosEstimados / 60);
  const minutos = act.minutosEstimados % 60;
  document.getElementById("horas").value = horas === 0 ? "" : horas;
  document.getElementById("minutos").value = minutos;
  document.getElementById("progreso").value = act.progreso;

  document.getElementById("nombre-actividad").focus();

  const btn = document.querySelector("#form-actividades button[type='submit']");
  btn.textContent = "Guardar";
}

// ---- Eliminar ----

function confirmarEliminarActividad(id, nombre) {
  if (!confirm("¿Eliminar " + nombre + "?")) return;

  const datos = cargarDatos();
  const resultado = eliminarActividad(datos, id);

  if (!resultado.ok) {
    mostrarErrorActividad(resultado.error);
    return;
  }

  guardarDatos(datos);
  mostrarActividades();

  if (idActividadEnEdicion === id) {
    limpiarFormulario();
  }
}

// ---- Submit ----

function enviarFormulario(e) {
  e.preventDefault();

  const nombre = document.getElementById("nombre-actividad").value;
  const asignaturaId = document.getElementById("asignatura").value;
  const fechaEntrega = document.getElementById("fecha-entrega").value;
  const tipo = document.getElementById("tipo").value;
  const importancia = document.getElementById("importancia").value;
  const horas = parseInt(document.getElementById("horas").value, 10) || 0;
  const minutos = parseInt(document.getElementById("minutos").value, 10) || 0;
  const minutosEstimados = horas * 60 + minutos;
  const progreso = parseInt(document.getElementById("progreso").value, 10);

  const campos = {
    nombre: nombre,
    asignaturaId: asignaturaId,
    fechaEntrega: fechaEntrega,
    tipo: tipo,
    importancia: importancia,
    minutosEstimados: minutosEstimados,
    progreso: progreso
  };

  const datos = cargarDatos();

  if (idActividadEnEdicion !== null) {
    const resultado = editarActividad(datos, idActividadEnEdicion, campos);
    if (!resultado.ok) {
      mostrarErrorActividad(resultado.error);
      return;
    }
  } else {
    const resultado = crearActividad(datos, campos);
    if (!resultado.ok) {
      mostrarErrorActividad(resultado.error);
      return;
    }
  }

  guardarDatos(datos);
  mostrarActividades();
  limpiarFormulario();
}

// ---- Inicialización ----

document.getElementById("form-actividades").addEventListener("submit", function(e) {
  enviarFormulario(e);
});

document.getElementById("asignatura").addEventListener("change", function() {
  if (this.value !== "") {
    document.getElementById("aviso-sin-asignaturas").style.display = "none";
  }
});

document.addEventListener("DOMContentLoaded", function() {
  cargarDesplegableAsignaturas();
  mostrarAvisoSinAsignaturas();
  mostrarActividades();

  document.getElementById("btn-ir-asignaturas").addEventListener("click", function() {
    cambiarPagina("asignaturas");
  });
});
