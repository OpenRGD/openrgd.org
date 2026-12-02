import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import { articleMetadata, standardMetadata } from '@/lib/seo/provenance'
import { editorialRegistry, studyForPath, isReleased, browsableBlogPath } from '@/lib/research/editorial'
import ResearchPublicationMeta from '@/components/research-publication-meta'
import { blogPosts, getBlogPost } from '@/lib/blog/posts'

export const dynamicParams = false

export function generateStaticParams() {
  return blogPosts.filter(post=>browsableBlogPath(editorialRegistry,'/blog/'+post.slug)).map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) return {}
  const study=studyForPath(editorialRegistry,'/blog/'+slug)
  if(study&&!isReleased(study)) return standardMetadata({title:post.title,description:post.description,canonicalPath:'/blog/'+slug,robots:{index:false,follow:false}})

  return articleMetadata({
    title: post.title,
    description: post.description,
    canonicalPath: '/blog/' + post.slug,
    publishedTime: study?.release.published_at?.slice(0,10) || post.publishedAt,
    modifiedTime: study?.release.published_at?.slice(0,10) || post.modifiedAt,
  })
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value + 'T00:00:00Z'))
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post || !browsableBlogPath(editorialRegistry,'/blog/'+slug)) notFound()
  const study=studyForPath(editorialRegistry,'/blog/'+slug)
  const researchReleased=!study||isReleased(study)

  const url = 'https://openrgd.org/blog/' + post.slug
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    datePublished: study?.release.published_at?.slice(0,10) || post.publishedAt,
    dateModified: study?.release.published_at?.slice(0,10) || post.modifiedAt,
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      name: 'OpenRGD',
      url: 'https://openrgd.org',
    },
    publisher: {
      '@id': 'https://openrgd.org/#organization',
    },
    image: 'https://openrgd.org/opengraph-image',
    citation: post.sources.map((source) =>
      source.href.startsWith('/') ? 'https://openrgd.org' + source.href : source.href
    ),
  }

  return (
    <main className="blog-article-page">
      <SiteHeader />
      {researchReleased&&<script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />}

      <article className="shell blog-article">
        <header className="blog-article-header">
          <p className="kicker">{post.category.toUpperCase()} · OPENRGD BLOG</p>
          <h1>{post.title}</h1>
          <p className="blog-article-lead">{post.lead}</p>
          <div className="blog-article-meta">
            <span>{study&&!researchReleased?'Manuscript · ':''}{formatDate(study?.release.published_at?.slice(0,10) || post.publishedAt)}</span>
            <span>{post.readTime}</span>
            <span>OpenRGD</span>
          </div>
        </header>

        <div className="blog-article-layout">
          <aside className="blog-article-toc" aria-label="Article contents">
            <span>CONTENTS</span>
            {post.sections.map((section, index) => (
              <a key={section.id} href={'#' + section.id}>
                <i>{String(index + 1).padStart(2, '0')}</i>
                {section.title}
              </a>
            ))}
          </aside>

          <div className="blog-article-body">
            {study&&<ResearchPublicationMeta study={study}/> }
            {post.sections.map((section, index) => (
              <section id={section.id} key={section.id} className="blog-article-section">
                <p className="kicker">SECTION {String(index + 1).padStart(2, '0')}</p>
                <h2>{section.title}</h2>

                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}

                {section.bullets ? (
                  <ul>
                    {section.bullets.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                ) : null}

                {section.code ? (
                  <div className="blog-code-block">
                    <span>{section.code.label}</span>
                    <pre><code>{section.code.value}</code></pre>
                  </div>
                ) : null}

                {section.note ? (
                  <div className="blog-note">
                    <span>BOUNDARY</span>
                    <p>{section.note}</p>
                  </div>
                ) : null}
              </section>
            ))}

            <section className="blog-sources">
              <p className="kicker">SOURCES & PRIMARY CONTEXT</p>
              <h2>Read the underlying material.</h2>
              <div>
                {post.sources.map((source) => (
                  <a key={source.href} href={source.href}>
                    <span>{source.label}</span>
                    <strong>{source.href.startsWith('/') ? 'OPENRGD' : 'SOURCE'} ↗</strong>
                  </a>
                ))}
              </div>
            </section>

            <section className="blog-related">
              <p className="kicker">CONTINUE</p>
              <div>
                {post.related.map((item) => (
                  <a key={item.href} href={item.href}>
                    <span>{item.label}</span>
                    <strong>READ →</strong>
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
      </article>

      <SiteFooter />
    </main>
  )
}
