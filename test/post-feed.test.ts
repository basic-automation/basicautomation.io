import { describe, expect, it } from 'vitest'
import { renderPostFeed } from '~~/server/utils/postFeed'
import { projectFeedPath } from '~~/shared/posts/section'
import type { PostSummary } from '~~/shared/types/post'

const BASE = 'https://basicautomation.io'

const post = (over: Partial<PostSummary> = {}): PostSummary => ({
	project: 'weftdb',
	slug: 'release-1-0-0',
	title: 'WeftDB 1.0.0',
	date: '2026-12-03T17:09:19Z',
	summary: 'The first stable release.',
	draft: false,
	...over,
})

const feed = (posts: PostSummary[], selfPath = projectFeedPath('weftdb')) => renderPostFeed({
	base: BASE,
	posts,
	title: 'Basic Automation — WeftDB news',
	subtitle: 'Release notes and news for WeftDB.',
	selfPath,
	htmlPath: '/projects/weftdb/blog',
})

describe('projectFeedPath', () => {
	it('hangs the feed off the project blog it is the feed of', () => {
		expect(projectFeedPath('weftdb')).toBe('/projects/weftdb/blog/feed.xml')
	})
})

describe('renderPostFeed', () => {
	it('names itself by the path it is served at', () => {
		const xml = feed([post()])
		expect(xml).toContain(`<id>${BASE}/projects/weftdb/blog/feed.xml</id>`)
		expect(xml).toContain(`<link rel="self" type="application/atom+xml" href="${BASE}/projects/weftdb/blog/feed.xml"/>`)
		expect(xml).toContain(`<link rel="alternate" type="text/html" href="${BASE}/projects/weftdb/blog"/>`)
	})

	/**
	 * A reader subscribed to both `/news.xml` and a project's feed de-duplicates
	 * by entry id, so the same post has to come out identical from either.
	 */
	it('writes a post the same entry whichever feed it is in', () => {
		const entry = (xml: string) => xml.match(/<entry>[\s\S]*<\/entry>/)?.[0]
		const one = entry(feed([post()]))
		expect(one).toBeDefined()
		expect(entry(feed([post()], '/news.xml'))).toBe(one)
		expect(one).toContain(`<id>${BASE}/projects/weftdb/blog/release-1-0-0</id>`)
	})

	it('takes its updated date from the newest post', () => {
		const xml = feed([post({ date: '2026-12-03T17:09:19Z' }), post({ slug: 'older', date: '2026-11-12T00:00:00Z' })])
		expect(xml.match(/<updated>([^<]*)<\/updated>/)?.[1]).toBe('2026-12-03T17:09:19Z')
	})

	it('is a well-formed feed with no posts in it', () => {
		const xml = feed([])
		expect(xml).not.toContain('<entry>')
		expect(Number.isNaN(Date.parse(xml.match(/<updated>([^<]*)<\/updated>/)?.[1] ?? ''))).toBe(false)
		expect(xml.trimEnd().endsWith('</feed>')).toBe(true)
	})

	it('escapes what a post author typed', () => {
		const xml = feed([post({ title: 'R&D <beta>', summary: '' })])
		expect(xml).toContain('<title>R&amp;D &lt;beta&gt;</title>')
		// No summary falls back to the title rather than an empty element.
		expect(xml).toContain('<summary>R&amp;D &lt;beta&gt;</summary>')
	})

	it('escapes the feed title too', () => {
		const xml = renderPostFeed({ base: BASE, posts: [], title: 'A & B', subtitle: 's', selfPath: '/x.xml', htmlPath: '/x' })
		expect(xml).toContain('<title>A &amp; B</title>')
	})
})
