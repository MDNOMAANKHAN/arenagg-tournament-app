export default function SiteLoading() {
  return (
    <main className="mx-auto flex min-h-[55vh] max-w-5xl flex-col justify-center px-4 py-16" role="status" aria-live="polite" aria-label="Loading ARENAGG">
      <div className="h-3 w-28 animate-pulse rounded-full bg-cyan-400/30" />
      <div className="mt-5 h-10 w-2/3 max-w-md animate-pulse rounded-xl bg-white/10" />
      <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded bg-white/10" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => <div key={item} className="h-48 animate-pulse rounded-2xl border border-blue-300/10 bg-white/[0.04]" />)}
      </div>
      <span className="sr-only">Loading page content…</span>
    </main>
  );
}
