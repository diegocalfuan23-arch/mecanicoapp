export function Logo() {
  return (
    <a href="#inicio" className="flex min-h-11 items-center gap-2.5 rounded-lg font-display text-xl font-semibold tracking-[-0.03em] outline-none focus-visible:ring-3 focus-visible:ring-ring">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" className="fill-primary" />
        <path d="M7.500 20v-7.500a3.250 3.250 0 0 1 6.500 0V20m0-7.500a3.250 3.250 0 0 1 6.500 0V20" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" />
        <circle cx="21" cy="7" r="2.200" fill="#fff" />
      </svg>
      MecánicoApp
    </a>
  );
}
