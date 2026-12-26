"use client";

import * as React from "react";
import { Deslizador } from "./ui/deslizador";
import { meta } from "./contenido";

const numero = new Intl.NumberFormat("es-CL");

export function Calculadora() {
  const [chats, setChats] = React.useState(300);
  const cobrados = Math.max(0, chats * meta.respuestasPorChat - meta.gratisAlMes);
  const usd = Math.round(cobrados * meta.usdPorMensaje);

  return (
    <div className="mt-2 grid items-center gap-x-12 gap-y-6 rounded-[1.5rem] border px-6 py-7 sm:px-9 lg:mt-3 lg:grid-cols-[minmax(0,1.6fr)_auto]">
      <div>
        <h3 className="text-2xl">¿Y cuánto cobra Meta?</h3>
        <div className="mt-3 flex items-center gap-5">
          <Deslizador className="flex-1" etiqueta="Conversaciones al mes" texto={`${chats} conversaciones`} min={50} max={1000} step={50} value={chats} onChange={setChats} />
          <p className="w-[4.5rem] shrink-0 text-right leading-tight">
            <span className="block font-display text-2xl font-semibold tabular-nums">{numero.format(chats)}</span>
            <span className="block text-sm text-muted-foreground">chats</span>
          </p>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Estimado con {meta.respuestasPorChat} respuestas por chat y {numero.format(meta.gratisAlMes)} mensajes gratis al mes.
        </p>
      </div>
      <div aria-live="polite" className="rounded-[1.25rem] bg-accent-soft px-7 py-5 lg:min-w-[250px]">
        <p className="font-display text-5xl leading-none font-semibold tracking-[-0.04em] tabular-nums">{usd === 0 ? "Nada" : `US$${numero.format(usd)}`}</p>
        <p className="mt-2 text-[15px] text-accent-ink">{usd === 0 ? "estás dentro de lo gratis" : "al mes, directo a Meta"}</p>
      </div>
    </div>
  );
}
