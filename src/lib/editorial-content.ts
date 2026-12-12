export type EditorialArticle = {
  slug: string;
  category: string;
  title: string;
  description: string;
  readTime: string;
  intro: string;
  sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
};

export const editorialArticles: EditorialArticle[] = [
  {
    slug: "how-to-choose-an-esports-tournament-in-india",
    category: "Player guide",
    title: "How to Choose an Online Esports Tournament in India",
    description: "A practical checklist for comparing Free Fire MAX, BGMI and Valorant community tournaments before you register.",
    readTime: "5 min read",
    intro: "A tournament poster can make an event look exciting, but the most important information is in its rules and registration details. Before joining a Free Fire MAX, BGMI or Valorant community competition, take a few minutes to confirm that the event is suitable for your team and that its published terms are clear.",
    sections: [
      { heading: "Confirm the game and competition format", paragraphs: ["Start by checking the exact game title and mode. Free Fire MAX, BGMI and Valorant have different match formats and team requirements. Do not assume that a squad size, map, mode or match structure used by one event applies to another.", "Read the individual tournament page rather than relying only on an old social-media poster. The live listing should be treated as the current source for the event's schedule, eligibility and registration status."] },
      { heading: "Check the date, time and roster rules", paragraphs: ["Make sure every teammate can attend at the listed time. Check the number of required players, whether substitutes are allowed, age or region eligibility if specified, and which in-game names or identifiers the organiser asks you to provide.", "Ask your team to review the same rules before registration. A team captain should not submit details on behalf of players who have not agreed to participate."] },
      { heading: "Understand entry fees and prizes", paragraphs: ["If an entry fee applies, confirm the amount, payment recipient, accepted method and refund conditions on the event's official page. Check the prize description, winner criteria and payout conditions before paying. If any detail is missing or contradictory, contact the organiser through the published support channel first.", "Never share an OTP, password, UPI PIN or banking login to enter a gaming competition. Keep payment acknowledgements and registration references private and secure."] },
      { heading: "Review fair-play and dispute rules", paragraphs: ["Look for rules about cheating, prohibited tools, match interruptions, disconnections, evidence submission and disputes. A useful event page explains how a concern is reviewed and which organiser contact handles it.", "Do not assume a result is official until the organiser has reviewed and published the standings. Use the published results page rather than unofficial screenshots or forwarded messages."] },
      { heading: "Use the current ARENAGG event listing", paragraphs: ["On ARENAGG, open the tournaments page, choose the relevant game and review the event details before following its registration link. Availability can change as registration opens, closes or an event begins.", "General guides are educational only. The specific tournament page and its published rules take priority for every event."] }
    ]
  },
  {
    slug: "how-arenagg-published-results-and-team-rankings-work",
    category: "Results & rankings",
    title: "How Published Esports Results and Team Rankings Work",
    description: "Understand placements, points, kills and how ARENAGG team standings are calculated from published tournament results.",
    readTime: "4 min read",
    intro: "Tournament rankings are useful only when visitors can understand where the numbers came from. ARENAGG displays standings after an organiser publishes eligible results. This guide explains the difference between an event result and an aggregate team leaderboard.",
    sections: [
      { heading: "Event results are the source record", paragraphs: ["An event result belongs to one completed tournament. It can include a team's placement, points and kills when those fields are part of the competition format. Results are not treated as final public standings until they have been published through the organiser's workflow.", "A missing results table does not mean that a team placed last. It means that no verified result is currently available to show for that event."] },
      { heading: "Aggregate rankings combine published events", paragraphs: ["A team leaderboard can summarise performance across multiple completed events. ARENAGG's public team rankings use only rows available through its published-results data source. Teams are grouped by game so results from different games are not mixed into one comparison.", "The ranking view can compare total published points, wins, podium finishes and best placement. These are descriptive statistics, not a promise of future performance or an official ranking issued by a game publisher."] },
      { heading: "Why unpublished or pending data is excluded", paragraphs: ["Registration status, payment status and private player details are not competition results. They should not be used to create public performance claims. Pending registrations, draft events and unreviewed results are therefore not suitable inputs for a public leaderboard.", "If an event result is corrected by its organiser, the public standings should reflect the published record after the correction is completed."] },
      { heading: "How to read a team profile", paragraphs: ["A public team profile should show the game, completed events with published results, placements and available score fields. It should not expose registration phone numbers, payment references, private player identifiers or unapproved roster information.", "Use the tournament link beside a result to understand the event context. A team's historical results should never be interpreted as a guarantee that it will win another competition."] }
    ]
  },
  {
    slug: "safe-esports-tournament-registration-checklist",
    category: "Registration safety",
    title: "Esports Tournament Registration Safety Checklist",
    description: "What players should verify before submitting team details or paying an entry fee for an online gaming tournament.",
    readTime: "4 min read",
    intro: "Joining an online gaming competition should be straightforward, but players should check the organiser, event rules and payment instructions before sharing information. This checklist applies to community competitions for Free Fire MAX, BGMI, Valorant and other games.",
    sections: [
      { heading: "Use the official event page", paragraphs: ["Open the event from the organiser's official website. Check that the game, title, schedule, team size, eligibility, registration window and status are consistent. Be careful with copied posters and shortened links shared by unknown accounts."] },
      { heading: "Share only the requested information", paragraphs: ["Read the form before entering details. Provide only the information needed to organise the competition. Never enter your game password, email password, one-time passcode, UPI PIN, card PIN or banking credentials into a tournament registration form.", "A payment screenshot or contact detail can contain personal information. Do not post it publicly or send it to unrelated players. Follow the site's privacy information to understand how submitted information is handled."] },
      { heading: "Verify payment instructions", paragraphs: ["If the event charges an entry fee, check the amount and recipient against the official event page immediately before payment. Do not rely on a payment address sent privately by someone claiming to be an organiser if it differs from the published instructions.", "Review cancellation and refund conditions before paying. Save the transaction acknowledgement and registration reference, but keep them private when asking for support."] },
      { heading: "Keep proof and use official support", paragraphs: ["Save the event rules, registration acknowledgement and relevant payment reference until the competition is complete. If your registration status is unclear, use the official tracking route and contact information published on the website.", "If a message asks you to install an unknown app, share remote access or disclose a one-time code, stop and verify the request through the official support channel."] },
      { heading: "Report concerns responsibly", paragraphs: ["If you notice an incorrect event detail or suspicious payment instruction, contact the site operator with the event URL and a clear description. Avoid publishing another player's phone number, payment evidence or private registration information while reporting a problem."] }
    ]
  }
];

export function getEditorialArticle(slug: string) {
  return editorialArticles.find((article) => article.slug === slug) ?? null;
}
