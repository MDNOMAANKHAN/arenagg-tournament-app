import Link from "next/link";

const games = ["FREE FIRE MAX", "BGMI", "VALORANT", "COMMUNITY ESPORTS"];

export default function ArenaMotionExperience() {
  return (
    <section className="arena-motion-stage relative mt-16 overflow-hidden rounded-[2rem] border border-cyan-300/15 px-5 py-12 sm:px-9 sm:py-16" aria-labelledby="arena-motion-heading">
      <div className="arena-motion-grid" aria-hidden="true" />
      <div className="arena-motion-orb arena-motion-orb-one" aria-hidden="true" />
      <div className="arena-motion-orb arena-motion-orb-two" aria-hidden="true" />
      <div className="arena-motion-stars" aria-hidden="true"><i /><i /><i /></div>

      <div className="arena-motion-intro">
        <span className="text-xs font-black tracking-[0.3em] text-cyan-300">ARENAGG / THE COMPETITIVE SPACE</span>
        <h2 id="arena-motion-heading" className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
          Find your game.<br /><span className="arena-motion-kinetic">Own your moment.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Discover community competitions, compare event details and follow your registration journey — all in one place.
        </p>
      </div>

      <div className="arena-motion-marquee" aria-label="Games featured on ARENAGG">
        <div className="arena-motion-marquee-track">{games.map((game) => <span key={game}>✦ {game}</span>)}</div>
        <div className="arena-motion-marquee-track" aria-hidden="true">{games.map((game) => <span key={game}>✦ {game}</span>)}</div>
      </div>

      <div className="arena-motion-bento">
        <article className="arena-motion-panel arena-motion-dashboard">
          <div className="flex items-center justify-between gap-3">
            <span className="arena-motion-label">PLAYER JOURNEY / OVERVIEW</span>
            <span className="arena-motion-status">PUBLIC PLATFORM</span>
          </div>
          <h3 className="mt-5 text-xl font-black text-white sm:text-2xl">From discovery to match day.</h3>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">A simple view of the steps players can take on ARENAGG.</p>
          <div className="arena-motion-chart" aria-label="Illustrative player journey: discover, review, register, track">
            <i style={{ "--arena-bar": "38%" } as React.CSSProperties} />
            <i style={{ "--arena-bar": "57%" } as React.CSSProperties} />
            <i style={{ "--arena-bar": "76%" } as React.CSSProperties} />
            <i style={{ "--arena-bar": "94%" } as React.CSSProperties} />
          </div>
          <div className="arena-motion-chart-labels"><span>DISCOVER</span><span>REVIEW</span><span>REGISTER</span><span>TRACK</span></div>
          <div className="arena-motion-notices" aria-label="Platform navigation shortcuts">
            <span>↗ Browse tournaments</span>
            <span>✓ Review event rules</span>
            <span>⌁ Track registration</span>
          </div>
        </article>

        <article className="arena-motion-panel arena-motion-orbit-panel">
          <span className="arena-motion-label">CHOOSE YOUR ARENA</span>
          <div className="arena-motion-orbit" aria-hidden="true">
            <span className="arena-motion-orbit-core">AG</span>
            <i>🎮</i><i>⚡</i><i>🏆</i>
          </div>
          <h3 className="mt-2 text-lg font-extrabold text-white">Your next competition starts here.</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">Explore the games and formats currently published.</p>
        </article>

        <article className="arena-motion-panel arena-motion-cta-panel">
          <span className="arena-motion-label">READY WHEN YOU ARE</span>
          <div className="arena-motion-beam" aria-hidden="true" />
          <h3 className="mt-3 text-xl font-black text-white">Step into the arena.</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">Check current event details, dates, slots and registration instructions before joining.</p>
          <Link href="/tournaments" className="arena-motion-link mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-white transition hover:-translate-y-1">
            Explore tournaments <span aria-hidden="true">↗</span>
          </Link>
        </article>
      </div>
      <p className="arena-motion-footnote">Illustrative interface animation · Event availability and details are shown on the tournament pages.</p>
    </section>
  );
}
