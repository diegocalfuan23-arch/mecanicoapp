"use client";

import { Slider } from "@base-ui/react/slider";
import { cn } from "@/lib/utils";

export function Deslizador({
  etiqueta,
  texto,
  value,
  onChange,
  className,
  ...rango
}: {
  etiqueta: string;
  /** Lo que lee el lector de pantalla, con su unidad. */
  texto: string;
  value: number;
  onChange: (valor: number) => void;
  min: number;
  max: number;
  step: number;
  className?: string;
}) {
  return (
    <Slider.Root value={value} onValueChange={(v) => onChange(v as number)} thumbAlignment="edge" className={cn("w-full", className)} {...rango}>
      <Slider.Control className="flex h-11 w-full touch-none items-center select-none">
        <Slider.Track className="relative h-1.5 w-full rounded-full bg-foreground/12">
          <Slider.Indicator className="rounded-full bg-primary" />
          <Slider.Thumb
            aria-label={etiqueta}
            getAriaValueText={() => texto}
            className="size-7 cursor-grab rounded-full border-[7px] border-primary bg-white shadow-puesto outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 active:cursor-grabbing"
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}
