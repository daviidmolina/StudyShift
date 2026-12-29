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

// Calendario inventado con el mismo formato que exporta Moodle.
function calendarioDeEjemplo(lineasDelEvento) {
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT"]
    .concat(lineasDelEvento, ["END:VEVENT", "END:VCALENDAR", ""]).join("\r\n");
}

function entregaDeEjemplo(resumen, inicio) {
  const texto = calendarioDeEjemplo(["UID:1@campus.example", "SUMMARY:" + resumen, "DTSTART:" + inicio, "CATEGORIES:2026_1ABC_X_HIST"]);
  const resultado = leerCalendario(texto);
  acepta(resultado);
  return resultado.entregas[0];
}

// Lo que deja la extensión, con datos inventados.
function entregaDelCampus(cambios) {
  return Object.assign({
    url: "https://campus.example/e1", nombre: "AEV3 - Entrega 20/01/2027", asignaturaUrl: "https://campus.example/c1",
    fechaEntrega: "2027-01-20", tipo: "AEV", entregada: false, minutos: 240, fraseTiempo: "duración de 4 horas",
    documentoNombre: "AEV3 Guion", documentoUrl: "https://campus.example/pdf"
  }, cambios);
}

function campusDeEjemplo(entregas) {
  return {
    asignaturas: [{ url: "https://campus.example/c1", nombre: "26/27 -1ABC-X-Historia del arte" }],
    entregas: entregas
  };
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
  },

  "Tarea 7": {
    "Lee una entrega con todos sus datos": () => {
      iguales(entregaDeEjemplo("Vencimiento de AP4 - Resumen", "20270115T225900Z"), {
        uid: "1@campus.example", nombre: "AP4 - Resumen", curso: "2026_1ABC_X_HIST",
        fechaEntrega: "2027-01-15", tipo: "AP"
      });
    },
    "Pasa la hora UTC a la de Madrid, aunque cambie el día": () => {
      iguales(entregaDeEjemplo("AP1", "20270115T233000Z").fechaEntrega, "2027-01-16");
      iguales(entregaDeEjemplo("AP1", "20270615T215900Z").fechaEntrega, "2027-06-15");
      iguales(entregaDeEjemplo("AP1", "20270615T223000Z").fechaEntrega, "2027-06-16");
    },
    "Une las líneas partidas y quita las barras": () => {
      iguales(entregaDeEjemplo("Vencimiento de AP2. Mapas\\, rí\r\n os y la\r\n\tgos", "20270115T225900Z").nombre, "AP2. Mapas, ríos y lagos");
    },
    "Deduce el tipo por el nombre": () => {
      const tipo = resumen => entregaDeEjemplo(resumen, "20270115T225900Z").tipo;
      iguales(["Vencimiento de AEV2 - Entrega", "Vencimiento de Tarea 9 / AP9. Tablas", "Examen final", "Webinar 3", "Foro de dudas pendiente"].map(tipo),
        ["AEV", "AP", "Examen", "Webinar", "Otro"]);
    },
    "Quita el «pendiente» que Moodle añade a los foros": () => {
      iguales(entregaDeEjemplo("Foro de dudas pendiente", "20270115T225900Z").nombre, "Foro de dudas");
    },
    "Admite un evento sin asignatura y una fecha sin hora": () => {
      const texto = calendarioDeEjemplo(["UID:2@campus.example", "SUMMARY:Festivo", "DTSTART;VALUE=DATE:20270319"]);
      const entrega = leerCalendario(texto).entregas[0];
      iguales([entrega.curso, entrega.fechaEntrega], ["", "2027-03-19"]);
    },
    "Un calendario sin eventos da una lista vacía": () => {
      iguales(leerCalendario("BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n"), { ok: true, entregas: [] });
    },
    "Rechaza un archivo vacío o que no es un calendario": () => {
      const d = datosDeEjemplo();
      rechaza(d, () => leerCalendario(""));
      rechaza(d, () => leerCalendario("Hola"));
    }
  },

  "Tarea 9": {
    "Sin datos de la extensión, o si están dañados, no se rompe": () => {
      const copia = localStorage.getItem("studyshift-campus");
      try {
        localStorage.removeItem("studyshift-campus");
        iguales(cargarCampus(), { asignaturas: [], entregas: [] });
        localStorage.setItem("studyshift-campus", "{esto no es JSON");
        iguales(cargarCampus(), { asignaturas: [], entregas: [] });
      } finally {
        if (copia === null) localStorage.removeItem("studyshift-campus");
        else localStorage.setItem("studyshift-campus", copia);
      }
    },
    "Marca las futuras y deja sin marcar las pasadas y las que no tienen fecha": () => {
      const campus = campusDeEjemplo([
        entregaDelCampus({ url: "e1", fechaEntrega: "2027-01-20" }),
        entregaDelCampus({ url: "e2", fechaEntrega: "2026-12-01" }),
        entregaDelCampus({ url: "e3", fechaEntrega: "" }),
        entregaDelCampus({ url: "e4", entregada: true })
      ]);
      const novedades = compararCampus(datosDeEjemplo(), campus, "2027-01-01");
      iguales(novedades.map(n => [n.entrega.url, n.situacion, n.marcada]),
        [["e1", "nueva", true], ["e2", "nueva", false], ["e3", "nueva", false]]);
    },
    "Crea la actividad con los datos del campus": () => {
      const d = datosDeEjemplo();
      const entrega = entregaDelCampus();
      acepta(importarEntrega(d, campusDeEjemplo([entrega]), entrega));
      const nueva = d.actividades[3];
      iguales([nueva.nombre, nueva.fechaEntrega, nueva.tipo, nueva.importancia, nueva.minutosEstimados, nueva.progreso],
        ["AEV3", "2027-01-20", "AEV", "Alta", 240, 0]);
      iguales([nueva.campus.documentoUrl, nueva.campus.tiempoEstimado], ["https://campus.example/pdf", false]);
    },
    "Usa la asignatura que ya existe aunque cambien las mayúsculas": () => {
      const d = datosDeEjemplo();
      const entrega = entregaDelCampus();
      acepta(importarEntrega(d, campusDeEjemplo([entrega]), entrega));
      iguales([d.asignaturas.length, d.actividades[3].asignaturaId], [2, "a1"]);
    },
    "Crea la asignatura una sola vez y la reconoce aunque se le cambie el nombre": () => {
      const d = { asignaturas: [], actividades: [] };
      const e1 = entregaDelCampus({ url: "e1" });
      const e2 = entregaDelCampus({ url: "e2" });
      const campus = campusDeEjemplo([e1, e2]);
      acepta(importarEntrega(d, campus, e1));
      iguales(d.asignaturas[0].nombre, "Historia del arte");
      acepta(editarAsignatura(d, d.asignaturas[0].id, { nombre: "Arte", color: "#111111" }));
      acepta(importarEntrega(d, campus, e2));
      iguales([d.asignaturas.length, d.actividades.length], [1, 2]);
    },
    "Al repetir no duplica ni propone nada": () => {
      const d = datosDeEjemplo();
      const entrega = entregaDelCampus();
      const campus = campusDeEjemplo([entrega]);
      acepta(importarEntrega(d, campus, entrega));
      acepta(importarEntrega(d, campus, entrega));
      iguales(d.actividades.length, 4);
      iguales(compararCampus(d, campus, "2027-01-01"), []);
    },
    "Si cambia la fecha en el campus, la actualiza y respeta lo corregido": () => {
      const d = datosDeEjemplo();
      const antes = entregaDelCampus();
      acepta(importarEntrega(d, campusDeEjemplo([antes]), antes));
      const id = d.actividades[3].id;
      acepta(editarActividad(d, id, camposDeActividad({ nombre: "Mi nombre", minutosEstimados: 45, importancia: "Baja", progreso: 25 })));
      const despues = entregaDelCampus({ fechaEntrega: "2027-02-01" });
      const campus = campusDeEjemplo([despues]);
      iguales(compararCampus(d, campus, "2027-01-01").map(n => n.situacion), ["cambiada"]);
      acepta(importarEntrega(d, campus, despues));
      const a = d.actividades[3];
      iguales([a.nombre, a.fechaEntrega, a.minutosEstimados, a.importancia, a.progreso], ["Mi nombre", "2027-02-01", 45, "Baja", 25]);
    },
    "Una entrega ya hecha en el campus pasa a terminada": () => {
      const d = datosDeEjemplo();
      const antes = entregaDelCampus();
      acepta(importarEntrega(d, campusDeEjemplo([antes]), antes));
      const hecha = entregaDelCampus({ entregada: true });
      const campus = campusDeEjemplo([hecha]);
      iguales(compararCampus(d, campus, "2027-01-01").map(n => n.situacion), ["entregada"]);
      acepta(importarEntrega(d, campus, hecha));
      iguales(d.actividades[3].progreso, 100);
      iguales(compararCampus(d, campus, "2027-01-01"), []);
    },
    "Sin fecha en el campus, hay que elegir una": () => {
      const d = { asignaturas: [], actividades: [] };
      const entrega = entregaDelCampus({ fechaEntrega: "" });
      const campus = campusDeEjemplo([entrega]);
      rechaza(d, () => importarEntrega(d, campus, entrega));
      acepta(importarEntrega(d, campus, entrega, "2027-03-01"));
      iguales(d.actividades[0].fechaEntrega, "2027-03-01");
      iguales(compararCampus(d, campus, "2027-01-01"), []);
    },
    "Limpia los nombres del campus": () => {
      iguales(["AEV3 - Entrega 20/01/2027", "Entrega AP1.1 - 10/02/2027", "AP4 - Diagramas - Entrega", "AP30. Ejercicios inventados"].map(limpiarNombreEntrega),
        ["AEV3", "AP1.1", "AP4 - Diagramas", "AP30. Ejercicios inventados"]);
      iguales(["26/27 -1ABC-X-Biología", "26/27 -1ABC-X- Dibujo Técnico", "Inglés"].map(limpiarNombreAsignatura),
        ["Biología", "Dibujo Técnico", "Inglés"]);
    }
  },

  "Tarea 11": {
    "Un mes empieza en lunes y termina en domingo": () => {
      const dias = diasDelCalendario(2027, 0);
      iguales([dias.length, dias[0].fecha, dias[34].fecha], [35, "2026-12-28", "2027-01-31"]);
      iguales([dias[0].delMes, dias[4].fecha, dias[4].delMes], [false, "2027-01-01", true]);
    },
    "Dibuja solo las semanas que hacen falta": () => {
      iguales([diasDelCalendario(2027, 1).length, diasDelCalendario(2026, 7).length], [28, 42]);
    },
    "Cuenta bien febrero en un año bisiesto": () => {
      iguales(diasDelCalendario(2028, 1).filter(d => d.delMes).length, 29);
    },
    "No repite ni salta días al cambiar la hora": () => {
      [2, 9].forEach(mes => {
        const fechas = diasDelCalendario(2027, mes).map(d => d.fecha);
        iguales(new Set(fechas).size, fechas.length);
        iguales(diasDelCalendario(2027, mes).filter(d => d.delMes).length, 31);
      });
    },
    "Da las actividades de un día, también las terminadas": () => {
      const d = datosDeEjemplo();
      iguales(actividadesDelDia(d, "2027-01-08").map(a => a.id), ["t2"]);
      iguales(actividadesDelDia(d, "2026-12-01").map(a => a.id), ["t3"]);
      iguales(actividadesDelDia(d, "2027-01-09"), []);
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
