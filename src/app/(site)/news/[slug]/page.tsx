import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { editorialArticles, getEditorialArticle } from "@/lib/editorial-content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return editorialArticles.map((article)=>({slug:article.slug})); }

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params; const article=getEditorialArticle(slug);
 if(!article)return {title:"Article not found | ARENAGG",robots:{index:false,follow:false}};
 return {title:`${article.title} | ARENAGG`,description:article.description,alternates:{canonical:`/news/${article.slug}`},openGraph:{type:"article",url:`/news/${article.slug}`,title:article.title,description:article.description},twitter:{card:"summary_large_image",title:article.title,description:article.description}};
}

export default async function NewsArticlePage({params}:Props){
 const {slug}=await params; const article=getEditorialArticle(slug); if(!article)notFound();
 const structuredData={"@context":"https://schema.org","@type":"Article","headline":article.title,"description":article.description,"mainEntityOfPage":`https://arenagg.live/news/${article.slug}`,"author":{"@type":"Organization","name":"ARENAGG Editorial Team","url":"https://arenagg.live/author/arenagg-editorial-team"},"publisher":{"@type":"Organization","name":"ARENAGG","url":"https://arenagg.live"}};
 return <main className="arena-page min-h-screen px-4 py-10 sm:px-8"><article className="mx-auto max-w-4xl"><nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400"><Link href="/" className="hover:text-cyan-300">Home</Link> / <Link href="/news" className="hover:text-cyan-300">News & Updates</Link> / {article.title}</nav><header className="arena-premium-card rounded-3xl border border-blue-300/15 bg-[#0b1424]/80 p-7 sm:p-10"><p className="text-xs font-black tracking-[0.25em] text-cyan-300">{article.category.toUpperCase()} · {article.readTime.toUpperCase()}</p><h1 className="mt-4 text-3xl font-black leading-tight text-white sm:text-5xl">{article.title}</h1><p className="mt-5 text-lg leading-8 text-slate-300">{article.intro}</p><p className="mt-5 text-xs text-slate-500">Published by <Link href="/author/arenagg-editorial-team" className="text-cyan-300">ARENAGG Editorial Team</Link>. General guidance only; the live tournament page contains the event-specific rules.</p></header><div className="mt-8 space-y-7">{article.sections.map((section,index)=><section key={section.heading} className="rounded-2xl border border-blue-300/10 bg-[#0b1424]/70 p-6 sm:p-8"><h2 className="text-xl font-black text-white sm:text-2xl">{section.heading}</h2>{section.paragraphs.map((paragraph,i)=><p key={i} className="mt-4 text-sm leading-8 text-slate-300 sm:text-base">{paragraph}</p>)}{section.bullets&&<ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">{section.bullets.map(item=><li key={item}>{item}</li>)}</ul>}</section>)}</div><footer className="mt-8 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-6"><h2 className="text-lg font-black text-white">Explore ARENAGG</h2><div className="mt-4 flex flex-wrap gap-4 text-sm font-bold"><Link href="/tournaments" className="text-cyan-300">Browse tournaments →</Link><Link href="/leaderboards" className="text-cyan-300">Team leaderboards →</Link><Link href="/guides" className="text-cyan-300">Player guides →</Link></div></footer></article><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}} /></main>;
}
