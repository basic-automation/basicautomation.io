/**
 * The Atom document for a list of posts, shared by every posts feed.
 *
 * `/news.xml` carries every blog on the site; `/projects/<slug>/blog/feed.xml`
 * carries one project's. They differ in which posts they hold and in what the
 * feed calls itself — never in how an entry is written — so an entry is built
 * in one place and a reader subscribed to both sees the same id for the same
 * post, which is what lets it de-duplicate them.
 *
 * Summaries, not bodies. Rendering a body means Shiki over every fence in every
 * entry on every poll, for a reader that will follow the link anyway; the
 * releases feed makes the same trade.
 */

import type { RequestEvent } from 'nuxt/server'
import { bySlug } from '~~/data/projects'
import { blogIndexPath, isSiteSection, postPath } from '~~/shared/posts/section'
import { xmlEscape } from '~~/shared/xml/escape'

/** How many entries a posts feed carries. A reader wants recent, not complete. */
export const POST_FEED_ENTRIES = 30

export interface PostFeed {
  /** The site's origin, from `siteOrigin(event)`. */
  base: string
  /** Published posts, newest first, already cut to `POST_FEED_ENTRIES`. */
  posts: PostSummary[]
  title: string
  subtitle: string
  /** The feed's own path: its `id` and its `rel="self"` link. */
  selfPath: string
  /** The page the feed is the feed of. */
  htmlPath: string
}

export function renderPostFeed({ base, posts, title, subtitle, selfPath, htmlPath }: PostFeed): string {
  // An empty feed is still a valid feed; `updated` falls back to now so a
  // reader polling before the first post sees a well-formed document.
  const updated = posts[0]?.date ?? new Date().toISOString()

  const items = posts.map((post) => {
    const url = `${base}${postPath(post.project, post.slug)}`
    const blog = isSiteSection(post.project)
      ? 'basic automation'
      : (bySlug(post.project)?.name ?? post.project)

    return `  <entry>
    <title>${xmlEscape(post.title)}</title>
    <id>${xmlEscape(url)}</id>
    <link rel="alternate" type="text/html" href="${xmlEscape(url)}"/>
    <link rel="related" type="text/html" href="${xmlEscape(`${base}${blogIndexPath(post.project)}`)}"/>
    <published>${xmlEscape(post.date)}</published>
    <updated>${xmlEscape(post.date)}</updated>
    <category term="${xmlEscape(post.project)}" label="${xmlEscape(blog)}"/>
    <summary>${xmlEscape(post.summary || post.title)}</summary>
  </entry>`
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${xmlEscape(title)}</title>
  <subtitle>${xmlEscape(subtitle)}</subtitle>
  <id>${xmlEscape(`${base}${selfPath}`)}</id>
  <link rel="self" type="application/atom+xml" href="${xmlEscape(`${base}${selfPath}`)}"/>
  <link rel="alternate" type="text/html" href="${xmlEscape(`${base}${htmlPath}`)}"/>
  <updated>${xmlEscape(updated)}</updated>
  <author>
    <name>Basic Automation</name>
    <uri>${xmlEscape(base)}</uri>
  </author>
${items.join('\n')}
</feed>
`
}

/** The headers every feed answers with. */
export function setFeedHeaders(event: RequestEvent): void {
  event.res.headers.set('content-type', 'application/atom+xml; charset=utf-8')
  event.res.headers.set('cache-control', 'public, max-age=900')
}
