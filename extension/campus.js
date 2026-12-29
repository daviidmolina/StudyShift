// Todo lo que se lee del campus. Solo hace peticiones de lectura.
import * as pdfjs from "./pdfjs/pdf.min.mjs";
import { leerFechaCierre } from "./emparejar.js";

pdfjs.GlobalWorkerOptions.workerSrc = "./pdfjs/pdf.worker.min.mjs";

// Usa la sesión que ya está abierta en Chrome.
async function pedir(url) {
  let respuesta;
  try {
    respuesta = await fetch(url, { credentials: "include" });
  } catch (error) {
    throw new Error("No puedo leer el campus. Entra con tu usuario y vuelve a probar.");
  }
  if (respuesta.url.includes("/login/")) {
    throw new Error("La sesión del campus está cerrada. Entra con tu usuario y vuelve a probar.");
  }
  if (!respuesta.ok) throw new Error("El campus responde con el error " + respuesta.status + ".");
  return respuesta;
}

async function pedirPagina(url) {
  const html = await (await pedir(url)).text();
  return new DOMParser().parseFromString(html, "text/html");
}

// Así llama Moodle a los archivos, las carpetas, las páginas y los enlaces.
const CLASES_DE_DOCUMENTO = ["resource", "folder", "page", "url"];

export async function leerCurso(url) {
  const pagina = await pedirPagina(url);
  const titulo = pagina.querySelector(".page-header-headings h1, .page-header-headings h2, h1");
  const enlaces = leerEnlaces(pagina);
  return {
    nombre: (titulo ? titulo.textContent : pagina.title).trim(),
    entregas: enlaces.filter(function(enlace) { return enlace.clase === "assign"; }),
    archivos: enlaces.filter(function(enlace) { return CLASES_DE_DOCUMENTO.includes(enlace.clase); }),
    enlaces: enlaces
  };
}

function leerEnlaces(pagina) {
  const zona = pagina.querySelector("#region-main") || pagina;
  const vistos = new Set();
  const elementos = [];
  zona.querySelectorAll("a[href*='/mod/'][href*='/view.php']").forEach(function(enlace) {
    const texto = enlace.querySelector(".instancename") || enlace;
    // Moodle añade un texto oculto, como "Archivo" o "Tarea", para lectores de pantalla.
    texto.querySelectorAll(".accesshide").forEach(function(oculto) { oculto.remove(); });
    const nombre = texto.textContent.trim();
    if (nombre === "" || vistos.has(enlace.href)) return;
    vistos.add(enlace.href);
    const apartado = enlace.closest("[data-for='section'], li.section");
    const actividad = enlace.closest("li.activity");
    const fechas = actividad ? actividad.querySelector("[data-region='activity-dates']") : null;
    elementos.push({
      nombre: nombre,
      url: enlace.href,
      // ".../mod/assign/view.php?id=3" -> "assign"
      clase: enlace.href.split("/mod/")[1].split("/")[0],
      apartado: apartado ? apartado.id : "",
      fechaEntrega: fechas ? leerFechaCierre(fechas.textContent) : ""
    });
  });
  return elementos;
}

const LETRAS_MINIMAS = 150;

// Abre la página de una entrega: si está entregada, su enunciado y los archivos que lleva dentro.
export async function leerEntrega(url) {
  const pagina = await pedirPagina(url);
  const enunciado = pagina.querySelector(".activity-description, #intro");
  const adjuntos = [];
  // Solo los del profesor. Los que ha subido el alumno están en otra ruta.
  pagina.querySelectorAll("a[href*='/mod_assign/intro'], a[href*='/mod_assign/activityattachment']").forEach(function(enlace) {
    // El nombre sale de la dirección porque el texto del enlace puede ser «aquí».
    const nombre = decodeURIComponent(new URL(enlace.href).pathname.split("/").pop());
    adjuntos.push({ nombre: nombre, url: enlace.href, clase: "adjunto" });
  });
  const texto = enunciado ? enunciado.textContent.replace(/\s+/g, " ").trim() : "";
  // Un texto corto suele ser un aviso, como «Sube aquí tu PDF», salvo que lleve un enlace.
  const tieneEnlace = enunciado !== null && enunciado.querySelector("a[href]") !== null;
  return {
    entregada: pagina.querySelector(".submissionstatussubmitted") !== null,
    enunciado: texto,
    tieneEnunciado: texto.length >= LETRAS_MINIMAS || tieneEnlace,
    adjuntos: adjuntos
  };
}

export async function leerTextoPdf(url) {
  // Con redirect=1, Moodle da el archivo en vez de la página que lo muestra.
  const direccion = url.includes("/mod/resource/") ? url + "&redirect=1" : url;
  const datos = await (await pedir(direccion)).arrayBuffer();
  const inicio = new TextDecoder().decode(datos.slice(0, 5));
  if (inicio !== "%PDF-") throw new Error("El documento no es un PDF.");
  const pdf = await pdfjs.getDocument({ data: datos }).promise;
  let texto = "";
  for (let numero = 1; numero <= pdf.numPages; numero++) {
    const pagina = await pdf.getPage(numero);
    const contenido = await pagina.getTextContent();
    texto += contenido.items.map(function(trozo) { return trozo.str; }).join(" ") + " ";
  }
  return texto;
}
