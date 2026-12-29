// Funciones que solo trabajan con textos y listas. No tocan la pantalla ni el campus.

// "AEV3 - Entrega 20/01/2027" -> "AEV3". "Entrega AP1.1 - 10/02/2027" -> "AP1.1"
export function sacarCodigo(nombre) {
  const partes = /(?<![a-z])(AEV|AP)[ _-]?(\d+(\.\d+)?)/i.exec(nombre);
  return partes ? partes[1].toUpperCase() + partes[2] : "";
}

// Ni la solución ni el vídeo de una clase son el enunciado, aunque lleven el mismo código.
function puedeSerEnunciado(archivo) {
  return !/soluci|webinar|grabaci|v[ií]deo/i.test(archivo.nombre);
}

function esWord(archivo) {
  return /\bword\b|\bdocx?\b/i.test(archivo.nombre);
}

// Cuanto más alto, mejor. Que no sea un Word pesa más que estar en el mismo apartado.
function puntuar(archivo, entrega) {
  let puntos = 0;
  if (!esWord(archivo)) puntos += 2;
  if (archivo.apartado === entrega.apartado) puntos += 1;
  return puntos;
}

// "pagina" es lo que hay dentro de la entrega. "archivos", lo que hay en la asignatura.
export function elegirDocumento(entrega, pagina, archivos) {
  const codigo = sacarCodigo(entrega.nombre);
  const delCurso = archivos.filter(function(archivo) {
    return codigo !== "" && sacarCodigo(archivo.nombre) === codigo && puedeSerEnunciado(archivo);
  });
  delCurso.sort(function(a, b) { return puntuar(b, entrega) - puntuar(a, entrega); });
  const adjuntos = pagina.adjuntos.filter(puedeSerEnunciado);
  const propio = { nombre: "Enunciado en la propia entrega", url: entrega.url, clase: "enunciado" };

  // De lo más seguro a lo menos seguro.
  return adjuntos.find(function(archivo) { return /\.pdf$/i.test(archivo.nombre); })
    || delCurso.find(function(archivo) { return archivo.clase === "resource"; })
    || (pagina.tieneEnunciado ? propio : null)
    || adjuntos[0] || delCurso[0]
    // Si no hay nada mejor, vale un texto corto: a veces es todo lo que pone el profesor.
    || (pagina.enunciado !== "" ? propio : null);
}

// Devuelve la frase con las horas, para poder comprobarla, o "" si no la encuentra.
export function buscarHoras(texto) {
  const frase = /(dedicaci[oó]n|duraci[oó]n|temporalizaci[oó]n|estimad[oa]|estima)[^.]{0,80}?\d+([.,]\d+)? ?(horas?|h|minutos|min)\b/i;
  const encontrada = frase.exec(texto.normalize("NFC").replace(/\s+/g, " "));
  return encontrada ? encontrada[0] : "";
}

// "2,5 horas" -> 150. "" -> 0
export function pasarAMinutos(frase) {
  const partes = /(\d+(?:[.,]\d+)?) ?(h|m)[a-z]*$/i.exec(frase);
  if (!partes) return 0;
  const cantidad = Number(partes[1].replace(",", "."));
  return Math.round(partes[2].toLowerCase() === "h" ? cantidad * 60 : cantidad);
}

export function deducirTipo(nombre) {
  const codigo = sacarCodigo(nombre);
  if (codigo.startsWith("AEV")) return "AEV";
  if (codigo.startsWith("AP")) return "AP";
  return "Otro";
}

// Tiempo propuesto cuando el documento no lo dice.
export function minutosPorDefecto(tipo) {
  return tipo === "AEV" ? 180 : 120;
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
  "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

// "Cierre: viernes, 15 de enero de 2027, 23:59" -> "2027-01-15"
export function leerFechaCierre(texto) {
  const partes = /Cierre:[^\d]*(\d{1,2}) de ([a-z]+) de (\d{4})/i.exec(texto);
  if (!partes) return "";
  const mes = MESES.indexOf(partes[2].toLowerCase()) + 1;
  if (mes === 0) return "";
  return partes[3] + "-" + String(mes).padStart(2, "0") + "-" + partes[1].padStart(2, "0");
}
