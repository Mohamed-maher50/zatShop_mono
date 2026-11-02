interface PageLoadingProps {
  label: string;
}

export function PageLoading({ label }: PageLoadingProps) {
  return (
    <main
      id="main"
      role="status"
      aria-live="polite"
      className="grid min-h-[65vh] place-items-center bg-background px-6 py-16 text-foreground"
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <span
          aria-hidden="true"
          className="text-3xl font-semibold tracking-[-0.08em] motion-safe:animate-pulse"
        >
          zat.
        </span>
        <span aria-hidden="true" className="h-px w-24 bg-border">
          <span className="block h-px w-8 bg-foreground" />
        </span>
        <p className="text-xs tracking-wide text-muted-foreground">{label}</p>
      </div>
    </main>
  );
}
