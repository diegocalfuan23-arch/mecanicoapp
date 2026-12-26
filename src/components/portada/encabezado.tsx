"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { cn } from "@/lib/utils";
import { CerrarIcono, MenuIcono } from "./icono";
import { Logo } from "./logo";
import { boton } from "./ui/boton";

const enlaces = [
  { href: "#por-dentro", texto: "Qué hace" },
  { href: "#como", texto: "Cómo se conecta" },
  { href: "#precio", texto: "Precio" },
  { href: "#preguntas", texto: "Preguntas" },
];

export function Encabezado() {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <header className="sticky top-3 z-40 px-3 sm:top-4 sm:px-6">
      <div className="mx-auto flex h-16 max-w-[1192px] items-center justify-between gap-4 rounded-full border border-white bg-white/75 pr-2.5 pl-4 shadow-puesto backdrop-blur-xl">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center lg:flex">
          {enlaces.map((e) => (
            <a key={e.href} href={e.href} className={cn(boton({ variant: "ghost" }), "font-medium")}>
              {e.texto}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Link href="/entrar" className={cn(boton({ variant: "ghost" }), "font-medium max-sm:hidden")}>
            Entrar
          </Link>
          <a href="#acceso" className={cn(boton(), "gap-1 max-[379px]:hidden max-sm:px-3.5")}>
            Probar <span className="max-sm:hidden">gratis</span>
          </a>
          <Dialog.Root open={abierto} onOpenChange={setAbierto}>
            <Dialog.Trigger className={cn(boton({ variant: "ghost", size: "icon" }), "lg:hidden")} aria-label="Abrir menú">
              <MenuIcono />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/25 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
              <Dialog.Popup finalFocus={false} className="fixed inset-x-0 top-0 z-50 rounded-b-[2rem] bg-background p-4 pb-6 shadow-panel transition-transform duration-300 ease-suave outline-none data-ending-style:-translate-y-full data-starting-style:-translate-y-full">
                <div className="flex items-center justify-between pl-2">
                  <Dialog.Title className="font-display text-xl font-semibold">Menú</Dialog.Title>
                  <Dialog.Close className={boton({ variant: "ghost", size: "icon" })} aria-label="Cerrar">
                    <CerrarIcono />
                  </Dialog.Close>
                </div>
                <nav aria-label="Menú" className="mt-2 flex flex-col">
                  {enlaces.map((e) => (
                    <a key={e.href} href={e.href} onClick={cerrar} className="border-b px-2 py-4 font-display text-2xl font-semibold tracking-[-0.02em]">
                      {e.texto}
                    </a>
                  ))}
                  <Link href="/entrar" className="px-2 py-4 font-display text-2xl font-semibold tracking-[-0.02em]">
                    Entrar
                  </Link>
                  <a href="#acceso" onClick={cerrar} className={cn(boton({ size: "lg" }), "mt-3")}>
                    Probar gratis
                  </a>
                </nav>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
