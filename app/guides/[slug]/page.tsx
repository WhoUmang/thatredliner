import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { guides } from '@/lib/guides';

const siteUrl = 'https://thatredliner.com';

export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) return {};

  const canonical = `/guides/${guide.slug}/`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      url: canonical,
      title: guide.title,
      description: guide.description,
      siteName: 'That Redliner',
    },
    twitter: {
      card: 'summary',
      title: guide.title,
      description: guide.description,
    },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();

  const pageUrl = `${siteUrl}/guides/${guide.slug}/`;
  const relatedGuides = guides
    .filter((item) => item.slug !== guide.slug)
    .sort((a, b) => Number(b.category === guide.category) - Number(a.category === guide.category))
    .slice(0, 3);
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    articleSection: guide.category,
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    author: { '@type': 'Organization', name: 'That Redliner', url: siteUrl },
    publisher: { '@type': 'Organization', name: 'That Redliner', url: siteUrl },
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${siteUrl}/guides/` },
      { '@type': 'ListItem', position: 3, name: guide.title, item: pageUrl },
    ],
  };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, '\\u003c') }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, '\\u003c') }} />
    <section className="page-hero">
      <div className="wrap">
        <div className="eyebrow">{guide.category} · THAT REDLINER GUIDE</div>
        <h1>{guide.title}.</h1>
        <p>{guide.intro}</p>
      </div>
    </section>
    <article className="wrap content">
      {guide.sections.map((section) => <section key={section.heading}>
        <h2>{section.heading}</h2>
        {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </section>)}
      <div className="notice">Editorial note: this is general information, not model-specific repair instruction. Verify current prices and technical details with the vehicle manufacturer or an authorised professional.</div>
      <p><Link href="/tools/">Try our free vehicle calculators →</Link></p>
      <section className="related-guides" aria-labelledby="related-guides-heading">
        <h2 id="related-guides-heading">Keep exploring</h2>
        <div className="article-grid">
          {relatedGuides.map((item) => <article className="article-card" key={item.slug}>
            <span className="tag">{item.category}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <Link className="read" href={`/guides/${item.slug}/`}>Read the guide ↗</Link>
          </article>)}
        </div>
      </section>
    </article>
  </>;
}
