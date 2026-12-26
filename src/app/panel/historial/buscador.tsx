"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  buscarVehiculos,
  guardarBusquedaPatente,
  busquedasRecientes,
  type ResultadoBusqueda,
  type BusquedaReciente,
} from "./acciones";
import { buscarPorPatente, guardarVehiculo } from "@/app/panel/vehiculos/acciones";
import { Button } from "@/components/ui/button";

type Resultado = ResultadoBusqueda;
type DatosExternos = {
  vin: string;
  marca: string;
  modelo: string;
  anio: string;
  color: string;
  motor: string;
  cilindrada: string;
  tipo: string;
  kilometrajeInicial: string;
};

function formatoFechaCorta(fecha: Date) {
  return new Date(fecha).toLocaleDateString("es-CL", {
    timeZone: "America/Santiago",
    day: "numeric",
    month: "short",
  });
}

export function Buscador({
  tieneBusquedaExterna = false,
}: {
  /** Todos los planes: si no hay coincidencia local, busca en GetAPI
   * por patente (marca/modelo/año/color/VIN) — nunca trae historial
   * de trabajos, eso solo existe para autos que ya pasaron por acá. */
  tieneBusquedaExterna?: boolean;
}) {
  const router = useRouter();
  const [consulta, setConsulta] = useState("");
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [buscando, empezarBusqueda] = useTransition();
  const [buscoAlgo, setBuscoAlgo] = useState(false);
  const [externo, setExterno] = useState<DatosExternos | null>(null);
  const [buscandoExterno, setBuscandoExterno] = useState(false);
  const [registrando, setRegistrando] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState<string | null>(null);
  const [recientes, setRecientes] = useState<BusquedaReciente[]>([]);
  const [placeholder, setPlaceholder] = useState("Escribe la patente");
  // Marca que `consulta` ya fue resuelta a mano por buscarYa(), para
  // que los efectos de debounce de abajo no la vuelvan a buscar por
  // su cuenta cuando setConsulta() los dispare igual. Es un ref (no
  // estado) justamente para no reordenar renders: solo lo leen los
  // efectos, nunca pinta nada.
  const resueltaAMano = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    busquedasRecientes().then(setRecientes);
  }, []);

  /**
   * Búsqueda directa para un clic en "Búsquedas recientes": la
   * patente ya se conoce completa, así que no pasa por los efectos
   * con debounce de abajo (esos existen para tecleo letra por letra).
   * Va directo a buscar — local primero, y si no hay nada ahí y el
   * plan lo permite, a la caché en BD de GetAPI (buscarPorPatente ya
   * resuelve desde ahí sin re-consultar la API externa).
   */
  async function buscarYa(patente: string) {
    resueltaAMano.current = patente;
    setConsulta(patente);
    setResultados([]);
    setExterno(null);
    setBuscoAlgo(false);

    const propios = await buscarVehiculos(patente);
    setResultados(propios);
    setBuscoAlgo(true);

    const patenteLimpia = patente.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (propios.length > 0) {
      if (patenteLimpia.length >= 5) {
        guardarBusquedaPatente(patente).then(() =>
          busquedasRecientes().then(setRecientes)
        );
      }
      return;
    }

    if (!tieneBusquedaExterna) return;

    setBuscandoExterno(true);
    const res = await buscarPorPatente(patente);
    setBuscandoExterno(false);
    if (res.ok) {
      setExterno(res.datos);
      guardarBusquedaPatente(patente).then(() =>
        busquedasRecientes().then(setRecientes)
      );
    }
  }

  /** Registro en un clic con lo que ya trajo GetAPI — sin pasar por
   * el formulario. El propietario queda vacío: eso no existe en
   * registros públicos, se completa después a mano. */
  async function registrarDeUnClic() {
    if (!externo) return;
    setRegistrando(true);
    setErrorRegistro(null);

    const res = await guardarVehiculo({
      patente: consulta.trim(),
      vin: externo.vin,
      marca: externo.marca,
      modelo: externo.modelo,
      anio: externo.anio,
      color: externo.color,
      tipo: externo.tipo,
      motor: externo.motor,
      cilindrada: externo.cilindrada,
      kilometrajeInicial: externo.kilometrajeInicial,
      primeraVez: true,
      comparteHistorial: false,
    });

    setRegistrando(false);
    if (res?.error) {
      setErrorRegistro(res.error);
      return;
    }
    // Ya quedó registrado — se va a la ficha en Vehículos, no al
    // formulario de "nuevo" (eso volvería a pedir la misma patente).
    router.push("/panel/vehiculos");
  }

  // Búsqueda local: rápida, es tu propia base de datos — sin costo
  // externo por cada tecla.
  useEffect(() => {
    const q = consulta.trim();
    // Cuadro vacío: no hay nada que sincronizar con el servidor, así
    // que no dispara setState desde el cuerpo del efecto — solo
    // "no programar la consulta" (el estado vacío se deriva más abajo
    // directo de `consulta`, sin duplicarlo en resultados/buscoAlgo).
    if (!q) return;
    // buscarYa() ya resolvió esta misma consulta a mano — no repetirla.
    if (resueltaAMano.current === q) return;

    const espera = setTimeout(() => {
      empezarBusqueda(async () => {
        const propios = await buscarVehiculos(q);
        setResultados(propios);
        setBuscoAlgo(true);
        setExterno(null);
        // Solo se guarda como "búsqueda de patente" si la consulta
        // luce como una patente (no cualquier término que haya
        // matcheado por marca, modelo o nombre del dueño).
        const patenteLimpia = q.toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (propios.length > 0 && patenteLimpia.length >= 5) {
          guardarBusquedaPatente(q).then(() => busquedasRecientes().then(setRecientes));
        }
      });
    }, 250);

    return () => clearTimeout(espera);
  }, [consulta]);

  // Registro externo (GetAPI): debounce mucho más largo a propósito
  // — la key de prueba solo permite 3 consultas por minuto, y con
  // 250ms cada letra tecleada gastaba el límite antes de terminar de
  // escribir la patente completa (bug real: "UD8011" con 6 letras
  // dispararía 6 consultas). Se espera bastante más que deje de
  // escribir, y solo corre si ya se sabe que no hay nada local.
  useEffect(() => {
    const q = consulta.trim();
    if (!q || !tieneBusquedaExterna || buscando || resultados.length > 0) return;
    if (!buscoAlgo) return;
    // buscarYa() ya resolvió esta misma consulta a mano — no repetirla.
    if (resueltaAMano.current === q) return;

    const espera = setTimeout(() => {
      setBuscandoExterno(true);
      buscarPorPatente(q).then((res) => {
        setBuscandoExterno(false);
        // Sea "no encontrada" o un error real (límite de consultas,
        // sin conexión, etc.), la UI no distingue: siempre cae al
        // mismo mensaje neutro de "no coincide, regístralo" — no
        // tiene sentido exponerle al mecánico un error técnico que
        // no puede resolver.
        if (res.ok) {
          setExterno(res.datos);
          guardarBusquedaPatente(q).then(() => busquedasRecientes().then(setRecientes));
        }
      });
    }, 1200);

    return () => clearTimeout(espera);
  }, [consulta, tieneBusquedaExterna, buscando, buscoAlgo, resultados.length]);

  return (
    <>
      <div className="relative">
        <svg
          viewBox="0 0 20 20"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        >
          <path
            d="M9 15A6 6 0 109 3a6 6 0 000 12zM13.5 13.5L17 17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <input
          ref={inputRef}
          value={consulta}
          onChange={(e) => {
            resueltaAMano.current = null;
            setConsulta(e.target.value);
          }}
          placeholder={placeholder}
          autoFocus
          autoCapitalize="characters"
          className="w-full rounded-xl border border-border bg-card py-4 pr-11 pl-12 text-lg outline-none placeholder:text-muted-foreground/50 focus:border-primary/60 focus:ring-1 focus:ring-primary/30"
        />
        {!!consulta && (
          <button
            type="button"
            onClick={() => {
              resueltaAMano.current = null;
              setConsulta("");
              setResultados([]);
              setExterno(null);
              setBuscoAlgo(false);
            }}
            aria-label="Limpiar búsqueda"
            className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
          >
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
              <path
                d="M5 5l10 10M15 5L5 15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      {(buscando || buscandoExterno) && (
        <p className="mt-6 text-muted-foreground">Buscando…</p>
      )}

      {/* Sin coincidencia local, pero sí en el registro externo
          (GetAPI): se ve como una tarjeta más, marcada como que no
          ha pasado por acá — solo trae datos del auto, nunca
          historial de trabajos (eso no existe fuera de este taller).
          El propietario nunca viene de acá: no existe en registros
          públicos, se completa después a mano. */}
      {!buscando &&
        !buscandoExterno &&
        !!consulta.trim() &&
        buscoAlgo &&
        resultados.length === 0 &&
        externo && (
          <div className="mt-6 rounded-xl border border-border bg-card px-6 py-4">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-mono text-lg font-medium">
                {consulta.trim().toUpperCase()}
              </span>
              <span className="text-muted-foreground">
                {[externo.marca, externo.modelo, externo.anio]
                  .filter(Boolean)
                  .join(" ")}
              </span>
              <span className="rounded-full bg-foreground/10 px-2 py-1 text-[12px] font-medium">
                No registrado en tu taller
              </span>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px] text-muted-foreground sm:grid-cols-3">
              {externo.color && (
                <div>
                  <dt className="text-[11px] uppercase">Color</dt>
                  <dd>{externo.color}</dd>
                </div>
              )}
              {externo.tipo && (
                <div>
                  <dt className="text-[11px] uppercase">Tipo</dt>
                  <dd>{externo.tipo}</dd>
                </div>
              )}
              {externo.motor && (
                <div>
                  <dt className="text-[11px] uppercase">Motor</dt>
                  <dd>{externo.motor}</dd>
                </div>
              )}
              {externo.cilindrada && (
                <div>
                  <dt className="text-[11px] uppercase">Cilindrada</dt>
                  <dd>{externo.cilindrada}</dd>
                </div>
              )}
              {externo.vin && (
                <div>
                  <dt className="text-[11px] uppercase">VIN</dt>
                  <dd className="font-mono">{externo.vin}</dd>
                </div>
              )}
              {externo.kilometrajeInicial && (
                <div>
                  <dt className="text-[11px] uppercase">Kilometraje</dt>
                  <dd>
                    {Number(externo.kilometrajeInicial).toLocaleString("es-CL")}{" "}
                    km
                  </dd>
                </div>
              )}
            </dl>

            <p className="mt-3 text-[12px] text-muted-foreground">
              El dueño no viene en este registro — se agrega después.
            </p>

            {errorRegistro && (
              <p className="mt-2 text-[13px] text-destructive" role="alert">
                {errorRegistro}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <Button type="button" onClick={registrarDeUnClic} disabled={registrando}>
                {registrando ? "Registrando…" : "Registrarlo con estos datos"}
              </Button>
              <Link
                href={`/panel/vehiculos?patente=${encodeURIComponent(consulta.trim())}`}
                className="text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Revisar antes de guardar
              </Link>
            </div>
          </div>
        )}

      {!buscando &&
        !buscandoExterno &&
        !!consulta.trim() &&
        buscoAlgo &&
        resultados.length === 0 &&
        !externo && (
          <div className="mt-8 rounded-xl border border-dashed border-border py-12 text-center">
            <p className="text-muted-foreground">
              Ningún vehículo coincide con «{consulta.trim()}».
            </p>
            <Link
              href={`/panel/vehiculos?patente=${encodeURIComponent(consulta.trim())}`}
              className="mt-4 inline-block text-acento hover:underline"
            >
              Registrarlo
            </Link>
          </div>
        )}

      {!!consulta.trim() && resultados.length > 0 && (
        <ul className="mt-6 flex flex-col gap-2">
          {resultados.map((v) => (
            <li key={v.id}>
              <Link
                href={`/panel/historial/${v.id}`}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card px-6 py-4 transition-colors hover:border-primary/40"
              >
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-mono text-lg font-medium">
                      {v.patente}
                    </span>
                    <span className="text-muted-foreground">
                      {[v.marca, v.modelo, v.anio].filter(Boolean).join(" ")}
                    </span>
                    {!v.propio && (
                      <span className="rounded-full bg-foreground/10 px-2 py-1 text-[12px] font-medium">
                        Otro taller
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {v.propietario ?? (v.propio ? "Sin dueño registrado" : "De otro taller")}
                    {v.color ? ` · ${v.color}` : ""}
                  </p>
                </div>
                <span className="text-[13px] text-muted-foreground">
                  {v.visitas === 0
                    ? "Sin visitas"
                    : `${v.visitas} ${v.visitas === 1 ? "visita" : "visitas"}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!consulta.trim() && recientes.length > 0 && (
        <div className="mt-8">
          <p className="text-[12px] font-medium tracking-wide text-muted-foreground uppercase">
            Recientes
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {recientes.map((r) => (
              <li key={r.patente}>
                <button
                  type="button"
                  onClick={() => buscarYa(r.patente)}
                  className="flex w-full items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-3.5 text-left transition-colors hover:border-primary/40"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[13px] font-medium">
                      {r.patente}
                    </span>
                    {(r.marca || r.modelo) && (
                      <span className="text-[13px] text-muted-foreground">
                        {[r.marca, r.modelo].filter(Boolean).join(" ")}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    {r.ultimaAtencion && (
                      <span className="text-[12px]">
                        Última atención {formatoFechaCorta(r.ultimaAtencion)}
                      </span>
                    )}
                    <svg viewBox="0 0 20 20" className="size-4 shrink-0" aria-hidden>
                      <path
                        d="M8 5l5 5-5 5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!consulta.trim() && (
        <p className="mt-8 text-center text-muted-foreground">
          ¿No tienes la patente?{" "}
          <button
            type="button"
            onClick={() => {
              setPlaceholder("Ej: Toyota Hilux");
              inputRef.current?.focus();
            }}
            className="text-acento hover:underline"
          >
            Buscar por marca o modelo
          </button>
        </p>
      )}
    </>
  );
}
