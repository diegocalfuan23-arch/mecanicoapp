import { preguntas } from "./contenido";
import { Acordeon } from "./ui/acordeon";

export function Preguntas() {
  return (
    <section id="preguntas" className="mx-auto grid max-w-[1240px] gap-x-16 px-3 py-24 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-36">
      <h2 className="max-w-[9ch] px-2 text-titulo lg:sticky lg:top-32 lg:self-start">Antes de conectarlo</h2>
      <Acordeon items={preguntas} />
    </section>
  );
}
