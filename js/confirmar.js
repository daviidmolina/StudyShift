// Pantalla «Campus»: enseña lo que ha leído la extensión y guarda solo lo que se marca.

const TEXTOS_SITUACION = { nueva: "Nueva", cambiada: "Cambia la fecha o el nombre", entregada: "Ya entregada" };

// Fechas que escribe el usuario en las entregas que no traen ninguna. La clave es la url.
let fechasElegidas = {};

function escribirFecha(fecha) {
  return fecha === "" ? "sin fecha" : fecha.split("-").reverse().join("/");
}

function anadirTexto(padre, etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  padre.appendChild(elemento);
  return elemento;
}

// Crea el enlace al documento, o nada si no hay una dirección web normal.
function anadirEnlaceDocumento(padre, documento) {
  if (!documento || !documento.documentoUrl || !documento.documentoUrl.startsWith("https://")) return;
  const enlace = anadirTexto(padre, "a", "enlace-documento", "Ver enunciado");
  enlace.href = documento.documentoUrl;
  enlace.target = "_blank";
  enlace.rel = "noopener";
}

function mostrarCampus() {
  const campus = cargarCampus();
  const novedades = compararCampus(cargarDatos(), campus, obtenerFechaHoyTexto());
  const marcadas = novedades.filter(function(n) { return n.marcada; });
  const sinMarcar = novedades.filter(function(n) { return !n.marcada; });
  const hayDatos = campus.asignaturas.length > 0;

  document.getElementById("campus-sin-datos").hidden = hayDatos;
  document.getElementById("campus-al-dia").hidden = !hayDatos || novedades.length > 0;
  document.getElementById("form-campus").hidden = novedades.length === 0;
  pintarNovedades("campus-marcadas", marcadas, campus);
  pintarNovedades("campus-sin-marcar", sinMarcar, campus);
  contarMarcadas();
}

// Cada lista está dentro de un bloque con su título. Sin entregas, se esconde el bloque.
function pintarNovedades(id, novedades, campus) {
  const lista = document.getElementById(id);
  lista.textContent = "";
  lista.parentElement.hidden = novedades.length === 0;
  const ordenadas = novedades.slice().sort(function(a, b) {
    return a.entrega.fechaEntrega.localeCompare(b.entrega.fechaEntrega);
  });
  ordenadas.forEach(function(novedad) { lista.appendChild(crearNovedad(novedad, campus)); });
}

function crearNovedad(novedad, campus) {
  const entrega = novedad.entrega;
  const li = document.createElement("li");
  li.className = "novedad-item";

  // La casilla va dentro de la etiqueta: así también se marca al pulsar el nombre.
  const etiqueta = document.createElement("label");
  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.value = entrega.url;
  casilla.checked = novedad.marcada;
  etiqueta.appendChild(casilla);
  anadirTexto(etiqueta, "span", "pendiente-nombre", limpiarNombreEntrega(entrega.nombre));
  li.appendChild(etiqueta);

  const asignatura = campus.asignaturas.find(function(a) { return a.url === entrega.asignaturaUrl; });
  if (asignatura) anadirTexto(li, "span", "etiqueta-campus", limpiarNombreAsignatura(asignatura.nombre));
  anadirTexto(li, "span", "", TEXTOS_SITUACION[novedad.situacion]);
  if (entrega.fechaEntrega !== "") {
    anadirTexto(li, "span", "", escribirFecha(entrega.fechaEntrega));
  } else if (novedad.situacion === "nueva") {
    li.appendChild(crearCampoFecha(entrega, casilla));
  }
  if (novedad.situacion === "nueva") {
    const estimado = entrega.fraseTiempo === "" ? " (estimado)" : "";
    anadirTexto(li, "span", "", formatearMinutos(entrega.minutos) + estimado);
  }
  anadirEnlaceDocumento(li, entrega);
  return li;
}

function crearCampoFecha(entrega, casilla) {
  const campo = document.createElement("input");
  campo.type = "date";
  campo.setAttribute("aria-label", "Fecha para " + entrega.nombre);
  campo.value = fechasElegidas[entrega.url] || "";
  // Quien pone una fecha es porque quiere la entrega: se marca sola.
  campo.addEventListener("change", function() {
    fechasElegidas[entrega.url] = campo.value;
    casilla.checked = campo.value !== "";
    contarMarcadas();
  });
  return campo;
}

function casillasMarcadas() {
  return Array.from(document.querySelectorAll("#form-campus input[type='checkbox']:checked"));
}

function contarMarcadas() {
  const cantidad = casillasMarcadas().length;
  const boton = document.getElementById("btn-importar");
  boton.textContent = "Importar marcadas (" + cantidad + ")";
  boton.disabled = cantidad === 0;
}

function importarMarcadas() {
  const campus = cargarCampus();
  const datos = cargarDatos();
  const errores = [];
  let guardadas = 0;

  casillasMarcadas().forEach(function(casilla) {
    const entrega = campus.entregas.find(function(e) { return e.url === casilla.value; });
    if (!entrega) return;
    const resultado = importarEntrega(datos, campus, entrega, fechasElegidas[entrega.url]);
    if (resultado.ok) guardadas++;
    else errores.push(limpiarNombreEntrega(entrega.nombre) + ": " + resultado.error);
  });

  guardarDatos(datos);
  mostrarCampus();
  document.getElementById("resultado-campus").textContent = "Guardadas: " + guardadas + ".";
  document.getElementById("error-campus").textContent = errores.join(" ");
}

document.getElementById("form-campus").addEventListener("submit", function(e) {
  e.preventDefault();
  importarMarcadas();
});

document.getElementById("form-campus").addEventListener("change", contarMarcadas);
