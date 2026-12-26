import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Clases del botón de la portada: sirven igual en <button> y en <a>. */
export const boton = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,border-color,filter,transform] outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 active:translate-y-px disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-boton hover:brightness-110",
        outline: "border border-foreground/12 bg-background shadow-puesto hover:border-foreground",
        ghost: "hover:bg-foreground/5",
      },
      size: { default: "h-11 px-4.5 text-[15px]", lg: "h-13 px-6 text-[17px]", icon: "size-11" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Boton({ className, variant, size, type = "button", ...props }: ComponentProps<"button"> & VariantProps<typeof boton>) {
  return <button type={type} className={cn(boton({ variant, size }), className)} {...props} />;
}
