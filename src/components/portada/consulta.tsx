"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { consultas } from "./contenido";
import { MicrofonoIcono } from "./icono";

/** Preguntas del dueño sobre su propio taller. */
export function Consulta() {
  const [elegida, setElegida] = React.useState(0);
  const [letras, setLetras] = React.useState(consultas[0].pregunta.length);
  const actual = consultas[elegida];
  const escrita = letras >= actual.pregunta.length;

  React.useEffect(() => {
    if (escrita) return;
    const id = setTimeout(() => setLetras((n) => n + 1), 28);
    return () => clearTimeout(id);
  }, [escrita, letras]);

  function preguntar(i: number) {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setElegida(i);
    setLetras(quieto ? Infinity : 0);
  }

  return (
    <section aria-labelledby="titulo-consulta" className="mt-12 bg-linear-to-b from-background via-(--aura-2)/55 to-background px-5 py-20 sm:px-6 lg:mt-24 lg:py-32">
      <div className="mx-auto grid max-w-[1192px] gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <h2 id="titulo-consulta" className="max-w-[12ch] text-titulo">Pregúntale por tu taller</h2>
          <p className="mt-4 text-xl text-muted-foreground">Escríbele o háblale.</p>
          <p className="mt-10 flex min-h-18 items-center justify-between gap-4 rounded-[1.75rem] bg-white py-3 pr-3 pl-6 text-lg font-medium shadow-panel sm:text-xl">
            <span>
              <span className="sr-only">{actual.pregunta}</span>
              <span aria-hidden>
                {actual.pregunta.slice(0, letras)}
                {!escrita && <span className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-primary" />}
              </span>
            </span>
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-white">
              <MicrofonoIcono className="size-5" />
            </span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {consultas.map((c, i) => (
              <button
                key={c.pregunta}
                type="button"
                aria-pressed={i === elegida}
                onClick={() => preguntar(i)}
                className={cn(
                  "min-h-11 cursor-pointer rounded-full px-4 text-[15px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  i === elegida ? "bg-white text-accent-ink" : "bg-white/45 hover:bg-white",
                )}
              >
                {c.corta}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite" className="min-h-[300px]">
          {escrita && (
            <div key={elegida} className="animate-mensaje">
              <p className="font-display text-[3.25rem] leading-none font-semibold tracking-[-0.045em] text-accent-ink sm:text-7xl">{actual.respuesta}</p>
              <dl className="mt-7">
                {actual.filas.map((f) => (
                  <div key={f.dato} className="flex items-baseline justify-between gap-4 border-t border-foreground/12 py-3.5 text-lg">
                    <dt>{f.dato}</dt>
                    <dd className="text-right font-medium tabular-nums">{f.valor}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
