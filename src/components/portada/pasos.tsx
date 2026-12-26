import { CheckIcono, CelularIcono } from "./icono";
import { Burbuja } from "./burbuja";
import { pasos } from "./contenido";

const precios = [
  { servicio: "Cambio de aceite", valor: "$35.000" },
  { servicio: "Revisión de frenos", valor: "$15.000" },
  { servicio: "Scanner", valor: "$20.000" },
];

const vistas = [
  <div key="conectar" className="flex w-full max-w-[270px] items-center gap-3 rounded-2xl bg-white p-3.5 shadow-puesto">
    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#1fae5b]">
      <CelularIcono className="size-5 text-white" />
    </span>
    <span className="min-w-0 flex-1 leading-tight">
      <span className="block font-semibold">WhatsApp</span>
      <span className="block text-sm text-muted-foreground">+56 9 5555 0142</span>
    </span>
    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft">
      <CheckIcono className="size-4 text-accent-ink" strokeWidth={3} />
    </span>
  </div>,
  <div key="precios" className="w-full max-w-[270px] rounded-2xl bg-white px-4 py-1 shadow-puesto">
    {precios.map((p) => (
      <p key={p.servicio} className="flex justify-between gap-3 border-b py-2.5 text-[15px] last:border-b-0">
        <span>{p.servicio}</span>
        <span className="font-semibold tabular-nums">{p.valor}</span>
      </p>
    ))}
  </div>,
  <div key="probar" className="flex w-full max-w-[270px] flex-col gap-2">
    <Burbuja de="cliente" className="bg-white shadow-puesto">¿Cuánto sale el scanner?</Burbuja>
    <Burbuja de="taller" className="bg-primary text-primary-foreground">$20.000. ¿Te agendo mañana?</Burbuja>
  </div>,
];

export function Pasos() {
  return (
    <section id="como" className="mx-auto max-w-[1240px] px-3 pt-20 sm:px-6 lg:pt-28">
      <h2 className="text-center text-titulo">Tú lo dejas andando</h2>
      <ol className="mt-10 grid gap-4 lg:grid-cols-3 lg:gap-5">
        {pasos.map((p, i) => (
          <li key={p.titulo} className="overflow-hidden rounded-[2rem] border bg-background p-2 shadow-puesto">
            <div aria-hidden className="aura grid h-[200px] place-items-center rounded-[1.5rem] bg-muted px-5">{vistas[i]}</div>
            <div className="px-5 pt-6 pb-5">
              <h3 className="text-2xl">
                <span className="mr-2 text-accent">{i + 1}</span>
                {p.titulo}
              </h3>
              <p className="mt-1.5 text-muted-foreground">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
