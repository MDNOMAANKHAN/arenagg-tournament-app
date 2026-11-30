import Link from "next/link";

export default function NotFound() {
  return (
    <main className="public-shell flex min-h-[70vh] items-center justify-center px-5 py-20 text-white">
      <section className="arena-premium-card w-full max-w-2xl rounded-3xl border border-blue-300/20 bg-[#0b1424]/90 p-8 text-center shadow-2xl sm:p-12">
        <p className="text-sm font-black tracking-[0.3em] text-cyan-300">ARENAGG · 404</p>
        <h1 className="mt-5 text-6xl font-black tracking-tight sm:text-8xl">404</h1>
        <h2 className="mt-4 text-2xl font-extrabold">This page isn't in the arena.</h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-300">
          The link may be outdated, or the page may have moved. Head back to ARENAGG and find your next tournament.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="arena-glass-button">Back to home</Link>
          <Link href="/tournaments" className="arena-glass-button arena-glass-secondary">Explore tournaments</Link>
        </div>
      </section>
    </main>
  );
}
