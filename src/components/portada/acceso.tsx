"use client";

import * as React from "react";
import { AlertaIcono, CargandoIcono } from "./icono";
import { Boton } from "./ui/boton";
import { Burbuja } from "./burbuja";
import Link from "next/link";
import { ERROR_ENVIO, type Campo, type EnviarSolicitud, type EstadoSolicitud } from "./solicitud";

const campos: ({ id: Campo; etiqueta: string } & React.ComponentProps<"input">)[] = [
  { id: "nombre", etiqueta: "Tu nombre", autoComplete: "name" },
  { id: "taller", etiqueta: "Taller y ciudad", autoComplete: "organization" },
  { id: "whatsapp", etiqueta: "WhatsApp", autoComplete: "tel", type: "tel", placeholder: "9 1234 5678" },
];

export function Acceso({ enviar }: { enviar: EnviarSolicitud }) {
  const [estado, setEstado] = React.useState<EstadoSolicitud>({ ok: false });
  const [taller, setTaller] = React.useState("");
  const [enviando, iniciar] = React.useTransition();

  // onSubmit en vez de action: así no se borra lo escrito si hay un error.
  function alEnviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const datos = new FormData(form);
    iniciar(async () => {
      try {
        const nuevo = await enviar(datos);
        setEstado(nuevo);
        const primero = campos.find((c) => nuevo.campos?.[c.id]);
        if (primero) form.querySelector<HTMLInputElement>(`#${primero.id}`)?.focus();
      } catch {
        setEstado({ ok: false, error: ERROR_ENVIO });
      }
    });
  }

  return (
    <section id="acceso" className="px-3 pb-3 sm:px-6 sm:pb-6">
      <div className="mx-auto grid max-w-[1192px] gap-10 aura rounded-[2rem] border bg-white p-2 sm:p-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-10 px-4 pt-8 sm:px-8 lg:pt-12 lg:pb-8">
          <div>
            <h2 className="max-w-[12ch] text-titulo">Pruébalo en tu taller</h2>
            <p className="mt-4 text-xl text-muted-foreground">14 días gratis, sin tarjeta. Lo dejamos andando contigo.</p>
          </div>
          {/* El saludo cambia mientras escriben el nombre de su taller */}
          <div className="flex max-w-md flex-col gap-2 pb-4">
            <Burbuja de="cliente" className="bg-white shadow-puesto">Hola, ¿tienen hora esta semana?</Burbuja>
            <Burbuja de="taller" className="bg-primary text-white wrap-anywhere">
              Hola, gracias por escribir a <strong className="font-semibold">{taller.split(",")[0].trim() || "tu taller"}</strong>. ¿Qué le pasa al auto?
            </Burbuja>
          </div>
        </div>
        <div className="rounded-[1.25rem] bg-white p-6 shadow-puesto sm:p-9">
          {estado.ok ? (
            <div role="status" className="flex h-full min-h-[320px] flex-col justify-center">
              <h3 className="text-4xl text-primary">Listo, te anotamos</h3>
              <p className="mt-3 text-xl text-muted-foreground">Te escribimos por WhatsApp para dejarlo andando.</p>
            </div>
          ) : (
              <form onSubmit={alEnviar} className="flex flex-col gap-5">
                {campos.map(({ id, etiqueta, ...campo }) => (
                  <div key={id} className="flex flex-col gap-1.5">
                    <label htmlFor={id} className="text-[15px] font-semibold">{etiqueta}</label>
                    <input
                      {...campo}
                      id={id}
                      name={id}
                      required
                      maxLength={120}
                      onChange={id === "taller" ? (e) => setTaller(e.target.value) : undefined}
                      className="h-13 w-full min-w-0 rounded-xl border border-input bg-background px-4 text-[17px] caret-accent transition-shadow outline-none placeholder:text-muted-foreground hover:border-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 aria-invalid:border-alerta"
                      aria-invalid={!!estado.campos?.[id]}
                      aria-describedby={estado.campos?.[id] ? `${id}-error` : undefined}
                    />
                    {estado.campos?.[id] && (
                      <p id={`${id}-error`} className="flex items-center gap-1.5 text-[15px] font-semibold text-alerta">
                        <AlertaIcono aria-hidden className="size-4.5 shrink-0" />
                        {estado.campos[id]}
                      </p>
                    )}
                  </div>
                ))}
                <input type="text" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px]" />
                {estado.error && <p role="alert" className="font-semibold text-alerta">{estado.error}</p>}
                <Boton type="submit" size="lg" disabled={enviando}>
                  {enviando && <CargandoIcono aria-hidden className="animate-spin" />}
                  Pedir mi prueba gratis
                </Boton>
                <p className="text-sm text-muted-foreground">
                  Solo usamos tus datos para contactarte.{" "}
                  <Link href="/privacidad" className="underline underline-offset-4">Privacidad</Link>
                </p>
              </form>
          )}
        </div>
      </div>
    </section>
  );
}
