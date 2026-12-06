/**
 * One project's posts as an Atom feed — `/projects/<slug>/blog` as a feed.
 *
 * For a reader who follows one tool and not the rest; `/news.xml` is every
 * blog at once. The entries are written by the same `renderPostFeed`, so a
 * post carries the same id in both and a reader subscribed to both shows it
 * once.
 *
 * `feed.xml` cannot shadow a post: a post's slug is `SLUG` in
 * `server/utils/posts.ts`, which has no dot in it.
 *
 * An unknown project is a 404, not an empty feed — an empty feed would tell a
 * reader that a typo is a quiet blog. A known project with no posts yet is a
 * valid empty feed, so a subscription made today starts working with the first
 * post.
 */

import { createError, defineEventHandler, getRouterParam } from 'nuxt/server'
import { bySlug } from '~~/data/projects'
import { blogIndexPath, blogName, projectFeedPath } from '~~/shared/posts/section'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const project = bySlug(slug)
  if (!project) throw createError({ status: 404, statusText: 'No such project' })

  const posts = (await postsFor(slug)).slice(0, POST_FEED_ENTRIES)
  const body = renderPostFeed({
    base: siteOrigin(event),
    posts,
    title: `Basic Automation — ${blogName(slug, project.name)}`,
    subtitle: `Release notes and news for ${project.name}.`,
    selfPath: projectFeedPath(slug),
    htmlPath: blogIndexPath(slug),
  })

  setFeedHeaders(event)
  return body
})
