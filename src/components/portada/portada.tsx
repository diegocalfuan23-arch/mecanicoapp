import type { EnviarSolicitud } from "./solicitud";
import { Acceso } from "./acceso";
import { Bandeja } from "./bandeja";
import { Embudo } from "./embudo";
import { Encabezado } from "./encabezado";
import { Funciones } from "./funciones";
import { Hero } from "./hero";
import { Mantencion } from "./mantencion";
import { Pasos } from "./pasos";
import { Pie } from "./pie";
import { Precio } from "./precio";
import { Preguntas } from "./preguntas";

export function Portada({ enviar }: { enviar: EnviarSolicitud }) {
  return (
    <div className="portada">
      <Encabezado />
      <main>
        <Hero />
        <Bandeja />
        <Embudo />
        <Funciones />
        <Mantencion />
        <Pasos />
        <Precio />
        <Preguntas />
        <Acceso enviar={enviar} />
      </main>
      <Pie />
    </div>
  );
}
