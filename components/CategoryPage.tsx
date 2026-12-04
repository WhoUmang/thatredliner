import Link from 'next/link';

type Topic = { title: string; detail: string; href?: string; linkLabel?: string };
export function CategoryPage({ eyebrow, title, intro, topics, guideHref = '/guides/' }: { eyebrow:string; title:string; intro:string; topics:Topic[]; guideHref?:string }) {
 return <>
  <section className="page-hero"><div className="wrap"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{intro}</p></div></section>
  <section className="section"><div className="wrap">
   <div className="section-kicker">THE PRACTICAL PLAYBOOK</div><h2>What matters to owners</h2>
   <p className="category-intro">Use these checklists as a starting point. Exact specifications, service intervals and costs vary by vehicle, model year and location—confirm them in the owner's manual or with the manufacturer.</p>
   <div className="article-grid category-topic-grid">{topics.map((topic,i)=><article className="article-card category-topic-card" key={topic.title}>
    <span className="tag">FIELD NOTE / {String(i+1).padStart(2,'0')}</span><h3>{topic.title}</h3><p>{topic.detail}</p>
    {topic.href && <Link className="read" href={topic.href}>{topic.linkLabel ?? 'Explore this guide'} ↗</Link>}
   </article>)}</div>
   <div className="category-next"><div><div className="section-kicker">KEEP LEARNING</div><h2>Make the next decision a better one.</h2><p>Read our existing ownership guides or use the free calculators to work through the numbers with your own inputs.</p></div><div className="category-next-links"><Link className="button" href={guideHref}>Browse all guides ↗</Link><Link className="button secondary" href="/tools/">Use free calculators ↗</Link></div></div>
  </div></section>
 </>;
}
