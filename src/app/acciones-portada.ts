"use server";

import { after } from "next/server";
import * as Yup from "yup";
import { ERROR_ENVIO, solicitudSchema, type Campo, type EstadoSolicitud } from "@/components/portada/solicitud";
import { db } from "@/db";
import { interesado } from "@/db/schema";
import { avisarInteresado } from "@/lib/correo";

/** Guarda a quien pide su prueba en la portada y avisa por correo. */
export async function solicitarAcceso(form: FormData): Promise<EstadoSolicitud> {
  // Campo trampa: una persona no lo ve, un bot lo llena.
  if (form.get("sitio")) return { ok: true };

  try {
    const datos = await solicitudSchema.validate(Object.fromEntries(form), { abortEarly: false, stripUnknown: true });

    // Si vuelve a escribir con el mismo número, se actualiza en vez de duplicarse.
    await db
      .insert(interesado)
      .values({ id: crypto.randomUUID(), ...datos })
      .onConflictDoUpdate({
        target: interesado.whatsapp,
        set: { nombre: datos.nombre, taller: datos.taller, updatedAt: new Date() },
      });

    // Ya quedó guardado: si el correo falla, la persona no ve un error.
    after(() => avisarInteresado(datos));
    return { ok: true };
  } catch (e) {
    if (e instanceof Yup.ValidationError) {
      const campos: EstadoSolicitud["campos"] = {};
      for (const { path, message } of e.inner) if (path) campos[path as Campo] ??= message;
      return { ok: false, campos };
    }
    console.error("[portada] No se guardó el interesado:", e);
    return { ok: false, error: ERROR_ENVIO };
  }
}
