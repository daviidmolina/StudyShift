function cargarDatos() {
  const crudo = localStorage.getItem("studyshift");
  try {
    const datos = JSON.parse(crudo);
    if (datos && Array.isArray(datos.asignaturas) && Array.isArray(datos.actividades)) {
      return datos;
    }
  } catch (e) {
    // datos dañados
  }
  return { asignaturas: [], actividades: [] };
}

function guardarDatos(datos) {
  localStorage.setItem("studyshift", JSON.stringify(datos));
}

function crearAsignatura(datos, campos) {
  const nombre = (campos.nombre || "").trim();
  if (nombre === "") return { ok: false, error: "El nombre es obligatorio." };
  if (datos.asignaturas.some(a => a.nombre.toLowerCase() === nombre.toLowerCase())) {
    return { ok: false, error: "Ya existe una asignatura con ese nombre." };
  }
  datos.asignaturas.push({
    id: crypto.randomUUID(),
    nombre: nombre,
    color: campos.color || "#000000"
  });
  return { ok: true };
}

function editarAsignatura(datos, id, campos) {
  const asig = datos.asignaturas.find(a => a.id === id);
  if (!asig) return { ok: false, error: "Asignatura no encontrada." };
  const nombre = (campos.nombre || "").trim();
  if (nombre === "") return { ok: false, error: "El nombre es obligatorio." };
  if (datos.asignaturas.some(a => a.id !== id && a.nombre.toLowerCase() === nombre.toLowerCase())) {
    return { ok: false, error: "Ya existe otra asignatura con ese nombre." };
  }
  asig.nombre = nombre;
  asig.color = campos.color || asig.color;
  return { ok: true };
}

function eliminarAsignatura(datos, id) {
  const existe = datos.asignaturas.some(a => a.id === id);
  if (!existe) return { ok: false, error: "Asignatura no encontrada." };
  const tieneActividades = datos.actividades.some(a => a.asignaturaId === id);
  if (tieneActividades) {
    return { ok: false, error: "No se puede eliminar: tiene actividades asociadas." };
  }
  datos.asignaturas = datos.asignaturas.filter(a => a.id !== id);
  return { ok: true };
}

// ---- Tarea 3: funciones de actividades ----

const TIPOS_VALIDOS = ["AP", "AEV", "Examen", "Webinar", "Otro"];
const IMPORTANCIAS_VALIDAS = ["Alta", "Media", "Baja"];

function validarFecha(fecha) {
  if (fecha === "") return "Elige una fecha de entrega.";
  if (typeof fecha !== "string" || fecha.length !== 10) return "La fecha no tiene el formato AAAA-MM-DD.";
  const parte = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!parte) return "La fecha no tiene el formato AAAA-MM-DD.";
  const ano = +parte[1];
  const mes = +parte[2];
  const dia = +parte[3];
  const fechaObj = new Date(ano, mes - 1, dia);
  if (fechaObj.getFullYear() !== ano || fechaObj.getMonth() !== mes - 1 || fechaObj.getDate() !== dia) {
    return "La fecha no existe.";
  }
  return null;
}

function validarActividad(datos, actividad) {
  const nombre = (actividad.nombre || "").trim();
  if (nombre === "") return "El nombre es obligatorio.";
  const existeAsig = datos.asignaturas.some(a => a.id === actividad.asignaturaId);
  if (!existeAsig) return "La asignatura no existe.";
  const errorFecha = validarFecha(actividad.fechaEntrega);
  if (errorFecha) return errorFecha;
  if (!TIPOS_VALIDOS.includes(actividad.tipo)) return "El tipo no es válido.";
  if (!IMPORTANCIAS_VALIDAS.includes(actividad.importancia)) return "La importancia no es válida.";
  const min = actividad.minutosEstimados;
  if (typeof min !== "number" || !isFinite(min) || min !== Math.floor(min) || min <= 0) {
    return "Los minutos deben ser un número entero mayor que 0.";
  }
  const prog = actividad.progreso;
  if (typeof prog !== "number" || !isFinite(prog) || prog !== Math.floor(prog) || prog < 0 || prog > 100) {
    return "El progreso debe ser un número entero entre 0 y 100.";
  }
  return null;
}

function crearActividad(datos, campos) {
  const error = validarActividad(datos, campos);
  if (error) return { ok: false, error: error };
  datos.actividades.push({
    id: crypto.randomUUID(),
    nombre: campos.nombre.trim(),
    asignaturaId: campos.asignaturaId,
    fechaEntrega: campos.fechaEntrega,
    tipo: campos.tipo,
    importancia: campos.importancia,
    minutosEstimados: campos.minutosEstimados,
    progreso: campos.progreso
  });
  return { ok: true };
}

function editarActividad(datos, id, campos) {
  const act = datos.actividades.find(a => a.id === id);
  if (!act) return { ok: false, error: "Actividad no encontrada." };
  const error = validarActividad(datos, campos);
  if (error) return { ok: false, error: error };
  act.nombre = campos.nombre.trim();
  act.asignaturaId = campos.asignaturaId;
  act.fechaEntrega = campos.fechaEntrega;
  act.tipo = campos.tipo;
  act.importancia = campos.importancia;
  act.minutosEstimados = campos.minutosEstimados;
  act.progreso = campos.progreso;
  return { ok: true };
}

function eliminarActividad(datos, id) {
  const existe = datos.actividades.some(a => a.id === id);
  if (!existe) return { ok: false, error: "Actividad no encontrada." };
  datos.actividades = datos.actividades.filter(a => a.id !== id);
  return { ok: true };
}

function actividadesPendientes(datos) {
  const pendientes = datos.actividades.filter(a => a.progreso < 100);
  pendientes.sort((a, b) => (a.fechaEntrega < b.fechaEntrega ? -1 : a.fechaEntrega > b.fechaEntrega ? 1 : 0));
  return pendientes;
}

function minutosPendientes(actividad) {
  return Math.round(actividad.minutosEstimados * (1 - actividad.progreso / 100));
}

function formatearMinutos(minutos) {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return resto + " min";
  if (resto === 0) return horas + " h";
  return horas + " h " + resto + " min";
}
