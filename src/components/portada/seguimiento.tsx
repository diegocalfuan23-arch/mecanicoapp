"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { Burbuja } from "./burbuja";
import { momentos } from "./contenido";

/** Un solo chat que sigue creciendo: lo que pasa con un cliente después de agendar. */
export function Seguimiento() {
  const seccion = React.useRef<HTMLElement>(null);
  const hilo = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);
  const [actual, setActual] = React.useState(0);
  const [solo, setSolo] = React.useState(true);
  const ultimo = momentos.length - 1;

  React.useEffect(() => {
    const ojo = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    if (seccion.current) ojo.observe(seccion.current);
    return () => ojo.disconnect();
  }, []);

  // Avanza por su cuenta hasta que alguien elige un momento.
  React.useEffect(() => {
    if (!visible || !solo || actual === ultimo) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setActual((n) => n + 1), 3200);
    return () => clearTimeout(id);
  }, [visible, solo, actual, ultimo]);

  React.useEffect(() => {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hilo.current?.scrollTo({ top: hilo.current.scrollHeight, behavior: quieto ? "auto" : "smooth" });
  }, [actual]);

  return (
    <section ref={seccion} aria-labelledby="titulo-seguimiento" className="mx-auto grid max-w-[1240px] items-center gap-x-16 gap-y-10 px-5 pt-24 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:pt-36">
      <div>
        <h2 id="titulo-seguimiento" className="max-w-[13ch] text-titulo">Después de agendar, sigue sola</h2>
        <ol className="mt-9 lg:mt-12">
          {momentos.map((m, i) => (
            <li key={m.titulo} className="relative pl-9 sm:pl-12">
              {i < ultimo && (
                <span aria-hidden className="absolute top-9 bottom-[-1.75rem] left-[7px] w-0.5 overflow-hidden rounded-full bg-border">
                  <span className={cn("block size-full origin-top bg-primary transition-transform duration-700 ease-suave", i < actual ? "scale-y-100" : "scale-y-0")} />
                </span>
              )}
              <span aria-hidden className={cn("absolute top-[1.6rem] left-0 size-4 rounded-full border-[3px] bg-white transition-colors duration-500", i <= actual ? "border-primary" : "border-foreground/20", i === actual && "bg-primary")} />
              <button
                type="button"
                aria-current={i === actual ? "step" : undefined}
                onClick={() => {
                  setSolo(false);
                  setActual(i);
                }}
                className="group w-full cursor-pointer rounded-xl py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span className={cn("block text-[15px] font-medium transition-colors", i === actual ? "text-accent-ink" : "text-muted-foreground")}>{m.cuando}</span>
                <span className={cn("block font-display text-[1.6rem] leading-tight font-semibold tracking-[-0.03em] transition-colors sm:text-[2.1rem]", i === actual ? "text-foreground" : "text-foreground/60 group-hover:text-foreground")}>{m.titulo}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="aura mx-auto w-full max-w-[520px] rounded-[2.5rem] bg-muted px-4 pt-8 sm:px-14 sm:pt-12">
        <div className="overflow-hidden rounded-t-[2.4rem] border-[9px] border-b-0 border-white bg-white shadow-panel">
          <div className="flex items-center gap-3 border-b px-4 pt-2 pb-3">
            <Avatar nombre="Rosa" />
            <p className="leading-tight">
              <span className="block font-display text-lg font-semibold">Rosa</span>
              <span className="block text-sm text-muted-foreground">Yaris 2017</span>
            </p>
          </div>
          <div ref={hilo} tabIndex={0} role="log" aria-label="Conversación con Rosa" className="flex h-[400px] flex-col gap-2 overflow-y-auto overscroll-contain bg-muted/70 px-3 py-4 outline-none [scrollbar-width:none] focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset sm:h-[460px]">
            <span aria-hidden className="mt-auto" />
            {momentos.slice(0, actual + 1).map((m) => (
              <React.Fragment key={m.titulo}>
                <p className="pt-3 pb-1 text-center text-sm text-muted-foreground">{m.hora}</p>
                {m.mensajes.map((x, i) => (
                  <Burbuja key={i} de={x.de} className="animate-mensaje" style={{ animationDelay: `${i * 350}ms` }}>
                    {x.texto}
                  </Burbuja>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
