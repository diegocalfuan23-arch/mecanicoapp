import { Resend } from "resend";

/**
 * Envío de correos con Resend.
 *
 * Sin RESEND_API_KEY no se manda nada y se deja el enlace en el log:
 * así el registro y el login siguen funcionando en desarrollo sin
 * obligar a configurar el correo.
 */
const clave = process.env.RESEND_API_KEY;
const resend = clave ? new Resend(clave) : null;

/** Dominio verificado en Resend; el de pruebas si no hay uno propio. */
const REMITENTE =
  process.env.CORREO_REMITENTE ?? "MecanicoApp <onboarding@resend.dev>";

export async function enviarRecuperacion({
  para,
  nombre,
  url,
}: {
  para: string;
  nombre: string;
  url: string;
}) {
  if (!resend) {
    console.warn(
      `[correo] Sin RESEND_API_KEY. Enlace para ${para}:\n${url}`
    );
    return;
  }

  const { error } = await resend.emails.send({
    from: REMITENTE,
    to: para,
    subject: "Recuperar tu contraseña — MecanicoApp",
    // Texto plano además del HTML: algunos clientes de correo lo
    // prefieren, y ayuda a no caer en spam.
    text: `Hola ${nombre},

Para cambiar tu contraseña de MecanicoApp entra acá:
${url}

El enlace sirve por una hora. Si no pediste esto, ignora el correo:
tu contraseña sigue siendo la misma.`,
    html: `
      <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; color: #1a1a1a;">
        <p style="font-size: 18px; font-weight: 600; margin: 0 0 24px;">
          Mecanico<span style="color: #c2410c;">App</span>
        </p>
        <p style="font-size: 16px; line-height: 1.6; margin: 0 0 16px;">
          Hola ${nombre},
        </p>
        <p style="font-size: 16px; line-height: 1.6; margin: 0 0 24px;">
          Para cambiar tu contraseña, toca el botón:
        </p>
        <a href="${url}"
           style="display: inline-block; background: #c2410c; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 500;">
          Cambiar mi contraseña
        </a>
        <p style="font-size: 14px; line-height: 1.6; color: #666; margin: 24px 0 0;">
          El enlace sirve por una hora. Si no pediste esto, ignora el
          correo: tu contraseña sigue siendo la misma.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("[correo] No se pudo enviar la recuperación:", error);
    throw new Error("No se pudo enviar el correo.");
  }
}

export async function enviarInvitacionEquipo({
  para,
  nombre,
  taller,
  url,
}: {
  para: string;
  nombre: string;
  /** Nombre del taller que invita, para que el correo no llegue "de la nada". */
  taller: string;
  url: string;
}) {
  if (!resend) {
    console.warn(
      `[correo] Sin RESEND_API_KEY. Invitación para ${para}:\n${url}`
    );
    return;
  }

  const { error } = await resend.emails.send({
    from: REMITENTE,
    to: para,
    subject: `${taller} te invitó a MecanicoApp`,
    text: `Hola ${nombre},

${taller} te invitó a unirte a su taller en MecanicoApp. Para crear tu cuenta entra acá:
${url}

El enlace sirve por 7 días. Si no esperabas esta invitación, ignora el correo.`,
    html: `
      <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; color: #1a1a1a;">
        <p style="font-size: 18px; font-weight: 600; margin: 0 0 24px;">
          Mecanico<span style="color: #c2410c;">App</span>
        </p>
        <p style="font-size: 16px; line-height: 1.6; margin: 0 0 16px;">
          Hola ${nombre},
        </p>
        <p style="font-size: 16px; line-height: 1.6; margin: 0 0 24px;">
          <strong>${taller}</strong> te invitó a unirte a su taller en MecanicoApp.
        </p>
        <a href="${url}"
           style="display: inline-block; background: #c2410c; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 500;">
          Crear mi cuenta
        </a>
        <p style="font-size: 14px; line-height: 1.6; color: #666; margin: 24px 0 0;">
          El enlace sirve por 7 días. Si no esperabas esta invitación,
          ignora el correo.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("[correo] No se pudo enviar la invitación:", error);
    throw new Error("No se pudo enviar el correo.");
  }
}

/** Aviso interno: alguien pidió su prueba en la portada. */
export async function avisarInteresado({
  nombre,
  taller,
  whatsapp,
}: {
  nombre: string;
  taller: string;
  whatsapp: string;
}) {
  const para = process.env.CORREO_AVISOS;
  if (!resend || !para) {
    console.warn(
      "[correo] Falta RESEND_API_KEY o CORREO_AVISOS. El interesado quedó guardado, sin aviso."
    );
    return;
  }

  // Solo texto plano: son datos que escribió un desconocido.
  const { error } = await resend.emails.send({
    from: REMITENTE,
    to: para,
    subject: "Nuevo interesado en MecanicoApp",
    text: `${nombre}
${taller}
${whatsapp}

Escríbele: https://wa.me/${whatsapp.replace("+", "")}`,
  });

  if (error) console.error("[correo] No se pudo avisar del interesado:", error);
}
