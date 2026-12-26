import * as Yup from "yup";

export const solicitudSchema = Yup.object({
  nombre: Yup.string().trim().min(2, "Escribe tu nombre").max(80, "Es muy largo").required("Escribe tu nombre"),
  taller: Yup.string().trim().min(2, "Escribe tu taller y ciudad").max(120, "Es muy largo").required("Escribe tu taller y ciudad"),
  // Se guarda siempre como +569XXXXXXXX, lo escriban como lo escriban.
  whatsapp: Yup.string()
    .transform((v: string) => v.replace(/\D/g, "").replace(/^56/, "").replace(/^(9\d{8})$/, "+56$1"))
    .matches(/^\+569\d{8}$/, "Deben ser 9 dígitos y partir con 9")
    .required("Escribe tu WhatsApp"),
});

export type Campo = "nombre" | "taller" | "whatsapp";
export type EstadoSolicitud = { ok: boolean; error?: string; campos?: Partial<Record<Campo, string>> };
export type EnviarSolicitud = (form: FormData) => Promise<EstadoSolicitud>;

export const ERROR_ENVIO = "No se envió. Tus datos siguen aquí: prueba de nuevo en un momento.";
