"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { meta, planes } from "./contenido";
import { CheckIcono } from "./icono";
import { boton } from "./ui/boton";
import { Deslizador } from "./ui/deslizador";

const numero = new Intl.NumberFormat("es-CL");

export function Precio() {
  const [chats, setChats] = React.useState(300);
  // El plan más chico al que le alcanzan esas conversaciones.
  const calza = planes.find((p) => chats <= p.chats) ?? planes[planes.length - 1];
  const usd = Math.round(Math.max(0, chats * meta.respuestasPorChat - meta.gratisAlMes) * meta.usdPorMensaje);

  return (
    <section id="precio" className="px-3 pt-24 sm:px-6 lg:pt-36">
      <div className="mx-auto max-w-[1192px]">
        <h2 className="text-center text-titulo">Elige según tus chats</h2>
        <p className="mt-4 text-center text-xl text-muted-foreground">14 días gratis, sin tarjeta.</p>

        <div className="mt-10 rounded-[2rem] border border-white bg-background p-2 shadow-panel ring-1 ring-border sm:p-3">
          <div className="grid items-center gap-x-12 gap-y-5 px-4 pt-5 pb-7 sm:px-7 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl">¿Cuántos chats recibes al mes?</h3>
                <p className="font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums">{numero.format(chats)}</p>
              </div>
              <Deslizador className="mt-1" etiqueta="Chats al mes" texto={`${chats} chats, plan ${calza.nombre}`} min={50} max={2500} step={50} value={chats} onChange={setChats} />
              <p className="text-[15px] font-medium text-accent-ink lg:hidden">Te calza el plan {calza.nombre}</p>
            </div>
            <div aria-live="polite" className="flex items-center justify-between gap-5 rounded-[1.25rem] bg-muted px-5 py-4 lg:min-w-[300px]">
              <p className="text-[15px] leading-tight text-muted-foreground">
                WhatsApp se paga
                <br />
                aparte, a Meta
              </p>
              <p className="font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums">{usd === 0 ? "Nada" : `US$${numero.format(usd)}`}
                {usd > 0 && <span className="ml-1 text-base font-medium tracking-normal text-muted-foreground">al mes</span>}
              </p>
            </div>
          </div>

          <ul className="grid gap-2 lg:grid-cols-3 lg:gap-3">
            {planes.map((p) => {
              const elegido = p === calza;
              return (
                <li
                  key={p.nombre}
                  className={cn(
                    "relative flex flex-col rounded-[1.5rem] bg-muted p-6 transition-shadow duration-300 sm:p-8",
                    elegido && "aura shadow-puesto ring-2 ring-primary",
                  )}
                >
                  <div className="flex min-h-8 items-center justify-between gap-3">
                    <h3 className="text-2xl">{p.nombre}</h3>
                    {elegido && <span className="animate-mensaje rounded-full bg-primary px-3 py-1 text-sm font-semibold text-white">Te calza</span>}
                  </div>
                  <p className="mt-5 font-display text-[4rem] leading-none font-semibold tracking-[-0.05em] tabular-nums">
                    {p.uf} <span className="text-3xl tracking-[-0.03em]">UF</span>
                  </p>
                  <p className="mt-2 text-muted-foreground">al mes más IVA, unos {p.pesos}</p>
                  <p className="mt-6 border-t border-foreground/10 pt-5 text-lg font-semibold">Hasta {numero.format(p.chats)} chats al mes</p>
                  <ul className="mt-3 mb-8 flex flex-col gap-2.5">
                    {p.incluye.map((x) => (
                      <li key={x} className="flex items-center gap-2.5">
                        <CheckIcono className="size-5 shrink-0 text-primary" strokeWidth={2.4} />
                        {x}
                      </li>
                    ))}
                  </ul>
                  <a href="#acceso" aria-label={`Probar gratis el plan ${p.nombre}`} className={cn(boton({ size: "lg", variant: elegido ? "default" : "outline" }), "mt-auto w-full")}>
                    Probar gratis
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="px-4 pt-5 pb-3 text-center text-sm text-muted-foreground">
            Cobro de Meta estimado con {meta.respuestasPorChat} respuestas por chat y {numero.format(meta.gratisAlMes)} mensajes gratis al mes.
          </p>
        </div>
      </div>
    </section>
  );
}
