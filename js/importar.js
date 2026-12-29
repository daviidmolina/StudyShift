// Convierte lo que deja la extensión en asignaturas y actividades. No toca la pantalla.
//
// Cada actividad importada guarda en "campus" lo último que dijo el campus. Así se distingue
// lo que cambia el profesor de lo que corrige el usuario.

const COLORES = ["#2563eb", "#16a34a", "#dc2626", "#9333ea", "#ea580c", "#0891b2", "#be185d"];

function cargarCampus() {
  try {
    const campus = JSON.parse(localStorage.getItem("studyshift-campus"));
    if (campus && Array.isArray(campus.asignaturas) && Array.isArray(campus.entregas)) return campus;
  } catch (e) {
    // datos dañados
  }
  return { asignaturas: [], entregas: [] };
}

// "26/27 -1ABC-X-Biología" -> "Biología"
function limpiarNombreAsignatura(nombre) {
  return nombre.replace(/^\d\d\/\d\d ?-\w+-\w+- ?/, "").trim();
}

// La fecha ya va en su campo: "AEV3 - Entrega 20/01/2027" -> "AEV3"
function limpiarNombreEntrega(nombre) {
  const limpio = nombre
    .replace(/^Entrega /, "")
    .replace(/ - Entrega\b.*$/, "")
    .replace(/ - \d\d\/\d\d\/\d{4}$/, "")
    .trim();
  return limpio === "" ? nombre : limpio;
}

function buscarImportada(datos, entrega) {
  return datos.actividades.find(function(a) { return a.campus && a.campus.url === entrega.url; });
}

function haCambiado(actividad, entrega) {
  return actividad.campus.nombre !== entrega.nombre || actividad.campus.fechaEntrega !== entrega.fechaEntrega;
}

// Lista lo que habría que confirmar. "hoy" es una fecha AAAA-MM-DD.
function compararCampus(datos, campus, hoy) {
  const novedades = [];
  campus.entregas.forEach(function(entrega) {
    const actividad = buscarImportada(datos, entrega);
    if (!actividad) {
      // Las que ya están entregadas no hace falta traerlas.
      if (!entrega.entregada) {
        // Sin fecha, "" es menor que hoy: sale sin marcar, igual que las pasadas.
        novedades.push({ entrega: entrega, situacion: "nueva", marcada: entrega.fechaEntrega >= hoy });
      }
    } else if (entrega.entregada) {
      if (actividad.progreso < 100) novedades.push({ entrega: entrega, situacion: "entregada", marcada: true });
    } else if (haCambiado(actividad, entrega)) {
      novedades.push({ entrega: entrega, situacion: "cambiada", marcada: true });
    }
  });
  return novedades;
}

// Busca la asignatura por la dirección del campus o por el nombre. Si no está, la crea.
function prepararAsignatura(datos, asignaturaCampus) {
  const nombre = limpiarNombreAsignatura(asignaturaCampus.nombre);
  let asignatura = datos.asignaturas.find(function(a) { return a.campusUrl === asignaturaCampus.url; })
    || datos.asignaturas.find(function(a) { return a.nombre.toLowerCase() === nombre.toLowerCase(); });
  if (!asignatura) {
    const color = COLORES[datos.asignaturas.length % COLORES.length];
    const resultado = crearAsignatura(datos, { nombre: nombre, color: color });
    if (!resultado.ok) return resultado;
    asignatura = datos.asignaturas[datos.asignaturas.length - 1];
  }
  asignatura.campusUrl = asignaturaCampus.url;
  return { ok: true, id: asignatura.id };
}

function datosDelCampus(entrega) {
  return {
    url: entrega.url,
    nombre: entrega.nombre,
    fechaEntrega: entrega.fechaEntrega,
    documentoNombre: entrega.documentoNombre,
    documentoUrl: entrega.documentoUrl,
    tiempoEstimado: entrega.fraseTiempo === ""
  };
}

// "fechaElegida" es la que pone el usuario cuando el campus no trae ninguna.
function importarEntrega(datos, campus, entrega, fechaElegida) {
  const actividad = buscarImportada(datos, entrega);
  if (actividad) {
    actualizarImportada(actividad, entrega);
    return { ok: true };
  }
  const fecha = entrega.fechaEntrega || fechaElegida || "";
  // Se mira antes de crear la asignatura, para no dejar una vacía si la fecha está mal.
  const errorFecha = validarFecha(fecha);
  if (errorFecha) return { ok: false, error: errorFecha };
  const asignaturaCampus = campus.asignaturas.find(function(a) { return a.url === entrega.asignaturaUrl; });
  if (!asignaturaCampus) return { ok: false, error: "La entrega no tiene asignatura." };
  const asignatura = prepararAsignatura(datos, asignaturaCampus);
  if (!asignatura.ok) return asignatura;

  const resultado = crearActividad(datos, {
    nombre: limpiarNombreEntrega(entrega.nombre),
    asignaturaId: asignatura.id,
    fechaEntrega: fecha,
    tipo: entrega.tipo,
    importancia: entrega.tipo === "AEV" ? "Alta" : "Media",
    minutosEstimados: entrega.minutos,
    progreso: 0
  });
  if (resultado.ok) datos.actividades[datos.actividades.length - 1].campus = datosDelCampus(entrega);
  return resultado;
}

// Solo cambia lo que ha cambiado en el campus. El tiempo y la importancia no se tocan.
function actualizarImportada(actividad, entrega) {
  if (entrega.nombre !== actividad.campus.nombre) actividad.nombre = limpiarNombreEntrega(entrega.nombre);
  if (entrega.fechaEntrega !== "" && entrega.fechaEntrega !== actividad.campus.fechaEntrega) {
    actividad.fechaEntrega = entrega.fechaEntrega;
  }
  if (entrega.entregada) actividad.progreso = 100;
  actividad.campus = datosDelCampus(entrega);
}
