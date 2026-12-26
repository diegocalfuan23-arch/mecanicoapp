import { cn } from "@/lib/utils";

const tonos = ["bg-[#ffe3d3] text-[#94370f]", "bg-[#dcebf7] text-[#23577a]", "bg-[#def3e6] text-[#1f6240]", "bg-[#f6e8c8] text-[#7a5410]", "bg-[#ebe4f6] text-[#5b3f86]"];

export function Avatar({ nombre, className }: { nombre: string; className?: string }) {
  const tono = [...nombre].reduce((n, l) => n + l.charCodeAt(0), 0) % tonos.length;
  return (
    <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full font-display font-semibold", tonos[tono], className)}>
      {nombre[0]}
    </span>
  );
}
