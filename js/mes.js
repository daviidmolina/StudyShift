// Cálculos del calendario. No toca la pantalla.
// Los meses van de 0 (enero) a 11 (diciembre), como en Date de JavaScript.

function fechaATexto(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return fecha.getFullYear() + "-" + mes + "-" + dia;
}

// Devuelve los días que se dibujan: semanas completas, de lunes a domingo.
// Por eso puede incluir algunos días del mes anterior y del siguiente.
function diasDelCalendario(ano, mes) {
  const primero = new Date(ano, mes, 1);
  // getDay() da 0 al domingo. Con esta cuenta, el lunes es 0 y el domingo 6.
  const huecos = (primero.getDay() + 6) % 7;
  // El día 0 del mes siguiente es el último de este.
  const diasDelMes = new Date(ano, mes + 1, 0).getDate();
  const total = Math.ceil((huecos + diasDelMes) / 7) * 7;
  const dias = [];
  for (let i = 0; i < total; i++) {
    const fecha = new Date(ano, mes, 1 - huecos + i);
    dias.push({ fecha: fechaATexto(fecha), delMes: fecha.getMonth() === primero.getMonth() });
  }
  return dias;
}

function actividadesDelDia(datos, fecha) {
  return datos.actividades.filter(function(a) { return a.fechaEntrega === fecha; });
}
