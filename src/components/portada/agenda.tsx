import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";
import { citas, semana, type Tono } from "./contenido";

const ABRE = 8;
const CIERRA = 18;
const horas = Array.from({ length: CIERRA - ABRE }, (_, i) => ABRE + i);

const tonos: Record<Tono, string> = {
  lavanda: "bg-accent-soft text-accent-ink",
  celeste: "bg-[#dff1fb] text-[#1f5877]",
  lila: "bg-[#efe6fd] text-[#5f3f9c]",
  menta: "bg-[#def3e8] text-[#1f6240]",
};

/** Ubica un bloque en el día según su hora y duración. */
function lugar(hora: string, dura: number) {
  const [h, m] = hora.split(":").map(Number);
  const alto = 100 / (CIERRA - ABRE);
  return { top: `calc(${(h + m / 60 - ABRE) * alto}% + 1px)`, height: `calc(${dura * alto}% - 3px)` };
}

const bloque = "absolute inset-x-1 flex flex-col justify-center overflow-hidden rounded-xl px-2.5 text-left leading-[1.2]";

export function Agenda({ elegida, agendado }: { elegida: string; agendado: boolean }) {
  return (
    <div className="flex min-w-0 flex-col rounded-[1.4rem] bg-white p-3 shadow-puesto sm:p-4">
      <div className="flex items-center justify-between gap-3 px-1 pb-3">
        <p className="font-display text-xl font-semibold tracking-[-0.02em]">Agenda</p>
        <p className="flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm font-medium text-muted-foreground">
          <span aria-hidden className="size-2 rounded-full bg-[#1fae5b]" />
          IA encendida
        </p>
      </div>

      <div className="grid flex-1 grid-cols-[2.75rem_minmax(0,1fr)] grid-rows-[auto_minmax(530px,1fr)] sm:grid-cols-[2.75rem_repeat(5,minmax(0,1fr))]">
        <span />
        {semana.map((d) => (
          <p
            key={d.dia}
            className={cn("flex items-center justify-center gap-1.5 pb-2.5 text-sm text-muted-foreground", d.hoy ? "font-semibold text-foreground" : "max-sm:hidden")}
          >
            {d.dia}
            <span className={cn("grid size-7 place-items-center rounded-full tabular-nums", d.hoy && "bg-primary text-white")}>{d.numero}</span>
          </p>
        ))}

        <div aria-hidden className="relative">
          {horas.map((h, i) => (
            <span key={h} className="absolute right-2.5 -translate-y-1/2 text-[13px] text-muted-foreground tabular-nums" style={{ top: `${i * 10}%` }}>
              {i > 0 && `${h}:00`}
            </span>
          ))}
        </div>

        {semana.map((d) => (
          <div
            key={d.dia}
            className={cn(
              "relative border-l bg-[linear-gradient(var(--border)_1px,transparent_1px)] bg-[length:100%_10%]",
              d.hoy ? "bg-muted" : "max-sm:hidden",
            )}
          >
            {d.hoy ? (
              <Tabs.List activateOnFocus aria-label="Horas del martes" className="absolute inset-0">
                {citas.map((c) => {
                  const pendiente = c.libre && !agendado;
                  return (
                    <Tabs.Tab
                      key={c.hora}
                      value={c.hora}
                      style={lugar(c.hora, c.dura)}
                      aria-label={pendiente ? `${c.hora}, agendando ahora` : `${c.hora}, ${c.nombre}, ${c.trabajo}`}
                      className={cn(
                        bloque,
                        "cursor-pointer transition-[background-color,color,box-shadow] duration-300 outline-none hover:brightness-97 focus-visible:ring-3 focus-visible:ring-ring",
                        pendiente ? "border-2 border-dashed border-accent bg-white text-accent-ink" : tonos[c.tono],
                        !pendiente && elegida === c.hora && "bg-primary text-white shadow-boton",
                      )}
                    >
                      {pendiente ? (
                        <span className="flex items-center gap-2 text-sm font-semibold">
                          <span className="size-2 shrink-0 animate-late rounded-full bg-accent" />
                          {c.hora}
                        </span>
                      ) : (
                        <span className={cn("flex flex-col", c.libre && "animate-mensaje")}>
                          <span className="truncate text-sm font-semibold">{c.nombre}</span>
                          <span className="truncate text-[13px]">{c.trabajo}</span>
                        </span>
                      )}
                    </Tabs.Tab>
                  );
                })}
              </Tabs.List>
            ) : (
              <div aria-hidden>
                {d.citas.map((c) => (
                  <div key={c.hora} style={lugar(c.hora, c.dura)} className={cn(bloque, tonos[c.tono], "opacity-85")}>
                    <span className="truncate text-sm font-semibold">{c.nombre}</span>
                    <span className="truncate text-[13px]">{c.trabajo}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
