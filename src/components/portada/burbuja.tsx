import * as React from "react";
import type { Mensaje } from "./contenido";
import { cn } from "@/lib/utils";

export function Burbuja({ de, className, children, ...props }: React.ComponentProps<"p"> & { de: Mensaje["de"] }) {
  return (
    <p
      className={cn(
        "w-fit max-w-[86%] rounded-[1.15rem] px-4 py-2.5 text-base leading-snug",
        de === "cliente" ? "rounded-bl-md bg-white shadow-[0_1px_2px_rgb(var(--sombra)/0.12)] ring-1 ring-border" : "ml-auto rounded-br-md bg-accent-soft",
        className,
      )}
      {...props}
    >
      <span className="sr-only">{de === "cliente" ? "Cliente: " : "MecánicoApp: "}</span>
      {children}
    </p>
  );
}
