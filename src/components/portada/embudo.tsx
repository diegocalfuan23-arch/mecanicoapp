"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { avances, etapas, oportunidades } from "./contenido";
import { VolverIcono } from "./icono";
import { Boton } from "./ui/boton";

const pesos = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

export function Embudo() {
  const seccion = React.useRef<HTMLElement>(null);
  const [visible, setVisible] = React.useState(false);
  const [paso, setPaso] = React.useState(0);
  const lista = React.useRef<HTMLDivElement>(null);
  const lugares = React.useRef(new Map<string, { x: number; y: number }>());
  const termino = paso >= avances.length;

  React.useEffect(() => {
    const ojo = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (seccion.current) ojo.observe(seccion.current);
    return () => ojo.disconnect();
  }, []);

  // Las tarjetas avanzan solo mientras la sección está a la vista.
  React.useEffect(() => {
    if (!visible || termino) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setPaso((p) => (quieto ? avances.length : p + 1)), quieto ? 0 : 2200);
    return () => clearTimeout(id);
  }, [visible, paso, termino]);

  // Cada tarjeta se desliza desde donde estaba hasta su nueva columna.
  React.useLayoutEffect(() => {
    const caja = lista.current;
    if (!caja) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = caja.getBoundingClientRect();
    for (const el of caja.querySelectorAll<HTMLElement>("[data-cliente]")) {
      const nombre = el.dataset.cliente!;
      const r = el.getBoundingClientRect();
      const ahora = { x: r.left - base.left, y: r.top - base.top };
      const antes = lugares.current.get(nombre);
      if (antes && !quieto && (antes.x !== ahora.x || antes.y !== ahora.y)) {
        el.animate(
          [{ transform: `translate(${antes.x - ahora.x}px, ${antes.y - ahora.y}px)`, zIndex: 10 }, { transform: "none", zIndex: 10 }],
          { duration: 750, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        );
      }
      lugares.current.set(nombre, ahora);
    }
  }, [paso]);

  const hechos = avances.slice(0, paso);
  const ultimo = hechos.at(-1);
  // Quien se movió recién queda primero en su columna.
  const tarjetas = oportunidades
    .map((o) => {
      const i = hechos.findLastIndex((a) => a.nombre === o.nombre);
      return { ...o, etapa: i < 0 ? o.etapa : hechos[i].a, orden: i };
    })
    .sort((a, b) => b.orden - a.orden);

  return (
    <section ref={seccion} aria-labelledby="titulo-embudo" className="mx-auto max-w-[1240px] px-3 pt-20 sm:px-6 lg:pt-28">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-2 sm:px-6">
      <h2 id="titulo-embudo" className="text-titulo">Cada cliente avanza solo</h2>
      <p className="text-xl text-muted-foreground lg:max-w-[22ch]">Ves quién preguntó, quién cotizó y quién viene.</p>
      </div>

      <div className="mt-10 rounded-[2rem] border border-white bg-muted p-2 shadow-panel ring-1 ring-border sm:p-3">
        <div className="flex min-h-14 items-center justify-between gap-3 pr-1 pb-2 pl-3 sm:pl-4">
          <p className="flex min-w-0 items-center gap-2.5 text-[15px] font-medium">
            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", termino ? "bg-foreground/25" : "animate-late bg-accent")} />
            <span key={paso} className="animate-mensaje">{ultimo ? ultimo.aviso : "La IA está conversando"}</span>
          </p>
          <Boton variant="ghost" onClick={() => setPaso(0)} className={cn(!termino && "invisible")}>
            <VolverIcono />
            Repetir
          </Boton>
        </div>
        <div ref={lista} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {etapas.map((etapa) => {
            const suyas = tarjetas.filter((t) => t.etapa === etapa);
            return (
              <div key={etapa} className="min-h-[285px] min-w-0 rounded-[1.4rem] bg-white p-2 lg:min-h-[300px]">
                <div className="px-2 pt-2 pb-3">
                  <h3 className="flex items-center justify-between text-lg tracking-[-0.02em]">
                    {etapa}
                    <span className="text-[15px] font-medium tracking-normal text-muted-foreground tabular-nums">{suyas.length}</span>
                  </h3>
                  <p className="text-sm text-muted-foreground tabular-nums">{pesos.format(suyas.reduce((n, t) => n + t.monto, 0))}</p>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {suyas.map((t) => (
                    <li
                      key={t.nombre}
                      data-cliente={t.nombre}
                      className={cn(
                        "relative flex items-center gap-2.5 rounded-2xl p-2.5 transition-colors duration-500 sm:p-3",
                        ultimo?.nombre === t.nombre ? "bg-primary text-white shadow-boton" : "bg-muted",
                      )}
                    >
                      <Avatar nombre={t.nombre} className="size-9 text-sm max-sm:hidden" />
                      <span className="min-w-0 leading-tight">
                        <span className="block truncate font-semibold">{t.nombre}</span>
                        <span className={cn("block truncate text-sm", ultimo?.nombre === t.nombre ? "text-white/85" : "text-muted-foreground")}>{t.trabajo}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-5 text-center text-sm text-muted-foreground">Clientes y montos de ejemplo.</p>
    </section>
  );
}
