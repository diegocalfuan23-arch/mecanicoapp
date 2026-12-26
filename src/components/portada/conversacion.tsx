import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { Burbuja } from "./burbuja";
import type { Cita } from "./contenido";
import { CheckIcono } from "./icono";

export function Conversacion({ cita, vistos }: { cita: Cita; vistos: number }) {
  const enVivo = vistos < cita.mensajes.length;
  // Cada dato aparece cuando el cliente ya lo dijo.
  const datos = [
    { nombre: "Trabajo", valor: cita.trabajo, desde: 2 },
    { nombre: "Auto", valor: cita.auto, desde: 3 },
    { nombre: "Hora", valor: `Mar ${cita.hora}`, desde: 6 },
  ];

  return (
    <Tabs.Panel value={cita.hora} className="flex h-full min-h-[540px] flex-col rounded-[1.4rem] outline-none focus-visible:ring-3 focus-visible:ring-ring">
      <div className="flex items-center gap-3 border-b px-5 py-3.5">
        <Avatar nombre={cita.nombre} />
        <div className="min-w-0">
          <p className="font-display text-lg leading-tight font-semibold">{cita.nombre}</p>
          <p className="text-sm text-muted-foreground">{enVivo ? "Escribiendo por WhatsApp" : cita.llego}</p>
        </div>
      </div>
      <div aria-live={cita.libre ? "polite" : undefined} className="flex flex-1 flex-col justify-end gap-2 bg-muted/70 px-4 py-5">
        <p className="mb-auto text-center text-sm text-muted-foreground">{cita.libre ? "Hoy" : "WhatsApp"}</p>
        {cita.mensajes.slice(0, vistos).map((m, i) => (
          <Burbuja key={i} de={m.de} className="animate-mensaje" style={{ animationDelay: cita.libre ? undefined : `${i * 70}ms` }}>
            {m.texto}
          </Burbuja>
        ))}
      </div>
      <dl className="m-3 grid grid-cols-3 gap-1.5">
        {datos.map((d) => {
          const listo = !enVivo || vistos >= d.desde;
          return (
            <div key={d.nombre} className={cn("min-w-0 rounded-2xl px-3 py-2.5 transition-colors duration-500", listo ? "bg-accent-soft text-accent-ink" : "bg-muted")}>
              <dt className={cn("flex items-center justify-between text-[13px]", !listo && "text-muted-foreground")}>
                {d.nombre}
                {listo && <CheckIcono className="size-4" />}
              </dt>
              <dd className="mt-0.5 flex h-5 items-center truncate text-[15px] font-semibold">
                {listo ? d.valor : <span aria-label="Pendiente" className="h-1.5 w-8 animate-late rounded-full bg-foreground/12" />}
              </dd>
            </div>
          );
        })}
      </dl>
    </Tabs.Panel>
  );
}
