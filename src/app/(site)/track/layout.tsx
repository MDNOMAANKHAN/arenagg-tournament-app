import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Tournament Registration | ARENAGG",
  description: "Check the status of your ARENAGG esports tournament registration using your registration ID. Keep your ID private and contact support if you need help.",
  alternates: { canonical: "/track" },
  robots: { index: false, follow: true, noarchive: true },
  openGraph: { type: "website", url: "/track", title: "Track Tournament Registration | ARENAGG", description: "Check your ARENAGG tournament registration status using your registration ID." },
};

export default function TrackLayout({ children }: { children: React.ReactNode }) { return children; }
