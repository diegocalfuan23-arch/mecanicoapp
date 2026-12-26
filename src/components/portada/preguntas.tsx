import { preguntas } from "./contenido";
import { Acordeon } from "./ui/acordeon";

export function Preguntas() {
  return (
    <section id="preguntas" className="mx-auto max-w-[860px] px-3 py-20 sm:px-6 lg:py-28">
      <h2 className="text-center text-titulo">Antes de conectarlo</h2>
      <Acordeon items={preguntas} />
    </section>
  );
}
