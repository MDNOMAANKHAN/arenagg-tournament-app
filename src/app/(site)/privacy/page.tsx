import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "ARENAGG privacy notice explaining information collection, use, sharing, retention and privacy requests.",
  keywords: ["ARENAGG privacy policy", "tournament registration privacy", "esports data privacy"],
  alternates: { canonical: "/privacy" },
};

const sections = [
  ["1. Who operates ARENAGG", "ARENAGG is a community esports tournament platform. This page currently identifies the service as ARENAGG but does not publish the operator’s formal legal name, registered/business address or a separate designated grievance officer. Until those details are published, contact the operator through the Privacy Request page or call 7330804540. The phone number is a contact channel, not a substitute for the missing formal identity/address disclosure."],
  ["2. Information we collect", "For tournament registration, the form collects a team name, captain and player names, in-game IDs, a captain's phone number and tournament/registration details. Paid tournaments require a payment screenshot and UPI transaction reference (UTR) before the registration can be submitted. We also record your Terms acceptance and Privacy Policy acknowledgement, policy versions and time. The website may process technical data such as IP address, browser/device details, request timestamps and security/rate-limit logs to operate the service and prevent abuse. Do not provide information that is not requested."],
  ["3. Purposes and lawful basis", "We use the information to create and manage registrations, contact captains about event changes and approvals, verify payments, administer matches and results, prevent spam/fraud, respond to support and privacy requests, maintain security, and meet applicable legal obligations. We do not use registration contact details for unrelated marketing without a separate appropriate permission."],
  ["4. Registration notice and consent", "Before you submit registration information, we provide links to these Terms and this Privacy Policy and ask you to affirmatively accept the Terms and acknowledge the Privacy Policy. Acceptance records include the document versions and time. You may withdraw consent where processing is based on consent, but withdrawal may affect our ability to provide registration or tournament services that depend on the information."],
  ["5. Payments and sensitive credentials", "Payments are made using the instructions shown for a tournament. Paid registrations require a payment screenshot and UPI transaction reference (UTR) at submission for manual verification. Payment proof is used only for verification, resolving payment disputes and related administration. We do not ask for UPI PINs, banking passwords, card PINs or OTPs. Never send those credentials to us."],
  ["6. Sharing and service providers", "Access is limited to authorised organisers and personnel who need information to administer tournaments or handle support. We use service providers for website hosting, database/storage, security and other technical operations. Providers process information for their service purposes under their own terms and our configured arrangements. We may disclose information when legally required or reasonably necessary to protect users, investigate abuse, enforce rules or resolve disputes. We do not sell personal data."],
  ["7. Public tournament information", "Team names, tournament participation, standings and results may be displayed publicly. Do not enter phone numbers, email addresses, passwords, payment credentials or other private information into team names or public fields. Payment proofs and captain contact details are not intended for public display."],
  ["8. Security", "We use reasonable technical and organisational measures intended to protect data, including access controls and restricted handling of payment proofs. No online service can guarantee absolute security. If a personal-data incident occurs, we will investigate, take steps to mitigate harm and provide notices or reports as required by applicable law."],
  ["9. Retention", "We retain registration details and payment proofs for tournament administration, payment verification, fraud prevention, dispute handling and applicable accounting or legal requirements. ARENAGG does not currently publish a fixed retention period or claim that automatic deletion is implemented for every record or backup. We review records and deletion requests and delete or anonymise information when appropriate and technically possible, unless it must be retained for a legal, payment, security or dispute-related reason."],
  ["10. Your privacy requests", "You may request information about processing, correction of inaccurate data, deletion where applicable, withdrawal of consent, or raise a privacy grievance. Use our Privacy Request form. We may ask for reasonable verification to protect your information and will explain if we cannot fulfil a request because of a legal obligation or legitimate retention need."],
  ["11. Children and guardian involvement", "ARENAGG tournaments may have age-specific eligibility rules. If a participant is under 18, a parent or legal guardian must review the applicable tournament rules and separately approve participation before registration. The current registration workflow does not independently verify guardian identity or capture verified guardian approval; the registration checkbox is not proof of guardian consent. Organisers may decline or cancel a minor’s registration if the required guardian approval cannot be reasonably confirmed. A parent or guardian may submit a privacy request on behalf of a child, subject to verification."],
  ["12. Third-party links", "Links to WhatsApp, game publishers, payment applications or other external services are provided for convenience. Those services have separate privacy practices and terms. Review them before sharing information."],
  ["13. Changes and effective date", "We may revise this notice as the platform, data practices or legal requirements change. We will publish the updated version and effective date and provide additional notice where required."],
  ["14. Contact and grievance", "For privacy requests or complaints, use /privacy-request or call 7330804540. Please do not include passwords, OTPs, UPI PINs, card details or government ID numbers in messages. We will review requests, may seek proportionate identity/authority verification, and explain when a request cannot be completed because of applicable retention requirements. The operator’s formal legal name, address and designated grievance contact are not yet published and remain an outstanding disclosure."],
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-8 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">ARENAGG · Legal</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">Privacy Policy</h1>
      <p className="mt-4 text-sm text-slate-400">Version 1.4 · Effective 29 November 2026 · Last updated 29 November 2026</p>
      <div className="mt-8 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 text-sm leading-7 text-slate-300">
        This notice describes information the current registration and website features may collect, how we use and share it, retention considerations, and how you can request access, correction or deletion where applicable. We collect only information needed for tournament participation, payment verification, communication and site security.
      </div>
      <div className="mt-10 space-y-8">
        {sections.map(([heading, body]) => (
          <section key={heading}>
            <h2 className="text-lg font-bold text-white">{heading}</h2>
            <p className="mt-2 leading-7 text-slate-300">{body}</p>
          </section>
        ))}
      </div>
      <p className="mt-10 border-t border-white/10 pt-6 text-sm leading-6 text-slate-400">
        This notice is intended to explain the current public-facing data practices; it is not legal advice or a certification of compliance. The actual data flows, provider contracts, retention/deletion controls, security measures, guardian-consent process and formal operator/grievance disclosures should be verified and reviewed by qualified Indian counsel.
      </p>
      <Link href="/privacy-request" className="mt-5 inline-flex font-semibold text-cyan-300 hover:text-white">Submit a Privacy Request →</Link>
      <Link href="/terms" className="mt-5 inline-flex font-semibold text-cyan-300 hover:text-white">Read the Terms & Conditions →</Link>
    </main>
  );
}
