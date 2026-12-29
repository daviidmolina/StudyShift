// Estado
let paginaActual = "calendario";
let idEnEdicion = null;

// ---- Navegación ----

function cambiarPagina(nombre) {
  paginaActual = nombre;

  document.querySelectorAll(".pagina").forEach(function(sec) {
    sec.classList.remove("visible");
  });
  document.querySelectorAll("nav button").forEach(function(btn) {
    btn.classList.remove("activo");
  });

  document.getElementById(nombre).classList.add("visible");
  document.querySelector('nav button[data-pagina="' + nombre + '"]').classList.add("activo");

  if (nombre === "calendario") {
    mostrarCalendario();
  } else if (nombre === "inicio") {
    mostrarInicio();
  } else if (nombre === "asignaturas") {
    mostrarAsignaturas();
  } else if (nombre === "actividades") {
    cargarDesplegableAsignaturas();
    mostrarAvisoSinAsignaturas();
    mostrarActividades();limpiarFormulario();
  } else if (nombre === "campus") {
    document.getElementById("resultado-campus").textContent = "";
    document.getElementById("error-campus").textContent = "";
    mostrarCampus();
  }
}

// ---- Gestión de asignaturas ----

function mostrarError(mensaje) {
  document.getElementById("error-nombre").textContent = mensaje;
}

function mostrarAsignaturas() {
  const datos = cargarDatos();
  const lista = document.getElementById("lista-asignaturas");
  lista.innerHTML = "";

  datos.asignaturas.forEach(function(asig) {
    const li = document.createElement("li");

    const span = document.createElement("span");
    span.className = "muestra-color";
    span.style.background = asig.color;
    li.appendChild(span);

    const nombre = document.createElement("span");
    nombre.className = "nombre-asignatura";
    nombre.textContent = asig.nombre;
    li.appendChild(nombre);

    const divBotones = document.createElement("div");
    divBotones.className = "botones-lista";

    const btnEditar = document.createElement("button");
    btnEditar.className = "btn-editar";
    btnEditar.type = "button";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", function() { prepararEdicion(asig.id); });
    divBotones.appendChild(btnEditar);

    const btnEliminar = document.createElement("button");
    btnEliminar.className = "btn-eliminar";
    btnEliminar.type = "button";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", function() { confirmarEliminar(asig.id, asig.nombre); });
    divBotones.appendChild(btnEliminar);

    li.appendChild(divBotones);
    lista.appendChild(li);
  });
}

function prepararEdicion(id) {
  const datos = cargarDatos();
  const asig = datos.asignaturas.find(function(a) { return a.id === id; });
  if (!asig) return;

  idEnEdicion = id;
    mostrarError("");

  document.getElementById("nombre").value = asig.nombre;
  document.getElementById("color").value = asig.color;
  document.getElementById("nombre").focus();

  const btn = document.querySelector("#form-asignatura button[type='submit']");
  btn.textContent = "Guardar";
}

function volverAModoAnadir() {
  idEnEdicion = null;
  const btn = document.querySelector("#form-asignatura button[type='submit']");
  btn.textContent = "Añadir";
  document.getElementById("nombre").value = "";
  document.getElementById("color").value = "#2563eb";
  mostrarError("");
}

function confirmarEliminar(id, nombre) {
  if (!confirm("¿Eliminar " + nombre + "?")) return;

  const datos = cargarDatos();
  const resultado = eliminarAsignatura(datos, id);

  if (!resultado.ok) {
    mostrarError(resultado.error);
    return;
  }

  guardarDatos(datos);
  mostrarAsignaturas();

  // Si se eliminó la asignatura que se estaba editando, volver al modo Añadir
  if (idEnEdicion === id) {
    volverAModoAnadir();
  }
}

// ---- Inicialización ----

document.getElementById("form-asignatura").addEventListener("submit", function(e) {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value;
  const color = document.getElementById("color").value;

  if (idEnEdicion !== null) {
    // Modo edición
    const datos = cargarDatos();
    const resultado = editarAsignatura(datos, idEnEdicion, { nombre: nombre, color: color });

    if (!resultado.ok) {
      mostrarError(resultado.error);
      return;
    }

    guardarDatos(datos);
    mostrarAsignaturas();
    volverAModoAnadir();
  } else {
    // Modo añadir
    const datos = cargarDatos();
    const resultado = crearAsignatura(datos, { nombre: nombre, color: color });

    if (!resultado.ok) {
      mostrarError(resultado.error);
      return;
    }

    guardarDatos(datos);
    mostrarAsignaturas();
    volverAModoAnadir();
  }
});

document.addEventListener("DOMContentLoaded", function() {
  cambiarPagina(paginaActual);

  // Conectar botones del menú a cambiarPagina
  document.querySelectorAll("nav button").forEach(function(btn) {
    btn.addEventListener("click", function() {
      cambiarPagina(btn.getAttribute("data-pagina"));
    });
  });
});

