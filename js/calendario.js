// Lee el archivo .ics que exporta el calendario de un campus Moodle.
// No toca la pantalla ni guarda nada: recibe texto y devuelve una lista de entregas.

function leerCalendario(texto) {
  if (!texto.includes("BEGIN:VCALENDAR")) {
    return { ok: false, error: "El archivo no es un calendario .ics." };
  }
  // El formato parte las líneas largas: la continuación empieza por un espacio o un tabulador.
  const lineas = texto.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const entregas = [];
  let evento = null;

  lineas.forEach(function(linea) {
    if (linea === "BEGIN:VEVENT") {
      evento = {};
    } else if (linea === "END:VEVENT") {
      if (evento.UID && evento.SUMMARY && evento.DTSTART) entregas.push(crearEntrega(evento));
      evento = null;
    } else if (evento) {
      const corte = linea.indexOf(":");
      // "DTSTART;VALUE=DATE" se queda en "DTSTART".
      const clave = linea.slice(0, corte).split(";")[0];
      evento[clave] = linea.slice(corte + 1);
    }
  });
  return { ok: true, entregas: entregas };
}

function crearEntrega(evento) {
  const nombre = limpiarNombre(quitarEscapes(evento.SUMMARY));
  return {
    uid: evento.UID,
    nombre: nombre,
    curso: quitarEscapes(evento.CATEGORIES || ""),
    fechaEntrega: fechaDeMadrid(evento.DTSTART),
    tipo: deducirTipo(nombre)
  };
}

// En un .ics, la coma y el punto y coma llevan una barra delante: "\," y "\;".
function quitarEscapes(texto) {
  return texto.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1");
}

// Moodle añade "Vencimiento de" a las tareas y "pendiente" a los foros.
function limpiarNombre(nombre) {
  return nombre.replace(/^Vencimiento de /, "").replace(/ pendiente$/, "").trim();
}

// "20270115T225900Z" está en hora UTC. Se pasa a la de Madrid porque el día puede cambiar.
function fechaDeMadrid(fechaIcs) {
  const partes = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})Z)?/.exec(fechaIcs);
  if (!partes) return "";
  const dia = partes[1] + "-" + partes[2] + "-" + partes[3];
  if (!partes[4]) return dia;
  const momento = new Date(dia + "T" + partes[4] + ":" + partes[5] + ":" + partes[6] + "Z");
  // El formato sueco ("sv-SE") escribe las fechas como AAAA-MM-DD.
  return momento.toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
}

function deducirTipo(nombre) {
  if (/\bAEV ?\d/i.test(nombre)) return "AEV";
  if (/\bAP ?\d/i.test(nombre)) return "AP";
  if (/\bexamen\b/i.test(nombre)) return "Examen";
  if (/\bwebinar\b/i.test(nombre)) return "Webinar";
  return "Otro";
}
