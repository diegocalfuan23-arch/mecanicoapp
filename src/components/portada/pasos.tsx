"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Burbuja } from "./burbuja";
import { pasos, servicios } from "./contenido";

const numero = new Intl.NumberFormat("es-CL");

export function Pasos() {
  const [precios, setPrecios] = React.useState(() => servicios.map((s) => s.precio));
  const [elegido, setElegido] = React.useState(0);
  const precio = precios[elegido];

  function cambiar(i: number, texto: string) {
    const valor = Number(texto.replace(/\D/g, "").slice(0, 7));
    setPrecios((todos) => todos.map((p, j) => (j === i ? valor : p)));
  }

  return (
    <section id="como" className="mx-auto max-w-[1240px] px-5 pt-12 sm:px-6 lg:pt-16">
      <h2 className="max-w-[16ch] text-titulo">Tú pones los precios, ella los responde</h2>

      <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="pb-3 text-[15px] font-medium text-muted-foreground">Cambia un precio</p>
          <ul>
            {servicios.map((s, i) => (
              <li key={s.nombre} className="border-t last:border-b">
                <label className={cn("flex min-h-[76px] cursor-text items-center justify-between gap-4 transition-colors", elegido === i ? "text-foreground" : "text-foreground/65 hover:text-foreground")}>
                  <span className="font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{s.nombre}</span>
                  <span className={cn("flex h-12 w-[8.5rem] shrink-0 items-center rounded-xl border bg-white px-4 text-lg font-semibold tabular-nums transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/25", elegido === i ? "border-primary" : "border-input")}>
                    <span aria-hidden>$</span>
                    <input
                      inputMode="numeric"
                      aria-label={`Precio de ${s.nombre}`}
                      value={precios[i] ? numero.format(precios[i]) : ""}
                      placeholder="Vacío"
                      onFocus={() => setElegido(i)}
                      onChange={(e) => cambiar(i, e.target.value)}
                      className="w-full min-w-0 bg-transparent text-right caret-accent outline-none placeholder:font-medium placeholder:text-muted-foreground"
                    />
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div className="aura flex min-h-[330px] flex-col justify-center gap-2.5 rounded-[2rem] bg-muted p-6 sm:p-10">
          <Burbuja key={elegido} de="cliente" className="animate-mensaje text-lg shadow-puesto">{servicios[elegido].pregunta}</Burbuja>
          <div aria-live="polite" className="flex flex-col gap-2.5">
            <Burbuja key={`${elegido}-${precio > 0}`} de="taller" className="animate-mensaje bg-primary text-lg text-white">
              {precio > 0 ? `$${numero.format(precio)}. ¿Te agendo mañana?` : "Déjame confirmarlo con el taller y te aviso."}
            </Burbuja>
            {precio === 0 && <p className="animate-mensaje text-right font-semibold text-alerta">No inventa: te pregunta a ti.</p>}
          </div>
        </div>
      </div>

      <ol className="mt-12 grid gap-x-10 gap-y-6 sm:grid-cols-3 lg:mt-16">
        {pasos.map((p) => (
          <li key={p.titulo}>
            <h3 className="text-xl">{p.titulo}</h3>
            <p className="mt-1 text-muted-foreground">{p.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
