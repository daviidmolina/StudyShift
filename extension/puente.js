// Chrome ejecuta este archivo cada vez que se abre StudyShift.
// Copia lo que ha leído la extensión a un sitio que la web puede leer.
chrome.storage.local.get({ asignaturas: [], entregas: [] }).then(function(guardado) {
  if (guardado.asignaturas.length === 0) return;
  localStorage.setItem("studyshift-campus", JSON.stringify(guardado));
});
