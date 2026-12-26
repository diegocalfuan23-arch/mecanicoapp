export type Mensaje = { de: "cliente" | "taller"; texto: string };
export type Tono = "lavanda" | "celeste" | "lila" | "menta";
export type Bloque = { hora: string; dura: number; nombre: string; trabajo: string; tono: Tono };
export type Cita = Bloque & {
  auto: string;
  llego: string;
  mensajes: Mensaje[];
  /** Hora vacía: se agenda al terminar la conversación. */
  libre?: boolean;
};

const c = (texto: string): Mensaje => ({ de: "cliente", texto });
const t = (texto: string): Mensaje => ({ de: "taller", texto });

/** Horas del martes. */
export const citas: Cita[] = [
  {
    hora: "8:30", dura: 1, nombre: "Pedro", auto: "Sail 2016", trabajo: "Aceite", tono: "menta",
    llego: "Le escribió la IA",
    mensajes: [t("Hola, Pedro. Pasaron 6 meses del cambio de aceite de tu Sail. ¿Te agendo?"), c("Ya po, ¿el martes temprano?"), t("Martes 8:30. Te lo recuerdo el lunes.")],
  },
  {
    hora: "9:30", dura: 1.5, nombre: "Rosa", auto: "Yaris 2017", trabajo: "Frenos", tono: "celeste",
    llego: "Domingo, 22:14",
    mensajes: [c("Hola, mi auto suena al frenar"), t("Te ayudo. ¿Qué auto es y cuál es la patente?"), c("Yaris 2017, BXFS19"), t("Tengo el martes a las 9:30 para revisarlo. ¿Te sirve?"), c("Sipo, gracias")],
  },
  {
    hora: "11:00", dura: 1, nombre: "Cristián", auto: "Hilux 2018", trabajo: "Embrague", tono: "lila",
    llego: "Lunes, 16:40",
    mensajes: [c("¿Ven embragues de Hilux?"), t("Sí. ¿De qué año es y qué está haciendo?"), c("2018, patina en subida"), t("Déjala el martes a las 11:00 y la revisan.")],
  },
  {
    hora: "12:00", dura: 1, nombre: "Javiera", auto: "Rio 2019", trabajo: "Luz motor", tono: "lavanda",
    llego: "Lunes, 7:05",
    mensajes: [c("Se me prendió la luz del motor, ¿puedo andar así?"), t("Si la luz parpadea, mejor detente. Si está fija, tráelo pronto. Tengo el martes a las 12:00."), c("Está fija. Voy el martes")],
  },
  {
    hora: "15:00", dura: 1, nombre: "Matías", auto: "Spark 2015", trabajo: "Batería", tono: "lavanda", libre: true,
    llego: "Atendido por la IA",
    mensajes: [c("Hola, el auto no parte en las mañanas"), t("Puede ser la batería. ¿Qué auto es?"), c("Spark 2015. ¿Tienen hora hoy?"), t("Hoy a las 15:00 queda una. ¿La tomo?"), c("Sí, por favor"), t("Listo, te esperamos a las 15:00.")],
  },
  {
    hora: "16:30", dura: 1, nombre: "Paula", auto: "Subaru XV", trabajo: "Afinación", tono: "celeste",
    llego: "Había preguntado y no agendó",
    mensajes: [t("Hola, Paula. ¿Te agendo la afinación que consultaste?"), c("Se me había olvidado. ¿Mañana en la tarde?"), t("Mañana 16:30. Quedaste agendada.")],
  },
];

export const semana: { dia: string; numero: number; hoy?: boolean; citas: Bloque[] }[] = [
  {
    dia: "Lun", numero: 11,
    citas: [
      { hora: "9:00", dura: 1.5, nombre: "Andrés", trabajo: "Frenos", tono: "celeste" },
      { hora: "11:30", dura: 1, nombre: "Camila", trabajo: "Aceite", tono: "menta" },
      { hora: "15:00", dura: 2, nombre: "Hernán", trabajo: "Embrague", tono: "lila" },
    ],
  },
  { dia: "Mar", numero: 12, hoy: true, citas: [] },
  {
    dia: "Mié", numero: 13,
    citas: [
      { hora: "8:30", dura: 2, nombre: "Tomás", trabajo: "Correa", tono: "lila" },
      { hora: "12:00", dura: 1, nombre: "Elena", trabajo: "Scanner", tono: "lavanda" },
      { hora: "16:00", dura: 1, nombre: "Jorge", trabajo: "Aceite", tono: "menta" },
    ],
  },
  {
    dia: "Jue", numero: 14,
    citas: [
      { hora: "10:00", dura: 1.5, nombre: "Carla", trabajo: "Frenos", tono: "celeste" },
      { hora: "14:30", dura: 1.5, nombre: "Luis", trabajo: "Correa", tono: "lila" },
    ],
  },
  {
    dia: "Vie", numero: 15,
    citas: [
      { hora: "9:30", dura: 1, nombre: "Daniela", trabajo: "Batería", tono: "lavanda" },
      { hora: "11:00", dura: 2, nombre: "Óscar", trabajo: "Afinación", tono: "celeste" },
    ],
  },
];

/** Lo que hace la IA con un cliente después de agendar. */
export const momentos: { cuando: string; titulo: string; hora: string; mensajes: Mensaje[] }[] = [
  {
    cuando: "El día antes", titulo: "Confirma la hora", hora: "Lunes, 18:00",
    mensajes: [t("Hola, Rosa. Mañana a las 9:30 vemos los frenos de tu Yaris. ¿Vienes?"), c("Sí, voy")],
  },
  {
    cuando: "Cuando terminas", titulo: "Avisa que está listo", hora: "Martes, 13:20",
    mensajes: [t("Tu Yaris está listo. Puedes retirarlo hasta las 19:00."), c("Voy saliendo")],
  },
  {
    cuando: "Al día siguiente", titulo: "Pregunta cómo quedó", hora: "Miércoles, 11:00",
    mensajes: [t("¿Cómo quedó el Yaris? Del 1 al 5."), c("5, ya no suena"), t("¡Qué bueno! ¿Nos dejas tu reseña en Google?")],
  },
  {
    cuando: "6 meses después", titulo: "La invita a volver", hora: "Julio",
    mensajes: [t("Hola, Rosa. Toca revisar los frenos. ¿Te agendo esta semana?"), c("Verdad, se me había pasado. ¿El jueves?"), t("Jueves a las 9:30. Quedaste agendada.")],
  },
];

/** Precios que el visitante puede cambiar para ver cómo responde la IA. */
export const servicios = [
  { nombre: "Scanner", precio: 20000, pregunta: "¿Cuánto sale el scanner?" },
  { nombre: "Cambio de aceite", precio: 35000, pregunta: "Hola, ¿cuánto cobran por el aceite?" },
  { nombre: "Revisión de frenos", precio: 15000, pregunta: "¿Cuánto por revisar los frenos?" },
];

export type Estado = "Te necesita" | "Agendado" | "Retomado";
export type Chat = { id: string; nombre: string; auto: string; estado: Estado; ia: boolean; mensajes: (Mensaje | { nota: string })[] };

export const bandeja: Chat[] = [
  {
    id: "luis", nombre: "Luis", auto: "Corsa 2010", estado: "Retomado", ia: true,
    mensajes: [c("¿Cuánto sale la correa de distribución?"), t("$120.000 con repuesto. ¿Te agendo?"), { nota: "2 días sin respuesta" }, t("Hola, Luis. ¿Seguimos con la correa? Tengo hora el jueves."), c("Ya, el jueves")],
  },
  {
    id: "marcela", nombre: "Marcela", auto: "Morning 2020", estado: "Te necesita", ia: false,
    mensajes: [c("¿Cuánto por los cuatro amortiguadores?"), t("$280.000 instalados."), c("¿Me hace un descuento?"), { nota: "La IA te pasó la conversación" }],
  },
  {
    id: "carla", nombre: "Carla", auto: "Swift 2016", estado: "Agendado", ia: true,
    mensajes: [c("Necesito hora para frenos"), t("Tengo el jueves a las 10:00. ¿Te sirve?"), c("Perfecto"), t("Quedaste agendada. Te lo recuerdo el miércoles.")],
  },
  {
    id: "hernan", nombre: "Hernán", auto: "Hilux 2018", estado: "Te necesita", ia: false,
    mensajes: [c("Volvió el mismo ruido"), t("Lamento eso, Hernán. Le aviso ahora al taller."), { nota: "La IA te pasó la conversación" }],
  },
];

export const etapas = ["Preguntó", "Cotizado", "Agendado", "Volvió"] as const;
export type Etapa = (typeof etapas)[number];

export const oportunidades: { nombre: string; trabajo: string; monto: number; etapa: Etapa }[] = [
  { nombre: "Matías", trabajo: "Batería", monto: 65000, etapa: "Preguntó" },
  { nombre: "Elena", trabajo: "Scanner", monto: 20000, etapa: "Preguntó" },
  { nombre: "Marcela", trabajo: "Amortiguadores", monto: 280000, etapa: "Cotizado" },
  { nombre: "Luis", trabajo: "Correa", monto: 120000, etapa: "Cotizado" },
  { nombre: "Carla", trabajo: "Frenos", monto: 85000, etapa: "Agendado" },
  { nombre: "Rosa", trabajo: "Aceite", monto: 35000, etapa: "Volvió" },
];

/** Lo que va pasando en la demostración del embudo, en orden. */
export const avances: { nombre: string; a: Etapa; aviso: string }[] = [
  { nombre: "Matías", a: "Cotizado", aviso: "Matías recibió su precio" },
  { nombre: "Luis", a: "Agendado", aviso: "Luis tomó hora el jueves" },
  { nombre: "Matías", a: "Agendado", aviso: "Matías tomó hora hoy" },
  { nombre: "Carla", a: "Volvió", aviso: "Carla volvió por su mantención" },
];

export const consultas: { corta: string; pregunta: string; respuesta: string; filas: { dato: string; valor: string }[] }[] = [
  {
    corta: "Quién no ha vuelto", pregunta: "¿Quién no ha vuelto este año?", respuesta: "3 clientes",
    filas: [{ dato: "Ignacio", valor: "14 meses" }, { dato: "Sofía", valor: "13 meses" }, { dato: "Raúl", valor: "12 meses" }],
  },
  {
    corta: "Cotizaciones sin respuesta", pregunta: "¿Quién quedó sin responder?", respuesta: "2 cotizaciones",
    filas: [{ dato: "Marcela, amortiguadores", valor: "$280.000" }, { dato: "Tomás, correa", valor: "$120.000" }],
  },
  {
    corta: "Lo más pedido", pregunta: "¿Qué me piden más?", respuesta: "Frenos",
    filas: [{ dato: "Frenos", valor: "18 chats" }, { dato: "Aceite", valor: "15 chats" }, { dato: "Scanner", valor: "9 chats" }],
  },
];

export const pasos = [
  { titulo: "Conecta tu WhatsApp", texto: "El mismo número que ya usas." },
  { titulo: "Carga precios y horas", texto: "Solo responde con lo que tú pones." },
  { titulo: "Escríbele como cliente", texto: "Si te gusta cómo atiende, la enciendes." },
];

/** Tarifa de Meta para Chile: confirmar en tu cuenta antes de publicar. */
export const meta = { respuestasPorChat: 5, gratisAlMes: 1000, usdPorMensaje: 0.02 };

/** Los pesos son referenciales (UF del 26-12-2026): actualízalos al cambiar la UF. */
export const planes = [
  {
    nombre: "Básico", uf: "0,9", pesos: "$37.500", chats: 150,
    incluye: ["Contesta tu WhatsApp", "Agenda las horas", "Recuerda la hora"],
  },
  {
    nombre: "Estándar", uf: "1,9", pesos: "$79.100", chats: 500,
    incluye: ["Todo lo del Básico", "Avisa que está listo", "Pide la reseña", "Avisa la mantención", "Embudo y consultas"],
  },
  {
    nombre: "Max", uf: "6", pesos: "$249.800", chats: 2500,
    incluye: ["Todo lo del Estándar", "Hasta 5 sucursales", "Un WhatsApp en cada una"],
  },
];

export const preguntas = [
  { p: "¿Tengo que cambiar mi número?", r: "No. Conectas tu número de WhatsApp Business y lo sigues usando en tu celular." },
  { p: "¿Y si da un precio equivocado?", r: "Solo usa los precios que tú cargas. Si falta uno, te pregunta a ti." },
  { p: "Ya uso un sistema en el taller", r: "Sigue con él. MecánicoApp atiende y agenda, tu sistema lleva el resto." },
  { p: "¿Hay otro cobro?", r: "Sí, el de Meta por usar WhatsApp. Se lo pagas directo a ellos. Puedes calcularlo junto a los planes." },
];
