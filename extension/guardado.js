// Los datos de la extensión. Se quedan en este Chrome.

export function cargar() {
  // Si todavía no hay nada guardado, Chrome devuelve estas dos listas vacías.
  return chrome.storage.local.get({ asignaturas: [], entregas: [] });
}

export function guardar(datos) {
  return chrome.storage.local.set(datos);
}
