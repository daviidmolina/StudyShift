// Pruebas de js/datos.js. No modificar: si una falla, se corrige la app.
// Para verlas, abre pruebas.html con doble clic.

function iguales(real, esperado) {
  const a = JSON.stringify(real);
  const b = JSON.stringify(esperado);
  if (a !== b) throw new Error("esperaba " + b + " y he recibido " + a);
}

// Comprueba que la función rechaza los datos, explica el error y no cambia nada.
function rechaza(datos, accion) {
  const antes = JSON.stringify(datos);
  const resultado = accion();
  if (!resultado || resultado.ok !== false) throw new Error("tenía que devolver ok: false");
  if (typeof resultado.error !== "string" || resultado.error === "") throw new Error("falta el mensaje de error");
  if (JSON.stringify(datos) !== antes) throw new Error("ha cambiado los datos aunque había un error");
}

function acepta(resultado) {
  if (!resultado || resultado.ok !== true) {
    throw new Error("tenía que devolver ok: true" + (resultado && resultado.error ? " (error: " + resultado.error + ")" : ""));
  }
}

function datosDeEjemplo() {
  return {
    asignaturas: [
      { id: "a1", nombre: "Historia del Arte", color: "#2563eb" },
      { id: "a2", nombre: "Biología", color: "#16a34a" }
    ],
    actividades: [
      { id: "t1", nombre: "AEV2", asignaturaId: "a1", fechaEntrega: "2027-02-10", tipo: "AEV", importancia: "Alta", minutosEstimados: 240, progreso: 50 },
      { id: "t2", nombre: "AP4", asignaturaId: "a1", fechaEntrega: "2027-01-08", tipo: "AP", importancia: "Media", minutosEstimados: 120, progreso: 0 },
      { id: "t3", nombre: "AP1", asignaturaId: "a1", fechaEntrega: "2026-12-01", tipo: "AP", importancia: "Baja", minutosEstimados: 60, progreso: 100 }
    ]
  };
}

function camposDeActividad(cambios) {
  return Object.assign({
    nombre: "AP5", asignaturaId: "a2", fechaEntrega: "2027-01-20", tipo: "AP",
    importancia: "Media", minutosEstimados: 90, progreso: 0
  }, cambios);
}

const pruebas = {
  "Tarea 1": {
    "Sin nada guardado, empieza con las listas vacías": () => {
      localStorage.removeItem("studyshift");
      iguales(cargarDatos(), { asignaturas: [], actividades: [] });
    },
    "Lo que se guarda se vuelve a cargar igual": () => {
      guardarDatos(datosDeEjemplo());
      iguales(cargarDatos(), datosDeEjemplo());
    },
    "Si lo guardado está dañado, no se rompe": () => {
      localStorage.setItem("studyshift", "{esto no es JSON");
      iguales(cargarDatos(), { asignaturas: [], actividades: [] });
    },
    "Crea una asignatura y quita los espacios sobrantes": () => {
      const d = { asignaturas: [], actividades: [] };
      acepta(crearAsignatura(d, { nombre: "  Inglés  ", color: "#ff0000" }));
      iguales(d.asignaturas.length, 1);
      iguales(d.asignaturas[0].nombre, "Inglés");
      iguales(d.asignaturas[0].color, "#ff0000");
    },
    "Cada asignatura tiene un id distinto": () => {
      const d = { asignaturas: [], actividades: [] };
      for (let i = 0; i < 50; i++) acepta(crearAsignatura(d, { nombre: "Asignatura " + i, color: "#000000" }));
      if (!d.asignaturas.every(a => a.id)) throw new Error("hay asignaturas sin id");
      iguales(new Set(d.asignaturas.map(a => a.id)).size, 50);
    },
    "Rechaza un nombre vacío o solo con espacios": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => crearAsignatura(d, { nombre: "", color: "#000000" }));
      rechaza(d, () => crearAsignatura(d, { nombre: "   ", color: "#000000" }));
    },
    "Rechaza un nombre repetido aunque cambien las mayúsculas": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => crearAsignatura(d, { nombre: " historia del ARTE ", color: "#000000" }));
    },
    "Edita una asignatura sin cambiar su id": () => {
      const d = datosDeEjemplo();
      acepta(editarAsignatura(d, "a1", { nombre: "Arte", color: "#111111" }));
      iguales(d.asignaturas[0].id, "a1");
      iguales(d.asignaturas[0].nombre, "Arte");
      iguales(d.asignaturas[0].color, "#111111");
    },
    "Al editar puede conservar su nombre, pero no usar el de otra": () => {
      const d = datosDeEjemplo();
      acepta(editarAsignatura(d, "a1", { nombre: "Historia del Arte", color: "#222222" }));
      rechaza(d, () => editarAsignatura(d, "a1", { nombre: "biología", color: "#222222" }));
      rechaza(d, () => editarAsignatura(d, "a1", { nombre: " ", color: "#222222" }));
    },
    "Elimina una asignatura sin actividades": () => {
      const d = datosDeEjemplo();
      acepta(eliminarAsignatura(d, "a2"));
      iguales(d.asignaturas.map(a => a.id), ["a1"]);
    },
    "No elimina una asignatura que tiene actividades": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => eliminarAsignatura(d, "a1"));
    },
    "Avisa si la asignatura no existe": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => editarAsignatura(d, "no-existe", { nombre: "Otra", color: "#000000" }));
      rechaza(d, () => eliminarAsignatura(d, "no-existe"));
    }
  },

  "Tarea 3": {
    "Crea una actividad con todos sus campos": () => {
      const d = datosDeEjemplo();
      acepta(crearActividad(d, camposDeActividad({ nombre: " AP5 " })));
      const nueva = d.actividades.find(a => a.nombre === "AP5");
      if (!nueva || !nueva.id) throw new Error("no la encuentro o no tiene id");
      const campos = camposDeActividad();
      Object.keys(campos).forEach(clave => iguales(nueva[clave], campos[clave]));
    },
    "Rechaza una actividad sin nombre": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => crearActividad(d, camposDeActividad({ nombre: "  " })));
    },
    "Rechaza una asignatura que no existe": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => crearActividad(d, camposDeActividad({ asignaturaId: "no-existe" })));
    },
    "Rechaza fechas vacías, mal escritas o imposibles": () => {
      const d = datosDeEjemplo();
      ["", "20/01/2027", "2027-13-01", "2027-02-30"].forEach(fecha =>
        rechaza(d, () => crearActividad(d, camposDeActividad({ fechaEntrega: fecha }))));
    },
    "Admite una fecha pasada": () => {
      const d = datosDeEjemplo();
      acepta(crearActividad(d, camposDeActividad({ fechaEntrega: "2020-01-15" })));
    },
    "Rechaza un tipo o una importancia fuera de la lista": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => crearActividad(d, camposDeActividad({ tipo: "Fiesta" })));
      rechaza(d, () => crearActividad(d, camposDeActividad({ importancia: "Urgente" })));
    },
    "Rechaza tiempos que no sean minutos enteros mayores que 0": () => {
      const d = datosDeEjemplo();
      [0, -30, 1.5, NaN].forEach(minutos =>
        rechaza(d, () => crearActividad(d, camposDeActividad({ minutosEstimados: minutos }))));
    },
    "Rechaza un progreso fuera de 0 a 100": () => {
      const d = datosDeEjemplo();
      [-1, 101, NaN].forEach(progreso =>
        rechaza(d, () => crearActividad(d, camposDeActividad({ progreso: progreso }))));
    },
    "Edita una actividad sin cambiar su id": () => {
      const d = datosDeEjemplo();
      acepta(editarActividad(d, "t2", camposDeActividad({ nombre: "AP4 corregida", progreso: 100 })));
      const editada = d.actividades.find(a => a.id === "t2");
      iguales(editada.nombre, "AP4 corregida");
      iguales(editada.progreso, 100);
      iguales(d.actividades.length, 3);
    },
    "Al editar valida igual que al crear": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => editarActividad(d, "t2", camposDeActividad({ nombre: "" })));
      rechaza(d, () => editarActividad(d, "no-existe", camposDeActividad()));
    },
    "Elimina una actividad": () => {
      const d = datosDeEjemplo();
      acepta(eliminarActividad(d, "t2"));
      iguales(d.actividades.map(a => a.id), ["t1", "t3"]);
      rechaza(d, () => eliminarActividad(d, "no-existe"));
    },
    "Las pendientes salen por fecha y sin las terminadas": () => {
      const d = datosDeEjemplo();
      iguales(actividadesPendientes(d).map(a => a.id), ["t2", "t1"]);
      iguales(d.actividades.map(a => a.id), ["t1", "t2", "t3"]);
    },
    "Calcula los minutos que faltan": () => {
      iguales(minutosPendientes({ minutosEstimados: 240, progreso: 50 }), 120);
      iguales(minutosPendientes({ minutosEstimados: 60, progreso: 100 }), 0);
      iguales(minutosPendientes({ minutosEstimados: 50, progreso: 25 }), 38);
    },
    "Escribe el tiempo de forma legible": () => {
      iguales([0, 45, 120, 75].map(formatearMinutos), ["0 min", "45 min", "2 h", "1 h 15 min"]);
    }
  }
};

function pintarLinea(lista, texto, clase) {
  const linea = document.createElement("li");
  linea.textContent = texto;
  linea.className = clase;
  lista.appendChild(linea);
}

function ejecutarPruebas() {
  // Las pruebas usan localStorage: se guarda lo que haya y se devuelve al terminar.
  const copia = localStorage.getItem("studyshift");
  const zona = document.getElementById("resultados");

  for (const tarea in pruebas) {
    const lista = document.createElement("ul");
    let bien = 0;
    for (const nombre in pruebas[tarea]) {
      try {
        pruebas[tarea][nombre]();
        bien++;
        pintarLinea(lista, "✔ " + nombre, "bien");
      } catch (error) {
        const sinHacer = error instanceof ReferenceError;
        pintarLinea(lista, (sinHacer ? "○ " : "✘ ") + nombre + ": " + error.message, sinHacer ? "falta" : "mal");
      }
    }
    const titulo = document.createElement("h2");
    titulo.textContent = tarea + ": " + bien + " de " + Object.keys(pruebas[tarea]).length;
    zona.append(titulo, lista);
  }

  if (copia === null) localStorage.removeItem("studyshift");
  else localStorage.setItem("studyshift", copia);
}

ejecutarPruebas();
