"use client";

import * as React from "react";
import { EnviarIcono } from "./icono";
import { Boton } from "./ui/boton";
import { Interruptor } from "./ui/interruptor";
import { Tabs } from "@base-ui/react/tabs";
import { bandeja, type Chat, type Estado } from "./contenido";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { Burbuja } from "./burbuja";

const colores: Record<Estado, string> = {
  "Te necesita": "bg-alerta-soft text-alerta",
  Agendado: "bg-[#e2f1e8] text-[#1f6240]",
  Retomado: "bg-background ring-1 ring-foreground/15",
};

function ultimo(mensajes: Chat["mensajes"]) {
  const m = mensajes.findLast((x) => "texto" in x);
  return m && "texto" in m ? m.texto : "";
}

export function Bandeja() {
  const [chats, setChats] = React.useState(bandeja);

  const cambiar = (id: string, cambio: (c: (typeof chats)[number]) => Partial<(typeof chats)[number]>) =>
    setChats((todos) => todos.map((c) => (c.id === id ? { ...c, ...cambio(c) } : c)));

  function responder(e: React.FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const campo = e.currentTarget.elements.namedItem("respuesta") as HTMLInputElement;
    const texto = campo.value.trim();
    if (!texto) return;
    cambiar(id, (c) => ({ mensajes: [...c.mensajes, { de: "taller", texto }] }));
    campo.value = "";
  }

  return (
    <section id="por-dentro" className="mx-auto max-w-[1240px] px-3 pt-20 sm:px-6 lg:pt-28">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-2 sm:px-0">
        <h2 className="max-w-[14ch] text-titulo">Todas tus conversaciones, ordenadas</h2>
        <p className="text-xl text-muted-foreground lg:max-w-[22ch]">Apaga la IA cuando quieras y responde tú.</p>
      </div>

      <Tabs.Root defaultValue="luis" className="mt-10 overflow-hidden rounded-[2rem] border bg-background shadow-panel md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
        <Tabs.List activateOnFocus aria-label="Conversaciones" className="grid grid-cols-1 content-start border-b md:border-r md:border-b-0">
          {chats.map((c) => (
            <Tabs.Tab
              key={c.id}
              value={c.id}
              className="flex min-h-[76px] cursor-pointer items-center justify-between gap-3 border-b px-4 py-3 text-left transition-colors outline-none last:border-b-0 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset data-active:bg-muted sm:px-5 md:last:border-b"
            >
              <Avatar nombre={c.nombre} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold">{c.nombre}</span>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-semibold", colores[c.estado])}>{c.estado}</span>
                </span>
                <span className="mt-0.5 block truncate text-[15px] text-muted-foreground">{ultimo(c.mensajes)}</span>
              </span>
            </Tabs.Tab>
          ))}
        </Tabs.List>

        {chats.map((c) => (
          <Tabs.Panel key={c.id} value={c.id} className="flex flex-col outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset md:min-h-[480px]">
            <div className="flex items-center gap-3 border-b px-4 py-3 sm:px-6">
              <Avatar nombre={c.nombre} />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight font-semibold">{c.nombre}</p>
                <p className="text-[15px] text-muted-foreground">{c.auto}</p>
              </div>
              <label className="flex shrink-0 cursor-pointer items-center gap-2.5 text-[15px] font-semibold">
                {c.ia ? "Contesta la IA" : "Contestas tú"}
                <Interruptor checked={c.ia} onCheckedChange={(ia) => cambiar(c.id, () => ({ ia }))} aria-label={`La IA contesta a ${c.nombre}`} />
              </label>
            </div>
            <div className="flex flex-1 flex-col justify-end gap-2.5 bg-muted/70 px-4 py-5 sm:px-6">
              {c.mensajes.map((m, i) =>
                "nota" in m ? (
                  <p key={i} className="py-1.5 text-center text-sm font-medium text-muted-foreground">{m.nota}</p>
                ) : (
                  <Burbuja key={i} de={m.de}>{m.texto}</Burbuja>
                ),
              )}
            </div>
            <div className="flex min-h-[76px] items-center border-t px-4 py-3 sm:px-6">
              {c.ia ? (
                <p className="text-[15px] text-muted-foreground">La IA sigue atenta a esta conversación.</p>
              ) : (
                <form onSubmit={(e) => responder(e, c.id)} className="flex w-full items-center gap-3">
                  <input
                    name="respuesta"
                    aria-label={`Responder a ${c.nombre}`}
                    placeholder="Responde tú"
                    autoComplete="off"
                    className="h-12 min-w-0 flex-1 rounded-full border border-input bg-background px-5 text-base caret-accent outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25"
                  />
                  <Boton type="submit" size="icon" className="size-12" aria-label="Enviar">
                    <EnviarIcono />
                  </Boton>
                </form>
              )}
            </div>
          </Tabs.Panel>
        ))}
      </Tabs.Root>
      <p className="mt-5 text-center text-sm text-muted-foreground">Clientes y precios de ejemplo.</p>
    </section>
  );
}
