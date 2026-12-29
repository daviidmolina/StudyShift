import { leerCurso, leerEntrega, leerTextoPdf } from "./campus.js";
import { elegirDocumento, buscarHoras, pasarAMinutos, deducirTipo, minutosPorDefecto } from "./emparejar.js";
import { cargar, guardar } from "./guardado.js";

const boton = document.getElementById("actualizar");
const aviso = document.getElementById("aviso");
const resultado = document.getElementById("resultado");

// Junta lo que se sabe de una entrega. "previa" es lo guardado la última vez, si lo hay.
async function prepararEntrega(entrega, curso, asignatura, previa) {
  // Lo ya entregado no se vuelve a abrir: menos visitas al campus.
  if (previa && previa.entregada) return previa;

  const tipo = deducirTipo(entrega.nombre);
  const pagina = await leerEntrega(entrega.url);
  const documento = elegirDocumento(entrega, pagina, curso.archivos);
  const datos = {
    url: entrega.url,
    nombre: entrega.nombre,
    asignaturaUrl: asignatura.url,
    fechaEntrega: entrega.fechaEntrega,
    tipo: tipo,
    entregada: pagina.entregada,
    documentoNombre: documento ? documento.nombre : "",
    documentoUrl: documento ? documento.url : "",
    documentoClase: documento ? documento.clase : "",
    documentoLeido: false,
    letrasEnunciado: pagina.enunciado.length,
    fraseTiempo: buscarHoras(pagina.enunciado),
    minutos: minutosPorDefecto(tipo),
    problema: "",
    cercanos: []
  };
  if (datos.entregada) return datos;

  if (!documento) {
    // Para el resumen: qué hay en el mismo apartado del campus.
    datos.cercanos = curso.enlaces
      .filter(function(e) { return e.apartado === entrega.apartado && e.url !== entrega.url; })
      .map(function(e) { return e.clase + ": " + e.nombre; });
  } else if (datos.fraseTiempo === "" && ["resource", "adjunto"].includes(documento.clase)) {
    await leerTiempoDelPdf(datos, previa);
  }
  datos.minutos = pasarAMinutos(datos.fraseTiempo) || datos.minutos;
  return datos;
}

async function leerTiempoDelPdf(datos, previa) {
  if (previa && previa.documentoLeido && previa.documentoUrl === datos.documentoUrl) {
    datos.documentoLeido = true;
    datos.fraseTiempo = previa.fraseTiempo;
    return;
  }
  try {
    datos.fraseTiempo = buscarHoras(await leerTextoPdf(datos.documentoUrl));
    datos.documentoLeido = true;
  } catch (error) {
    datos.problema = error.message;
  }
}

async function actualizarAsignatura(asignatura, guardado) {
  const curso = await leerCurso(asignatura.url);
  const nuevas = [];
  // De una en una, para no cargar el campus.
  for (const entrega of curso.entregas) {
    aviso.textContent = asignatura.nombre + ": " + (nuevas.length + 1) + " de " + curso.entregas.length;
    const previa = guardado.entregas.find(function(e) { return e.url === entrega.url; });
    nuevas.push(await prepararEntrega(entrega, curso, asignatura, previa));
  }
  // Se cambian las de esta asignatura y se dejan igual las demás.
  guardado.entregas = guardado.entregas
    .filter(function(e) { return e.asignaturaUrl !== asignatura.url; })
    .concat(nuevas);
  await guardar(guardado);
}

async function actualizarTodas() {
  const guardado = await cargar();
  const fallos = [];
  for (const asignatura of guardado.asignaturas) {
    // Si una asignatura falla, se conserva lo que había y se sigue con las demás.
    try {
      await actualizarAsignatura(asignatura, guardado);
    } catch (error) {
      fallos.push(asignatura.nombre + ": " + error.message);
    }
  }
  await mostrarEntregas();
  aviso.textContent = fallos.length === 0 ? "Todo actualizado." : fallos.join(" ");
}

function anadirLinea(elemento, etiqueta, texto) {
  const linea = document.createElement(etiqueta);
  linea.textContent = texto;
  elemento.appendChild(linea);
  return linea;
}

function escribirFecha(fecha) {
  return fecha === "" ? "sin fecha" : fecha.split("-").reverse().join("/");
}

function pintarEntrega(entrega) {
  const elemento = document.createElement("li");
  const titulo = anadirLinea(elemento, "a", entrega.nombre);
  titulo.href = entrega.url;
  titulo.target = "_blank";
  titulo.className = "titulo";
  anadirLinea(elemento, "span", "Cierre: " + escribirFecha(entrega.fechaEntrega));
  if (entrega.documentoUrl === "") {
    anadirLinea(elemento, "span", "Documento: no lo encuentro");
  } else {
    const enlace = anadirLinea(elemento, "a", entrega.documentoNombre);
    enlace.href = entrega.documentoUrl;
    enlace.target = "_blank";
  }
  const origen = entrega.fraseTiempo ? "«" + entrega.fraseTiempo + "»" : "estimado";
  anadirLinea(elemento, "span", "Tiempo: " + entrega.minutos + " min (" + origen + ")");
  if (entrega.problema !== "") anadirLinea(elemento, "span", entrega.problema);
  return elemento;
}

async function mostrarEntregas() {
  const guardado = await cargar();
  resultado.textContent = "";
  boton.disabled = guardado.asignaturas.length === 0;
  if (guardado.asignaturas.length === 0) {
    aviso.textContent = "Abre una asignatura en el campus y añádela desde el icono de la extensión.";
  }
  guardado.asignaturas.forEach(function(asignatura) {
    const suyas = guardado.entregas.filter(function(e) { return e.asignaturaUrl === asignatura.url; });
    const pendientes = suyas.filter(function(e) { return !e.entregada; });
    pendientes.sort(function(a, b) { return a.fechaEntrega.localeCompare(b.fechaEntrega); });
    anadirLinea(resultado, "h2", asignatura.nombre);
    anadirLinea(resultado, "p", "Sin entregar: " + pendientes.length + ". Entregadas: " + (suyas.length - pendientes.length) + ".");
    const lista = document.createElement("ul");
    pendientes.forEach(function(entrega) { lista.appendChild(pintarEntrega(entrega)); });
    resultado.appendChild(lista);
  });
}

boton.addEventListener("click", async function() {
  boton.disabled = true;
  try {
    await actualizarTodas();
  } catch (error) {
    aviso.textContent = "No he podido terminar: " + error.message;
  }
  boton.disabled = false;
});

// Escribe qué documento lleva cada entrega y, si no tiene, qué hay a su lado en el campus.
async function copiarResumen() {
  const guardado = await cargar();
  const lineas = [];
  guardado.asignaturas.forEach(function(asignatura) {
    const pendientes = guardado.entregas.filter(function(e) { return e.asignaturaUrl === asignatura.url && !e.entregada; });
    const sinDocumento = pendientes.filter(function(e) { return e.documentoUrl === ""; });
    lineas.push("== " + asignatura.nombre + ": " + sinDocumento.length + " sin documento de " + pendientes.length + " sin entregar");
    pendientes.forEach(function(entrega) {
      const documento = entrega.documentoUrl === "" ? "NADA" : entrega.documentoClase + ": " + entrega.documentoNombre;
      lineas.push("- " + entrega.nombre + " -> " + documento + " (letras del enunciado: " + entrega.letrasEnunciado + ")");
      entrega.cercanos.forEach(function(cercano) { lineas.push("    " + cercano); });
    });
  });
  await navigator.clipboard.writeText(lineas.join("\n"));
  aviso.textContent = "Resumen copiado. Pégalo en el chat.";
}

// Al abrirse, puente.js le deja las entregas recién leídas.
document.getElementById("studyshift").addEventListener("click", function() {
  chrome.tabs.create({ url: "https://daviidmolina.github.io/StudyShift/" });
});

document.getElementById("copiar").addEventListener("click", function() {
  copiarResumen().catch(function(error) { aviso.textContent = "No he podido copiarlo: " + error.message; });
});

mostrarEntregas();
