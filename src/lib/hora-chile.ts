/**
 * El servidor corre en UTC y el taller en Chile. Todo lo que el usuario
 * escribe como "15:00" pasa por acá antes de guardarse: con
 * `new Date("…T15:00")` a secas quedaba 3 o 4 horas corrido.
 */
export const ZONA = "America/Santiago";

const PARTES = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

/** Cuántos ms está Chile respecto de UTC en ese instante. */
function desfase(instante: number) {
  const p = Object.fromEntries(
    PARTES.formatToParts(instante).map((x) => [x.type, Number(x.value)])
  );
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(instante / 60000) * 60000;
}

/** "2027-01-12" + "15:00" en Chile → el instante real. */
export function enChile(dia: string, hora = "00:00") {
  const comoUTC = Date.parse(`${dia}T${hora}:00Z`);
  if (Number.isNaN(comoUTC)) return new Date(NaN);
  // Dos vueltas: el desfase cambia con el horario de verano.
  const aproximado = comoUTC - desfase(comoUTC);
  return new Date(comoUTC - desfase(aproximado));
}

/** El día en Chile de un instante, como "2027-01-12". */
export function diaChile(fecha: Date | string | number = new Date()) {
  return new Date(fecha).toLocaleDateString("en-CA", { timeZone: ZONA });
}

/** Suma días a una fecha "2027-01-12", sin pasar por la hora local. */
export function sumarDias(dia: string, dias: number) {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Medianoche en Chile del primer día del mes en curso. */
export function inicioDeMes() {
  return enChile(`${diaChile().slice(0, 7)}-01`);
}
