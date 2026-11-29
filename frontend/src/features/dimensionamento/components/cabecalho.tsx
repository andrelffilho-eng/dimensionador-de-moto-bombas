export function Cabecalho() {
  return (
    <header className="flex items-center gap-3 py-8 sm:py-10">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-identity text-sm font-bold text-identity-foreground"
      >
        M
      </span>
      <span className="text-sm font-semibold tracking-tight sm:text-base">
        Dimensionador de motobombas
      </span>
    </header>
  )
}
