import Link from "next/link";

export function Pie() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-7 gap-y-2 px-5 py-5 text-[15px] text-muted-foreground sm:px-6">
        <span>© {new Date().getFullYear()} MecánicoApp</span>
        <nav aria-label="Pie" className="flex gap-6">
          <Link href="/ayuda" className="py-2.5 underline-offset-4 hover:underline">Ayuda</Link>
          <Link href="/privacidad" className="py-2.5 underline-offset-4 hover:underline">Privacidad</Link>
        </nav>
      </div>
    </footer>
  );
}
