"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { consultas } from "./contenido";

/** Preguntas del dueño sobre su propio taller. */
export function Consulta() {
  const [elegida, setElegida] = React.useState(0);
  const actual = consultas[elegida];

  return (
    <div className="grid items-end gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col items-start gap-2">
        {consultas.map((c, i) => (
          <button
            key={c.pregunta}
            type="button"
            aria-pressed={i === elegida}
            onClick={() => setElegida(i)}
            className={cn(
              "min-h-11 cursor-pointer rounded-[1.15rem] px-4 py-2.5 text-left text-base leading-snug transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
              i === elegida ? "bg-primary font-medium text-white" : "bg-white/70 hover:bg-white",
            )}
          >
            {c.pregunta}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="min-h-[212px] rounded-2xl bg-background px-5 py-4 shadow-puesto">
        <div key={elegida} className="animate-mensaje">
          <p className="font-display text-xl font-semibold tracking-[-0.02em]">{actual.respuesta}</p>
          <dl className="mt-2">
            {actual.filas.map((f) => (
              <div key={f.dato} className="flex items-baseline justify-between gap-4 border-b py-2.5 last:border-b-0">
                <dt className="text-[15px]">{f.dato}</dt>
                <dd className="text-right text-[15px] text-muted-foreground tabular-nums">{f.valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
