import type { Metadata } from "next";
import Link from "next/link";
import { editorialArticles } from "@/lib/editorial-content";

export const metadata: Metadata = {
  title: "Esports News, Player Updates & Tournament Guides | ARENAGG",
  description: "Read ARENAGG editorial updates and practical esports guides for Free Fire MAX, BGMI and Valorant players in India, including tournament preparation and published-results explainers.",
  keywords: ["esports news India", "Free Fire MAX tournament updates", "BGMI esports guides", "Valorant community updates", "gaming tournament news", "esports player resources India"],
  alternates: { canonical: "/news" },
  openGraph: { type: "website", url: "/news", title: "Esports News & Player Resources | ARENAGG", description: "Original community esports explainers, player safety resources and tournament updates from ARENAGG." },
  twitter: { card: "summary_large_image", title: "Esports News & Player Resources | ARENAGG", description: "Original community esports explainers, player safety resources and tournament updates from ARENAGG." },
};

export default function NewsPage() {
  const structuredData = { "@context":"https://schema.org", "@type":"CollectionPage", name:"ARENAGG Esports News & Player Resources", url:"https://arenagg.live/news", mainEntity:{ "@type":"ItemList", itemListElement:editorialArticles.map((article,index)=>({ "@type":"ListItem",position:index+1,url:`https://arenagg.live/news/${article.slug}`,name:article.title })) } };
  return <main className="arena-page min-h-screen px-4 py-10 sm:px-8"><div className="mx-auto max-w-6xl"><nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400"><Link href="/" className="hover:text-cyan-300">Home</Link> / News & Updates</nav><header className="arena-premium-card rounded-3xl border border-blue-300/15 bg-[#0b1424]/80 p-7 sm:p-10"><p className="text-xs font-black tracking-[0.25em] text-cyan-300">COMMUNITY EDITORIAL</p><h1 className="mt-4 text-3xl font-black text-white sm:text-5xl">Esports News & Player Resources</h1><p className="mt-5 max-w-3xl leading-8 text-slate-300">Original explainers and practical resources for players exploring Free Fire MAX, BGMI and Valorant community tournaments in India. Event dates, registration status and competition rules are always confirmed on the individual live tournament page.</p></header><div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{editorialArticles.map(article=><article key={article.slug} className="rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 p-6"><p className="text-xs font-black uppercase tracking-wider text-cyan-300">{article.category} · {article.readTime}</p><h2 className="mt-4 text-xl font-black leading-snug text-white">{article.title}</h2><p className="mt-3 text-sm leading-7 text-slate-300">{article.description}</p><Link href={`/news/${article.slug}`} className="mt-5 inline-flex font-bold text-cyan-300">Read article →</Link></article>)}</div><div className="mt-8 flex flex-wrap gap-4 text-sm"><Link href="/guides" className="font-bold text-cyan-300">Game-specific player guides →</Link><Link href="/tournaments" className="font-bold text-cyan-300">Current tournament listings →</Link></div></div><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}} /></main>;
}
