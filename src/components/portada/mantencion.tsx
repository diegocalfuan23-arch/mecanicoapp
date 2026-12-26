"use client";

import * as React from "react";
import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { Burbuja } from "./burbuja";
import { mantenciones } from "./contenido";
import { CalendarioIcono } from "./icono";

export function Mantencion() {
  return (
    <section className="px-3 pt-20 sm:px-6 lg:pt-28">
      <div className="mx-auto max-w-[1192px] rounded-[2rem] border bg-linear-to-br from-muted to-background p-2 shadow-puesto sm:p-3">
        <div className="px-4 pt-8 pb-8 sm:px-8 lg:pt-10">
          <h2 className="text-titulo">Vuelve cuando le toca</h2>
          <p className="mt-3 text-xl text-muted-foreground">La IA lleva la cuenta y escribe sola.</p>
        </div>
        <Tabs.Root defaultValue={mantenciones[0].nombre} orientation="vertical" className="grid gap-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <Tabs.List activateOnFocus aria-label="Próximas mantenciones" className="flex flex-col gap-1 rounded-[1.4rem] bg-white p-2 shadow-puesto">
            {mantenciones.map((m) => (
              <Tabs.Tab
                key={m.nombre}
                value={m.nombre}
                className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 rounded-2xl px-3 py-3.5 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring data-active:bg-accent-soft sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_7.5rem] sm:px-4"
              >
                <Avatar nombre={m.nombre} />
                <span className="min-w-0 leading-tight">
                  <span className="block font-semibold">{m.nombre}</span>
                  <span className="block truncate text-[15px] text-muted-foreground">{m.trabajo}</span>
                </span>
                <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-foreground/10 max-sm:hidden">
                  <span className={cn("block h-full rounded-full", m.avance === 100 ? "bg-primary" : "bg-accent/60")} style={{ width: `${m.avance}%` }} />
                </span>
                <span className={cn("justify-self-end text-[15px]", m.avance === 100 ? "rounded-full bg-primary px-3 py-1 font-semibold text-white" : "text-muted-foreground")}>{m.cuando}</span>
              </Tabs.Tab>
            ))}
          </Tabs.List>
          {mantenciones.map((m) => (
            <Tabs.Panel key={m.nombre} value={m.nombre} className="flex min-h-[320px] flex-col justify-end gap-2 rounded-[1.4rem] bg-white bg-linear-to-b from-muted to-muted/60 p-4 shadow-puesto outline-none focus-visible:ring-3 focus-visible:ring-ring sm:p-5">
              {m.avance < 100 && (
                <p className="mb-auto flex items-center gap-2 text-[15px] font-medium text-muted-foreground">
                  <CalendarioIcono className="size-5" />
                  Se envía {m.cuando.toLowerCase()}
                </p>
              )}
              {m.mensajes.map((x, i) => (
                <Burbuja key={i} de={x.de} className={cn("animate-mensaje", m.avance < 100 && "border border-dashed border-accent bg-white")} style={{ animationDelay: `${i * 250}ms` }}>
                  {x.texto}
                </Burbuja>
              ))}
            </Tabs.Panel>
          ))}
        </Tabs.Root>
      </div>
    </section>
  );
}
