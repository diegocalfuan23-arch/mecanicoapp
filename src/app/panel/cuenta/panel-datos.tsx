"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  exportarMisDatos,
  eliminarMiCuenta,
  salirDelEquipo,
} from "./acciones";
import { Button } from "@/components/ui/button";

export function PanelDatos({
  correo,
  esDueno,
}: {
  correo: string;
  /** Ayudantes ven "Salir del equipo" en vez de "Eliminar la cuenta" — no son dueños del taller para poder borrarlo. */
  esDueno: boolean;
}) {
  const [exportando, setExportando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [escrito, setEscrito] = useState("");
  const [borrando, setBorrando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function descargar() {
    setExportando(true);
    setError(null);
    try {
      const datos = await exportarMisDatos();
      const blob = new Blob([JSON.stringify(datos, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mecanicoapp-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("No se pudieron preparar los datos. Intenta de nuevo.");
    } finally {
      setExportando(false);
    }
  }

  async function borrar() {
    setBorrando(true);
    setError(null);

    const res = esDueno ? await eliminarMiCuenta(escrito) : await salirDelEquipo();

    if (res?.error) {
      setError(res.error);
      setBorrando(false);
      return;
    }

    await authClient.signOut();
    // location.href, no router.push: fuerza una recarga completa del
    // documento — sin esto la landing pública podía heredar la clase
    // de tema claro/oscuro que quedó pegada del panel.
    window.location.href = "/";
  }

  return (
    <div className="flex flex-col gap-6">
      {esDueno && (
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-medium">Llevarte tus datos</h2>
        <p className="mt-2 text-[15px] text-muted-foreground">
          Descarga todo lo que la app guarda de tu taller: vehículos,
          clientes, órdenes, pagos y conversaciones. Es un archivo que
          puedes abrir o llevar a otro sistema.
        </p>
        <Button
          variant="outline"
          onClick={descargar}
          disabled={exportando}
          className="mt-4"
        >
          {exportando ? "Preparando…" : "Descargar mis datos"}
        </Button>
      </div>
      )}

      <div className="rounded-xl border border-destructive/40 bg-card p-6">
        <h2 className="text-lg font-medium">
          {esDueno ? "Eliminar la cuenta" : "Salir del equipo"}
        </h2>
        <p className="mt-2 text-[15px] text-muted-foreground">
          {esDueno
            ? "Se borra tu cuenta y todo lo que hay dentro: vehículos, clientes, órdenes, pagos, fotos y conversaciones. No se puede deshacer y no hay forma de recuperarlo después."
            : "Dejas de tener acceso a este taller. Tu cuenta sigue existiendo — nada de los vehículos, clientes ni órdenes del taller se borra."}
        </p>

        {!confirmando ? (
          <button
            onClick={() => setConfirmando(true)}
            className="mt-4 rounded-lg border border-destructive/50 px-6 py-2 font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            {esDueno ? "Eliminar mi cuenta" : "Salir del equipo"}
          </button>
        ) : esDueno ? (
          <div className="mt-4">
            <label className="block">
              <span className="mb-2 block text-[13px] font-medium">
                Escribe {correo} para confirmar
              </span>
              <input
                value={escrito}
                onChange={(e) => setEscrito(e.target.value)}
                placeholder={correo}
                autoFocus
                className="w-full rounded-lg border border-border bg-background px-4 py-2 text-[15px] outline-none placeholder:text-muted-foreground/50 focus:border-destructive/60 focus:ring-1 focus:ring-destructive/30"
              />
            </label>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                onClick={borrar}
                disabled={borrando || !escrito.trim()}
                className="rounded-lg bg-destructive px-6 py-2 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {borrando ? "Borrando…" : "Borrar todo definitivamente"}
              </button>
              <Button
                variant="outline"
                onClick={() => {
                  setConfirmando(false);
                  setEscrito("");
                  setError(null);
                }}
              >
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              onClick={borrar}
              disabled={borrando}
              className="rounded-lg bg-destructive px-6 py-2 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {borrando ? "Saliendo…" : "Sí, salir del equipo"}
            </button>
            <Button variant="outline" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        )}

        {error && (
          <p className="mt-4 text-[13px] text-destructive" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
