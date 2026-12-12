import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Request & Grievance | ARENAGG",
  description: "Contact ARENAGG about personal-data access, correction, deletion requests where applicable, consent withdrawal or a privacy grievance.",
  alternates: { canonical: "/privacy-request" },
  robots: { index: false, follow: true, noarchive: true },
  openGraph: { type: "website", url: "/privacy-request", title: "Privacy Request & Grievance | ARENAGG", description: "Submit a privacy-related request or grievance to ARENAGG." },
};

export default function PrivacyRequestLayout({ children }: { children: React.ReactNode }) { return children; }
