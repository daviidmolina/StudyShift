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
