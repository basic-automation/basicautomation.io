# basicautomation.io

The public site for [Basic Automation](https://github.com/basic-automation) — a
showcase for every open-source project the organization publishes.

The framing throughout is **toolmaker**: Basic Automation designs and builds
software tools for businesses, and publishes the sharp ones. An artificer makes
the instruments other people work with, and is the first to use them. Copy should
read that way — the projects are instruments with one job each, evidence of the
work, not products with feature lists.

Nuxt 4 with server-side rendering, Tailwind v4, and the **Paleday Tailwind**
palette from the Omarchy theme set. One flat background, no cards, no borders,
no rounded corners, Fira Code throughout: structure comes from rules and accent
bars the way a terminal does it. The one deliberate exception is the masthead,
a "glass" pane with a bevel, a drop shadow and rounded ends; everything below
it is flat. It stays at the top of the window as the page scrolls — except in
a window under 30rem tall (a phone held sideways, a desktop zoomed to 400%),
where it would take a third to a half of the screen and scrolls away instead.
Links to a heading, and keyboard focus, always stop below it.

## What renders where

| Route | What it is |
| --- | --- |
| `/` | The pitch, live project stats, and the catalogue |
| `/projects` | Every public project |
| `/projects/<slug>/about` | A marketing page per project: hero, why it exists, features, a worked example, the recent releases, and the repo's README folded away underneath — once opened, it stays open for Back, Forward and a reload, at the place the visitor was reading (put back in one jump, as a browser restores a page — the site's smooth scrolling is for following a link, not for returning), and its images arrive with their sizes, so nothing jumps as they load. A desktop app's page also gets a download section: a direct link per platform to the newest release's installers. `/projects/<slug>` redirects here |
| `/projects/<slug>/docs` | A project's documentation, for the projects that have any (`docs: true` in `data/projects.ts`): an index by group, and `/projects/<slug>/docs/<page>` for one page. The pages are markdown in `project-docs/<slug>/`, bundled into the server at build time — edited and reviewed like code, so unlike posts they change only with a deploy. The tab appears only where there is something behind it |
| `/projects/<slug>/blog` | That project's news, and `/projects/<slug>/blog/<post>` for one post |
| `/news` | The organization's own news, for what is about Basic Automation rather than one tool |
| `/admin` | The post editor — behind a login the app checks itself, and absent over Tor (below) |
| `/status` | Whether the site is rendering live data or the fallback snapshot, whether the onion service was last reached over Tor, and how long it has been up |
| `/releases.xml` | An Atom feed of every release across every project |
| `/news.xml` | An Atom feed of every published post, the site's own and every project's — `/news` as a feed |
| `/projects/<slug>/blog/feed.xml` | An Atom feed of one project's posts — that project's news as a feed, linked from its news page |
| `/sitemap.xml` | Built from the same project list the pages render from |
| `/robots.txt` | Allows everything, points at the sitemap |
| `/api/projects` | Card-level JSON for every project |
| `/api/projects/<slug>` | One project, README and release history included |
| `/healthz` | Liveness for the container healthcheck, plus the data source, the onion service's state, uptime, and how many README images were measured, kept at the snapshot's size, or left unsized |

Each project page also carries `SoftwareSourceCode` JSON-LD and its own Open
Graph card, so a link to it previews as itself rather than as the organization.
An app with a download section adds `SoftwareApplication` beside it — the
systems it has installers for, the version they are, the release page, free —
built from exactly what that section renders, so it is absent whenever the
section is. A project's search-result description is its `metaDescription`, at
most 160 characters so it is not cut off; the longer `summary` is the lede and
the social preview's text.
Every page that names a card also gives its size and a text alternative
(`og:image:width`, `og:image:height`, `og:image:alt`). A project card's URL
carries the fingerprint it was rendered from (`?v=…`, from
`public/projects/og/cards.json`), so a re-rendered card is a new URL rather than
one a network has already cached the old picture under.
A screenshot cut from upstream does the same with the upstream blob it was cut
from (`public/projects/shots/sources.json`), so a re-cut reaches repeat
visitors at once rather than after its day-long cache.
Each post carries `BlogPosting` JSON-LD naming the blog it belongs to. Every
page names its one address with `<link rel="canonical">`, the same string as its
`og:url` and its sitemap entry, so `/PROJECTS` or `/news/` or a tracking query
string is never mistaken for a second page. `/projects/<slug>`, a permanent
redirect to the project's about tab, hands its query string on, so a campaign
link's `utm_*` tags are not lost on the way.

## Posts

Posts are markdown files at `$CONTENT_DIR/posts/<project>/<slug>.md`, on the
named volume `basicautomation-content` — that volume is the only copy, so it
belongs in the backup set. `site` is the reserved section for `/news`. They are
rendered at request time by the same `marked` + Shiki pipeline as the READMEs,
so a post needs no rebuild — except that a post's headings keep their level
(its title is the page's `h1`, so its `##` is an `h2`), where a README's are
demoted one. Drafts are hidden from every listing, the feed and the sitemap,
and carry `noindex`, but are reachable by URL, for previewing.

Every post and blog page names one canonical address, previews with its
blog's card (the project's own, or the organization's for `/news`), and
carries structured data: `BlogPosting` per post, `Blog` on each blog's index.
`/news.xml` is the feed. CI renders all of this against a few test posts in
`test/fixtures/content/` — never the live content.

`/admin` writes them. The app authenticates the editor itself: `/admin` and
`/api/admin/*` answer 401 without the editor's credential, which is the same
user and bcrypt hash as the basic auth Caddy asks for in front, so a browser is
prompted once. That makes the network path irrelevant — a request that reached
the container without going through Caddy, from another container on its
network, is asked for the credential too. Set `NUXT_ADMIN_USER` and
`NUXT_ADMIN_PASSWORD_HASH` (a bcrypt hash, as `caddy hash-password` prints);
without both, the editor is a 404 everywhere but `nuxt dev`.

Over Tor the editor does not exist at all, credential or not: the onion gateway
marks everything it forwards `x-via-onion`, overwriting any copy a visitor sent,
and a marked request is a 404. Every handler under `server/api/admin/` calls
`requireEditor` first, and a unit test fails if one does not.

## How the data works

Each page is rendered per request. Stars, versions, downloads, licenses,
release tags and READMEs come from the GitHub and crates.io APIs at render time —
nothing is baked in at build.

Those upstream calls sit behind Nitro's cache (`server/utils/github.ts`),
stale-while-revalidate for 6 hours. How long a response counts as fresh is
worked out from the number of projects (`shared/github/budget.ts`): each repo
costs three GitHub calls per refresh, and the site keeps itself to 54 of
GitHub's 60 anonymous requests an hour. Seven projects gives 30 minutes — 42
calls an hour. With a token the site allows itself 300 of GitHub's 5,000 and
the same seven projects refresh every 5 minutes — 252 calls an hour; the
deployed site has one. A visitor always gets freshly rendered markup, and adding
a project lengthens the freshness window instead of quietly running the site
into the rate limit. `/status` says which of the two it is running on.

The download section on an app's page comes out of that same releases call,
since each release in it lists its files: `pickDownload`
(`shared/github/releases.ts`) takes the newest full release that has
installers — or the newest pre-release, while there is no full one — and drops
the files nobody installs by hand (signatures, updater archives and manifests,
the source archive). `groupInstallers` (`shared/github/installers.ts`) sorts the
rest by platform and edition from their Tauri bundle names. What the section
says around the links — which edition to take, what the first launch looks like
on an unsigned build — is editorial, in the project's `downloads` entry in
`data/projects.ts`. With no release carrying installers, the section is not
drawn, and the hero's link and the release strip still lead to the release page.

Each GitHub request is conditional: the site keeps the ETag of the last answer
and sends `If-None-Match`, and a repo that has not changed comes back
`304 Not Modified` — which, with a token, costs none of the quota
(`shared/github/conditional.ts`). `/status` shows how many of its calls were.

If GitHub or crates.io is unreachable, the render keeps the last answer it had
for that repo, marked `stale`. A process that has not reached upstream since
it started falls back to `data/projects.generated.json` instead, a committed
snapshot refreshed by `npm run sync`. Either way an upstream outage degrades the
numbers, not the site. A failed refresh never swaps live numbers for older
snapshot ones.
The same holds piece by piece: a refresh whose repo call succeeded but whose
README, release list or crate numbers did not keeps that piece from the last
live answer, and `/status` says which pieces it is showing that way.

Set `NUXT_GITHUB_TOKEN` in the server's environment to lift the anonymous rate
limit (the compose file fills it from `BASICAUTOMATION_GITHUB_TOKEN`; a bare
`GITHUB_TOKEN` is read by `npm run sync` but not by the server). It is optional;
nothing needs it to work.

`/status` shows which of the three is happening right now (live, stale or snapshot), per project, along with
GitHub's own count of the rate limit — how many calls are left this hour and when
it resets, read from the headers of its last response — and when the onion
service was last reached over Tor, from the gateway's own ten-minute self-fetch.
Thirty minutes without one turns `/healthz`'s `status` to `degraded` (still a
200: the clearnet site is serving). The server
also logs one JSON object per request on stdout, failed ones included, each
with the client's `ua` and `ref`, the `ip` Caddy forwarded (behind Docker's port
proxy that is the bridge gateway) and `cfIp`, the visitor as Cloudflare names
them — a header, not a verified hop. `docker logs basicautomation-site | jq
'select(.status >= 400)'`, or `select(.via == "onion")` for the visits that
came over Tor, which carry no address at all — and warns once an hour for
as long as it has been answering from the snapshot, once when the GitHub
quota runs out (`event: "upstream.rate_limited"`), and once an hour while the
onion service is unreachable (`onion.unreachable`, then `onion.recovered`). Every other line the app
writes is JSON too, with an `event` to select on — a GitHub call that failed and
fell back is `upstream.fetch_failed`, saying which fallback (`stale` or
`snapshot`) it got.

## Adding a project

1. Add an entry to `data/projects.ts`. That file is the editorial layer: the
   pitch, the feature copy, and the code sample that shows what the thing feels
   like to use. Everything that moves on its own is fetched, not typed. Give it
   a `metaDescription` of 160 characters or fewer (a test fails otherwise), and
   an app with `downloads` an `applicationCategory`.
2. If it has a wordmark, drop it in `public/projects/<slug>.svg` and set `logo`.
   Its lettering must be outlines, not live `<text>`: an SVG shown as an image
   cannot load a font (a test fails otherwise).
   Same for a screenshot in `public/projects/shots/`. A card shows the
   wordmark; set `cardImage` (16:10) only when the card should lead with art
   instead, as Skidbladnir's does for its 1.0 campaign, and run `npm run cuts`
   (ImageMagick) to cut it down to the 560 and 800 px widths the card's
   `srcset` offers. A test fails if they are missing. Then run `npm run sizes`,
   which records each image's intrinsic size in
   `data/asset-sizes.generated.json` so the page can reserve its space before
   the file arrives. CI fails if that file and the images disagree.
3. Run `npm run og` to render its social card into `public/projects/og/`, and
   commit it. Cards are generated rather than rendered per request: everything
   on one is editorial, and nothing live belongs in an image a social network
   caches for a month.
4. Run `npm run sync` to refresh the offline fallback snapshot.

Editing an existing project's name, kind, hero line, tagline, status, accent or
wordmark changes its card too, so re-render it the same way. CI will tell you if
you forget: `npm run og:check` recomputes what every committed card was rendered
from and fails when one no longer matches `data/projects.ts`.

## Development

```sh
npm install
npm run dev          # http://localhost:3000
npm run build        # .output/ — a self-contained Nitro node server
npm run start        # serve the build
npm run typecheck    # vue-tsc on the TypeScript 6.0 API, as TS 7.0 advises for Vue
NUXT_TRY_V5=1 npm run typecheck  # …again under Nuxt 5's defaults, as CI does
npm test             # unit tests over the pure helpers in shared/
npm run sync         # refresh data/projects.generated.json
npm run og           # re-render the per-project social cards (needs Chromium)
npm run og:check     # are the committed cards still current? (no Chromium)
npm run shot         # re-cut the screenshots from their READMEs' own (needs ImageMagick)
npm run shot:check   # has an upstream screenshot changed since its cut? (network)
npm run cuts         # cut card art down to its srcset widths (needs ImageMagick)
npm run bases        # runtime Alpine still matches the node base (needs docker)
npm run contrast     # WCAG contrast for every palette colour, against the ground
npm run sizes        # re-read every image's intrinsic size
npm run audit:runtime # advisories for what the build ships, server and client
```

`npm test` is Vitest over the pure functions in `shared/` — README rewriting,
release shaping, heading slugs — and nothing else. It boots no Nitro and renders
no component: what a running server does is what `npm run check` asserts.

`npm run check` walks a running build: every page, every internal link and
asset (each static file must carry a `Cache-Control`, and no rendered page may
be cacheable), every URL the sitemap promises, and every social card (which must state
its size and alt text), plus three paths that must answer 404 and every
project's `/projects/<slug>`, which must redirect with its query string intact. It also asserts the structural accessibility of each page
— one `h1`, one `main`, a language, a named `nav` when there is more than one,
an `alt` on every image, no positive `tabindex`. It is what CI runs after the build, because a bundle that
compiles is not the same as a site that renders.

```sh
npm run start &
npm run check                      # against http://127.0.0.1:3000
npm run check -- --external        # also follow links off the site
npm run a11y                       # axe-core over every page, through jsdom
npm run a11y:browser               # the layout rules, in headless Chromium
npm run a11y:firefox               # …and the same, in headless Firefox
npm run check:navigation           # Back, reload and README links, in Chromium (--firefox too)
npm run vitals                     # LCP and CLS, phone and desktop, median of 3
npm run probe:onion                # reach the onion service from outside, through its gate
npm run font                       # re-cut the preloaded core of Fira Code
```

`npm run a11y` runs roughly ninety axe-core rules against the markup each page
actually served. The rules that need a layout engine are named and skipped
rather than silently failing — jsdom has none — so this is "every axe rule that
can be judged from markup". `npm run a11y:browser` runs those skipped rules —
touch-target size, keyboard access to scrollable regions, the viewport meta,
whether each control's visible label is part of its accessible name —
in headless Chromium at a desktop width, a phone width and 320×256 (a desktop at 400% zoom) (set `CHROME_PATH` if
Chromium is not on `PATH`), reading each page to the bottom so lazy content
loads, and fails on any console error, uncaught exception or CSP refusal the
page produces along the way. It also walks each page's controls the way
Shift+Tab does, and fails on any focused control the sticky masthead hides
entirely (WCAG 2.2's Focus Not Obscured), which no axe rule covers. `npm run a11y:firefox` is the same pass in
headless Firefox, driven over WebDriver BiDi (set `FIREFOX_PATH` if it is not on
`PATH`): the onion service is reached in Tor Browser, which is Firefox, and the
two engines do differ. `npm run check:navigation` drives what a visitor's own
navigation does to each about page's folded README: Back, Forward and a reload
return a reader to the place they were reading, whether the README is open or
folded, a visit by link starts folded,
and a link to a README heading lands on it, below the masthead, at both widths, in Chromium or
(`--firefox`) Firefox. A reload it fails prints a frame-by-frame trace of
the page's first seconds — every scroll call, scroll position and page height —
so a failure on CI says where the pixels went. All of these walk every page the sitemap lists, so a new
project is audited the moment it is published. Colour contrast is measured
separately and more directly by `npm run contrast`.

`npm run vitals` measures Largest Contentful Paint and Cumulative Layout Shift
the same way — headless Chromium, every sitemap page, cold loads — at a
throttled phone profile and at desktop, and reports each against web.dev's
thresholds. It is lab data, not field data, and a report rather than a gate
unless run with `--strict`. Point it at the live site to measure what is
deployed: `npm run vitals -- https://basicautomation.io`. For comparing two local
builds, add `--shaped`: the phone profile then goes through a real shaped link
(one shared 1.6 Mbps pipe) instead of DevTools' throttling, which has produced
differences a real link does not have.

Fira Code is served in two cuts of one family: a 61 KB core — Latin-1, Greek,
punctuation, arrows, maths and box drawing, which is everything the pages and
READMEs set — that every page preloads, and the full 113 KB font behind it by
`unicode-range`, which a browser fetches only for a character the core lacks.
`npm run font:check` (in CI) fails if either cut or its declared range drifts.

`npm run audit:runtime` (in CI, after the build) is `npm audit` narrowed to the
code a visitor's request can reach: the packages Nitro traced into
`.output/server/node_modules`, plus the ones it inlined into the server chunks,
read from their sourcemaps, plus every package in the client bundle, which the
build records as it writes the chunks (`.output/server/client-packages.json`;
the client has no sourcemaps to read). It fails on a high or critical advisory that applies
to one of them. Plain `npm audit` reports the whole lockfile, so it also counts
the build's file globbing and the dev server's certificate helper, and it can
stay red on advisories nobody can patch. The onion gateway, the image's other
binary, gets `cargo audit --deny yanked --deny unsound` in CI's onion job.
Each advisory it ignores is listed in `onion/.cargo/audit.toml` with the reason
it cannot reach the gateway.

External links are followed weekly instead, by `.github/workflows/links.yml`,
which keeps a single issue in sync with what it finds. They are a report rather
than a gate: the project pages fold in each repo's README, so most dead links
here are somebody else's to fix, and none of them should fail a pull request.

## Deployment

The site runs as a container in the DeepStack compose project, behind Caddy,
which terminates TLS for `basicautomation.io` and proxies to it.

```sh
docker build -t ghcr.io/basic-automation/basicautomation.io:latest .
docker run --rm -p 3000:3000 ghcr.io/basic-automation/basicautomation.io:latest
```

`deploy/compose.yaml` holds the service definition as it appears in DeepStack.

Every response carries a Content-Security-Policy, built in
`shared/security/csp.ts`. It matters here because each project page folds in
that repo's README and renders its HTML as-is: the content arrives at request
time and changes without a deploy. Rendered pages get a fresh script nonce per
request (`server/plugins/csp-nonce.ts`), stamped on the scripts Nuxt emits and
never on the page body, so an inline script, event handler or `<style>` block
that arrives in a README does not apply. `font-src 'self'` and `connect-src 'self'` also state two of the
site's own rules — one self-hosted typeface, no third-party calls — somewhere a
browser enforces them. `img-src` allows any https host, because a README's
badges are somebody else's URLs. Those images load lazily, so a README left
folded costs the visitor no request to another host until it is opened.

Links that leave the site carry `rel="noreferrer noopener"`, except links on the
clearnet site to the organization's own repositories, which carry `noopener`
alone (`shared/html/rel.ts`). GitHub's traffic page counts only visits that
arrive with a referrer, and the site's `Referrer-Policy` sends the origin alone,
never the page or its query. Over the onion service every link keeps
`noreferrer`.

The runtime image is plain Alpine with the node binary copied in rather than
`node:24-alpine`: Nitro bundles its dependencies into `.output`, so npm, yarn
and the addon headers exist only to build something.

`onion/` is a small Rust crate that serves the same site as a Tor onion service
through the organization's own `onyums`. It is built into this image by a second
stage and started by the site itself (`server/plugins/onion-gateway.ts`, when
`ONION_GATEWAY` names the binary); if it exits, the site exits with it. If it
keeps running but has not been reached over Tor for an hour, the site restarts
it in place (`onion.restarting`), at most hourly, and the clearnet site stays up. It proxies to the site
over loopback and writes its `.onion` address to `/run/onion/address`, which the
site reads back through `/api/onion` to advertise the address on the onyums
project page. The identity key lives in the named volume `basicautomation-onion`
— that volume *is* the address, so losing it renames the service.

The site's own view of the onion service comes from the gateway fetching
itself, in its own Tor client, past its own gate. `npm run probe:onion` is the
outside view: through any bootstrapped Tor client (`--socks=host:port`, default
`127.0.0.1:9050`) it reads the address from `/api/onion`, sends Tor Browser's
headers, solves the abuse gate's proof-of-work and checks the site's `<title>`
is behind it. `.github/workflows/onion.yml` runs it every six hours from a
fresh Tor client on a GitHub runner and keeps one issue in sync — open while the
service cannot be reached from outside, closed the first run it can. Each run
also probes the Tor Project's own onion site from the same client
(`--origin=… --expect=…`), as a control: a slow or failed try that happens to
both is the network, not this service. The control is reported, never acted on.

`docs/onion.md` is the design note: why a forwarding `Router` rather than a raw
TCP tunnel, and what each slice actually answered.

## Theme

`app/assets/css/main.css` carries the whole palette. Paleday Tailwind is the
photographic negative of Palenight Tailwind: every role's colour is complemented
channel-wise, so hue flips to its opposite rather than lightness alone — the
violet accent becomes lime, the gray-800 ground becomes warm olive parchment —
then snapped back onto the nearest Tailwind v4 colour in OKLab. Every value in
the theme block is a literal Tailwind v4 colour.

To switch the site to the dark Palenight variant, swap the values in the
`@theme` block and the `ACCENT_HEX` map in `app/utils/projects.ts`.

## License

MIT.
