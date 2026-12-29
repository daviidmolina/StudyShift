import { leerCurso } from "./campus.js";
import { cargar, guardar } from "./guardado.js";

const aviso = document.getElementById("aviso");
const lista = document.getElementById("lista");

// Devuelve la dirección de la asignatura abierta, o "" si la pestaña es otra cosa.
async function cursoAbierto() {
  const [pestana] = await chrome.tabs.query({ active: true, currentWindow: true });
  // Sin permiso para una página, Chrome no dice su dirección.
  if (!pestana.url) return "";
  const direccion = new URL(pestana.url);
  const id = direccion.searchParams.get("id");
  if (direccion.pathname !== "/course/view.php" || !id) return "";
  return direccion.origin + "/course/view.php?id=" + id;
}

async function anadirAsignatura() {
  const url = await cursoAbierto();
  if (url === "") {
    aviso.textContent = "Abre la página principal de una asignatura del campus.";
    return;
  }
  const guardado = await cargar();
  if (guardado.asignaturas.some(function(a) { return a.url === url; })) {
    aviso.textContent = "Ya la tenías añadida.";
    return;
  }
  aviso.textContent = "Leyendo...";
  const curso = await leerCurso(url);
  guardado.asignaturas.push({ url: url, nombre: curso.nombre });
  await guardar(guardado);
  aviso.textContent = "Añadida, con " + curso.entregas.length + " entregas.";
  mostrarAsignaturas();
}

async function quitarAsignatura(url) {
  const guardado = await cargar();
  guardado.asignaturas = guardado.asignaturas.filter(function(a) { return a.url !== url; });
  guardado.entregas = guardado.entregas.filter(function(e) { return e.asignaturaUrl !== url; });
  await guardar(guardado);
  mostrarAsignaturas();
}

async function mostrarAsignaturas() {
  const guardado = await cargar();
  lista.textContent = "";
  guardado.asignaturas.forEach(function(asignatura) {
    const elemento = document.createElement("li");
    const nombre = document.createElement("span");
    nombre.textContent = asignatura.nombre;
    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.className = "quitar";
    quitar.textContent = "Quitar";
    quitar.addEventListener("click", function() { quitarAsignatura(asignatura.url); });
    elemento.append(nombre, quitar);
    lista.appendChild(elemento);
  });
}

document.getElementById("anadir").addEventListener("click", function() {
  anadirAsignatura().catch(function(error) { aviso.textContent = error.message; });
});

// Se abre en una pestaña porque esta ventana se cierra al hacer clic fuera.
document.getElementById("abrir").addEventListener("click", function() {
  chrome.tabs.create({ url: "entregas.html" });
});

mostrarAsignaturas();
