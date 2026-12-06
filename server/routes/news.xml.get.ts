/**
 * One Atom feed for every published post, across every blog on the site.
 *
 * The same list `/news` renders — the organization's own news and each
 * project's, newest first — so a reader subscribed here sees what a visitor
 * to `/news` sees. Drafts are never in it: `latestPosts` filters them, as it
 * does for every listing. Each project's own feed is
 * `/projects/<slug>/blog/feed.xml`; both are written by `renderPostFeed`.
 */

import { defineEventHandler } from 'nuxt/server'
import { SITE_BLOG_PATH } from '~~/shared/posts/section'

export default defineEventHandler(async (event) => {
  const body = renderPostFeed({
    base: siteOrigin(event),
    posts: await latestPosts(POST_FEED_ENTRIES),
    title: 'Basic Automation — news',
    subtitle: 'Every post from Basic Automation and its projects.',
    selfPath: '/news.xml',
    htmlPath: SITE_BLOG_PATH,
  })

  setFeedHeaders(event)
  return body
})
