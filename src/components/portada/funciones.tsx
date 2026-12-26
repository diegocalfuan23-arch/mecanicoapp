"use client";

import * as React from "react";
import { CheckIcono, EstrellaIcono } from "./icono";
import { Boton } from "./ui/boton";
import { cn } from "@/lib/utils";
import { Burbuja } from "./burbuja";
import { Consulta } from "./consulta";

function Funcion({ titulo, className, children }: { titulo: string; className?: string; children: React.ReactNode }) {
  return (
    <article className={cn("flex flex-col justify-between gap-7 rounded-[2rem] lg:gap-10 p-6 sm:p-8", className)}>
      <h3 className="max-w-[16ch] text-[1.75rem] leading-[1.1] sm:text-[2rem]">{titulo}</h3>
      {children}
    </article>
  );
}

export function Funciones() {
  const [hora, setHora] = React.useState<"confirma" | "cambia" | null>(null);
  const [listo, setListo] = React.useState(false);
  const [nota, setNota] = React.useState(0);

  return (
    <section aria-label="Funciones" className="mx-auto grid max-w-[1240px] gap-4 px-3 pt-20 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-5 lg:pt-28">
      <Funcion titulo="Pregúntale por tu taller" className="bg-linear-to-br from-(--aura-2) to-(--aura-2)/35 md:col-span-2 lg:col-span-7">
        <Consulta />
      </Funcion>

      <Funcion titulo="Confirma la hora el día antes" className="border shadow-puesto lg:col-span-5">
        <div className="flex min-h-[188px] flex-col justify-end gap-2.5" aria-live="polite">
          <Burbuja de="taller">Hola, Carla. Mañana a las 10:00 vemos tus frenos. ¿Vienes?</Burbuja>
          {hora ? (
            <>
              <Burbuja de="cliente" className="animate-mensaje">{hora === "confirma" ? "Sí, voy" : "No alcanzo a esa hora"}</Burbuja>
              <Burbuja de="taller" className="animate-mensaje" style={{ animationDelay: "350ms" }}>
                {hora === "confirma" ? "Te esperamos." : "Sin problema. ¿El viernes a las 9:00?"}
              </Burbuja>
            </>
          ) : (
            <div className="flex flex-wrap justify-end gap-2">
              <Boton variant="outline" onClick={() => setHora("confirma")}>Sí, voy</Boton>
              <Boton variant="outline" onClick={() => setHora("cambia")}>Cambiar hora</Boton>
            </div>
          )}
        </div>
      </Funcion>

      <Funcion titulo="Avisa que el auto está listo" className="bg-linear-to-br from-(--aura-1) to-(--aura-1)/35 lg:col-span-5">
        <div className="flex min-h-[140px] flex-col justify-end gap-4 md:min-h-[172px]" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background py-3 pr-3 pl-5">
            <span className="font-semibold">Spark de Rosa</span>
            <Boton aria-pressed={listo} onClick={() => setListo(!listo)} className={cn(listo && "bg-[#1f6240] hover:bg-[#1a5235]")}>
              {listo && <CheckIcono aria-hidden strokeWidth={3} />}
              {listo ? "Listo" : "Marcar listo"}
            </Boton>
          </div>
          {listo && <Burbuja de="taller" className="animate-mensaje bg-background">Hola, Rosa. Tu Spark está listo para retirar.</Burbuja>}
        </div>
      </Funcion>

      <Funcion titulo="Pregunta cómo quedó y pide la reseña" className="bg-linear-to-br from-(--aura-3) to-(--aura-3)/40 md:col-span-2 lg:col-span-7">
        <div className="flex min-h-[140px] flex-col justify-end gap-4 lg:min-h-[172px]">
          <div role="radiogroup" aria-label="Nota del cliente" className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={nota === n}
                aria-label={`${n} de 5`}
                onClick={() => setNota(n)}
                className="grid h-13 w-full max-w-13 cursor-pointer place-items-center rounded-full transition-transform outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring"
              >
                <EstrellaIcono aria-hidden className={cn("size-9 ", n <= nota ? "fill-accent stroke-accent" : "fill-background stroke-foreground/35")} strokeWidth={1.6} />
              </button>
            ))}
          </div>
          <div aria-live="polite" className="flex flex-col gap-2.5">
            {nota === 0 && <p className="text-muted-foreground">Ponle nota como si fueras el cliente.</p>}
            {nota > 0 && (
              <Burbuja key={nota > 3 ? "bien" : "mal"} de="taller" className="ml-0 animate-mensaje bg-background">
                {nota > 3 ? "¡Gracias! ¿Nos dejas tu reseña en Google?" : "Lamentamos eso. El taller te llama hoy. También puedes dejar tu reseña en Google."}
              </Burbuja>
            )}
            {nota > 0 && nota <= 3 && <p className="animate-mensaje font-semibold text-alerta">Y a ti te avisa al tiro.</p>}
          </div>
        </div>
      </Funcion>
    </section>
  );
}
