import { CampanaIcono, CalendarioIcono, CheckIcono, MensajeIcono, VolverIcono, EstrellaIcono } from "./icono";
import { cn } from "@/lib/utils";
import { boton } from "./ui/boton";
import { precio } from "./contenido";
import { Calculadora } from "./calculadora";

const incluye = [
  { icono: MensajeIcono, texto: "Contesta tu WhatsApp" },
  { icono: CalendarioIcono, texto: "Agenda las horas" },
  { icono: CampanaIcono, texto: "Recuerda la hora" },
  { icono: CheckIcono, texto: "Avisa que está listo" },
  { icono: EstrellaIcono, texto: "Pide la reseña" },
  { icono: VolverIcono, texto: "Avisa la mantención" },
];

export function Precio() {
  return (
    <section id="precio" className="px-3 pt-20 sm:px-6 lg:pt-28">
      <div className="mx-auto max-w-[1192px]">
        <h2 className="text-center text-titulo">Un solo plan, con todo</h2>
        <div className="mt-10 rounded-[2rem] border border-white bg-background p-2 shadow-panel ring-1 ring-border sm:p-3">
          <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-3">
            <div className="aura flex flex-col justify-between gap-10 rounded-[1.5rem] bg-muted p-6 sm:p-9">
              <div>
                <p className="font-display text-[clamp(4rem,2.6rem+5vw,6.25rem)] leading-none font-semibold tracking-[-0.05em] tabular-nums">{precio.uf}</p>
                <p className="mt-3 text-lg text-muted-foreground">al mes más IVA, unos {precio.pesos}</p>
              </div>
              <div>
                <ul className="mb-6 flex flex-col gap-2.5 text-[17px]">
                  {["14 días gratis, sin tarjeta", "Lo dejamos andando contigo"].map((x) => (
                    <li key={x} className="flex items-center gap-2.5">
                      <CheckIcono className="size-5 text-primary" strokeWidth={2.4} />
                      {x}
                    </li>
                  ))}
                </ul>
                <a href="#acceso" className={cn(boton({ size: "lg" }), "w-full")}>
                  Probar gratis
                </a>
              </div>
            </div>
            <ul className="grid grid-cols-2 content-center gap-2 lg:gap-3">
              {incluye.map(({ icono: Icono, texto }) => (
                <li key={texto} className="flex flex-col items-start justify-between gap-5 rounded-[1.25rem] bg-muted p-4 leading-tight font-medium sm:gap-6 sm:p-5">
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-puesto">
                    <Icono className="size-5" />
                  </span>
                  {texto}
                </li>
              ))}
            </ul>
          </div>
          <Calculadora />
        </div>
      </div>
    </section>
  );
}
