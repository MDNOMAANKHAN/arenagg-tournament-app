import Link from "next/link";

export default function MobileTournamentCTA() {
  return (
    <Link href="/tournaments" className="mobile-tournament-cta sm:hidden" aria-label="Find and join an ARENAGG tournament">
      Find a Tournament <span aria-hidden="true" className="ml-2">→</span>
    </Link>
  );
}
