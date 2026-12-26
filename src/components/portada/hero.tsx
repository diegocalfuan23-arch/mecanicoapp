"use client";

import * as React from "react";
import { PlayIcono, TelefonoIcono } from "./icono";
import { Boton, boton } from "./ui/boton";
import { Tabs } from "@base-ui/react/tabs";
import { citas } from "./contenido";
import { Agenda } from "./agenda";
import { Conversacion } from "./conversacion";

const libre = citas.find((c) => c.libre)!;

export function Hero() {
  const [hora, setHora] = React.useState(libre.hora);
  const [vistos, setVistos] = React.useState(0);
  const chat = React.useRef<HTMLDivElement>(null);
  const agendado = vistos >= libre.mensajes.length;

  // La conversación avanza sola y al final la hora aparece en la agenda.
  React.useEffect(() => {
    if (hora !== libre.hora || agendado) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setVistos((v) => (quieto ? libre.mensajes.length : v + 1)), quieto ? 0 : vistos === 0 ? 700 : 1300);
    return () => clearTimeout(id);
  }, [hora, vistos, agendado]);

  function elegir(h: string) {
    setHora(h);
    requestAnimationFrame(() => {
      const caja = chat.current?.getBoundingClientRect();
      if (caja && caja.top > window.innerHeight * 0.55) chat.current?.scrollIntoView({ block: "center" });
    });
  }

  function verDemo() {
    setVistos(0);
    elegir(libre.hora);
  }

  return (
    <section id="inicio" className="aura -mt-19 px-3 pt-19 sm:-mt-20 sm:px-6 sm:pt-20">
      <div className="mx-auto max-w-[1192px]">
        <div className="flex flex-col items-center px-2 pt-12 pb-12 text-center lg:pt-16 lg:pb-14">
          <p className="flex items-center gap-2 rounded-full border border-white bg-white/70 py-1.5 pr-4 pl-2 text-[15px] font-medium shadow-puesto">
            <span className="grid size-6 place-items-center rounded-full bg-[#1fae5b]">
              <TelefonoIcono aria-hidden className="size-3.5 text-white" />
            </span>
            Recepcionista con IA para talleres
          </p>
          <h1 className="mt-6 text-hero tracking-[-0.045em]">
            Contesta tu WhatsApp <br className="hidden md:block" />y te <span className="bg-linear-to-r from-[#4f7fd0] via-primary to-[#7a54c4] bg-clip-text pb-[0.12em] text-transparent">llena la agenda</span>
          </h1>
          <p className="mt-5 text-xl text-muted-foreground">De día, de noche y cuando tienes las manos ocupadas.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#acceso" className={boton({ size: "lg" })}>Probar 14 días gratis</a>
            <Boton size="lg" variant="outline" onClick={verDemo}>
              <PlayIcono aria-hidden className="size-4! fill-primary stroke-primary" />
              Ver cómo atiende
            </Boton>
          </div>
        </div>

        <Tabs.Root
          value={hora}
          onValueChange={(v) => elegir(v as string)}
          orientation="vertical"
          className="grid gap-2 rounded-[2rem] border border-white bg-white/45 p-2 shadow-panel sm:p-3 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]"
        >
          <Agenda elegida={hora} agendado={agendado} />
          <div ref={chat} className="scroll-mt-28 rounded-[1.4rem] bg-white shadow-puesto">
            {citas.map((c) => (
              <Conversacion key={c.hora} cita={c} vistos={c.libre ? vistos : c.mensajes.length} />
            ))}
          </div>
        </Tabs.Root>
        <p className="pt-5 pb-4 text-center text-sm text-muted-foreground">Clientes y conversaciones de ejemplo.</p>
      </div>
    </section>
  );
}
