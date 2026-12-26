"use client";

import { Switch } from "@base-ui/react/switch";

export function Interruptor(props: { checked: boolean; onCheckedChange: (activo: boolean) => void; "aria-label": string }) {
  return (
    <Switch.Root
      {...props}
      className="inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full bg-foreground/20 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 data-checked:bg-accent"
    >
      <Switch.Thumb className="block size-6 translate-x-1 rounded-full bg-white shadow-sm transition-transform data-checked:translate-x-7" />
    </Switch.Root>
  );
}
