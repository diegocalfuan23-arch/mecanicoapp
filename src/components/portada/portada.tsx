import type { EnviarSolicitud } from "./solicitud";
import { Acceso } from "./acceso";
import { Bandeja } from "./bandeja";
import { Consulta } from "./consulta";
import { Embudo } from "./embudo";
import { Encabezado } from "./encabezado";
import { Hero } from "./hero";
import { Pasos } from "./pasos";
import { Pie } from "./pie";
import { Precio } from "./precio";
import { Preguntas } from "./preguntas";
import { Seguimiento } from "./seguimiento";

export function Portada({ enviar }: { enviar: EnviarSolicitud }) {
  return (
    <div className="portada">
      <Encabezado />
      <main>
        <Hero />
        <Bandeja />
        <Seguimiento />
        <Embudo />
        <Consulta />
        <Pasos />
        <Precio />
        <Preguntas />
        <Acceso enviar={enviar} />
      </main>
      <Pie />
    </div>
  );
}
