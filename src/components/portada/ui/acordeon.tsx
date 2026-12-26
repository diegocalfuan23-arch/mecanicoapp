"use client";

import { Accordion } from "@base-ui/react/accordion";
import { MasIcono } from "../icono";

export function Acordeon({ items }: { items: { p: string; r: string }[] }) {
  return (
    // keepMounted: las respuestas quedan en el HTML para los buscadores
    <Accordion.Root defaultValue={[0]} keepMounted className="mt-10 grid gap-2.5 lg:mt-0">
      {items.map((x, i) => (
        <Accordion.Item
          key={x.p}
          value={i}
          className="rounded-[1.4rem] bg-muted px-5 transition-colors data-open:bg-background data-open:shadow-puesto data-open:ring-1 data-open:ring-border sm:px-7"
        >
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-5 rounded-md py-5 text-left font-display text-xl leading-snug font-semibold tracking-[-0.02em] transition-colors outline-none hover:text-accent-ink focus-visible:ring-3 focus-visible:ring-ring">
              {x.p}
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-ink transition-transform duration-300 group-data-panel-open:rotate-45">
                <MasIcono className="size-5" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-suave data-ending-style:h-0 data-starting-style:h-0">
            <p className="max-w-xl pb-6 text-muted-foreground">{x.r}</p>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
