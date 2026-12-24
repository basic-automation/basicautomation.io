/**
 * Curated catalogue of Basic Automation's public software.
 *
 * This is the editorial layer: the pitch, the feature copy, the code that
 * actually shows what a project feels like to use. Everything that moves on
 * its own — stars, versions, downloads, READMEs — is fetched live from GitHub
 * and crates.io at request time (see server/utils/github.ts).
 *
 * To add a project: add an entry here, drop a logo in public/projects/ if it
 * has one, then run `npm run sync` to refresh the offline fallback snapshot.
 *
 * COPY RULE: this is a sales page, not documentation. Every line here answers
 * "what do I get?" — the outcome, the time saved, the problem that goes away.
 * Implementation detail (crate names, traits, protocols, internal types) belongs
 * in the project's GitHub README, which is one click away and rendered further
 * down the page anyway. If a sentence would only land with someone who already
 * uses the library, it is in the wrong file.
 */

import type { RepoDoc } from '../shared/markdown/repoDoc.ts'

/** A key in the Paleday Tailwind palette, used to tint a project's page. */
export type Accent = 'magenta' | 'cyan' | 'blue' | 'green' | 'yellow' | 'orange' | 'red'

export type Status = 'stable' | 'active' | 'alpha' | 'archived'

export interface Feature {
  /** Three or four words, sentence case */
  title: string
  /** One or two sentences saying what it means for the person using it */
  body: string
}

export interface CodeSample {
  /** Shown above the block, e.g. "src/main.rs" or "Cargo.toml" */
  label: string
  /** Grammar for the syntax highlighter; omit for plain text */
  lang?: string
  code: string
}

/**
 * The download section of a desktop app's page. The files themselves are read
 * live from the newest release; this is only what the page says about them.
 */
export interface Downloads {
  /**
   * The app's editions, by the product name their files start with — the part
   * before the first underscore, as Tauri names bundles (`Skidbladnir_1.0.0_…`).
   * The first is the one to recommend and gets a link per platform; any others
   * get one quieter line each.
   */
  editions: { name: string, label: string }[]
  /** One line on which edition to take, under the links */
  editionNote?: string
  /** A few words beside each link for that operating system, e.g. "experimental" */
  caveats?: Partial<Record<'windows' | 'macos' | 'linux', string>>
  /** What to expect the first time it is opened, one line per system — for
   *  builds that are not code-signed, the warning the system shows and the way past it */
  firstLaunch?: { os: string, text: string }[]
}

export interface Project {
  /** URL segment: /projects/<slug> */
  slug: string
  /** Repository name under github.com/basic-automation */
  repo: string
  /** Display name */
  name: string
  /** Wordmark in public/projects/, shown instead of the name in the page hero */
  logo?: string
  /** Screenshot in public/projects/shots/, shown on the card and the page */
  screenshot?: string
  /** Art for the project's card on `/` and `/projects`, in place of the wordmark —
   *  for a campaign, when the card should lead with a picture rather than a mark.
   *  The wordmark still heads the project's own page. 16:10, or near it: the card
   *  crops to that box. */
  cardImage?: string
  /** What the card art shows, for its `alt` */
  cardImageAlt?: string
  /** What the screenshot shows, for its `alt`. Without one it is "<name> screenshot",
   *  which tells a screen reader nothing the heading has not already said. */
  screenshotAlt?: string
  /** This project serves basicautomation.io itself — show the site's own
   *  onion address on its page, as evidence rather than as a claim */
  servesThisSite?: boolean
  /** Has a docs tab: `project-docs/<slug>/*.md`, rendered at `/projects/<slug>/docs`.
   *  Set it only where that directory exists — the tab links to it. */
  docs?: boolean
  /** Docs pages mirrored from files in the repo, written into `project-docs/<slug>/`
   *  by `npm run sync` (see `shared/markdown/repoDoc.ts`). Needs `docs`. */
  repoDocs?: RepoDoc[]
  /** Show the live Tor frame and the Tor Browser walkthrough on this page.
   *  Implied by `servesThisSite`; set it directly for a project that is about
   *  reaching a page over Tor rather than about publishing one. */
  showsTorDemo?: boolean
  /** One line, sentence case, no trailing period — cards, lists and <title> */
  tagline: string
  /** The headline claim. Short, declarative, the one thing to remember. */
  hero: string
  /** Two or three sentences for the lede, and the social preview's description */
  summary: string
  /** The search-result description: one sentence, at most 160 characters, so it
   *  is not cut off mid-thought. Without one the summary is used, which is
   *  longer than that for every project today. */
  metaDescription?: string
  /** schema.org `applicationCategory` for an app with a download section, e.g.
   *  `MultimediaApplication` — what its `SoftwareApplication` JSON-LD files it under */
  applicationCategory?: string
  /** Why it exists — the problem, stated plainly, before any feature list */
  problem: string
  /** Short kind-of-thing label, e.g. "Rust crate" */
  kind: string
  status: Status
  accent: Accent
  /** Sort order on the landing page; lower is first */
  order: number
  /** The marketing body: what it does, in terms of what you get */
  features: Feature[]
  /** Optional one-liner to get started */
  install?: CodeSample
  /** Optional worked example — the strongest argument most libraries have */
  example?: CodeSample
  /** crates.io crate name, when the project is published there */
  crate?: string
  /** Extra links beyond GitHub/crates.io/docs.rs */
  links?: { label: string, href: string }[]
  /** A download section with a direct link per platform, for an app whose
   *  releases carry installers */
  downloads?: Downloads
}

export const projects: Project[] = [
  {
    slug: 'artiqwest',
    repo: 'artiqwest',
    name: 'artiqwest',
    logo: '/projects/artiqwest.svg',
    showsTorDemo: true,
    tagline: 'Private web requests for your app, without the setup',
    hero: 'Every request, through Tor.',
    summary:
      'Send your application\'s web traffic through the Tor network with a single line of '
      + 'code. There is nothing to install beside it and nothing to configure — the privacy '
      + 'layer is built in, and your code looks the way it always did.',
    metaDescription:
      'Send your application\'s web traffic through the Tor network with a single line of '
      + 'code — nothing to install beside it, nothing to configure.',
    problem:
      'Routing an application through Tor normally means running a second service next to it, '
      + 'wiring a proxy into your code, and keeping the two in step forever. That is a week of '
      + 'work and a permanent piece of infrastructure to maintain. artiqwest removes the whole '
      + 'layer: you make a request, and it goes out over Tor.',
    kind: 'Rust library',
    status: 'stable',
    accent: 'magenta',
    order: 2,
    features: [
      {
        title: 'Nothing to install beside it',
        body: 'The privacy layer is compiled into your program. No second service to deploy, supervise, or explain to whoever runs your servers.',
      },
      {
        title: 'Three calls to learn',
        body: 'Fetch, send, and stay connected. That is the whole thing — no client to set up and pass around, no configuration to get wrong.',
      },
      {
        title: 'Live connections too',
        body: 'Real-time two-way connections work the same way, to private services and the open web alike.',
      },
      {
        title: 'Recovers on its own',
        body: 'Connections drop; the network reroutes. It rebuilds quietly and retries before your code ever sees a failure.',
      },
      {
        title: 'Out of your way while you build',
        body: 'Local requests skip the network entirely, so your development loop stays as fast as it was before.',
      },
      {
        title: 'Free, and yours to audit',
        body: 'MIT licensed, open source, and already used in production. Read every line before you ship it.',
      },
    ],
    install: { label: 'add it to your project', lang: 'shellscript', code: 'cargo add artiqwest' },
    example: {
      label: 'the whole integration',
      lang: 'rust',
      code: `use artiqwest::{get, post};

#[tokio::main]
async fn main() {
    // An ordinary website — fetched privately.
    let response = get("https://httpbin.org/get", None, None).await.unwrap();
    assert_eq!(response.status(), 200);

    // A private service, with headers, exactly as you would expect.
    let body = r#"{"test": "testing"}"#;
    let headers = vec![("Content-Type", "application/json")];
    let response = post("http://example.onion/echo", body, Some(headers), None)
        .await
        .unwrap();
    assert_eq!(response.to_string(), body);
}`,
    },
    crate: 'artiqwest',
  },
  {
    slug: 'onyums',
    repo: 'onyums',
    name: 'onyums',
    logo: '/projects/onyums.svg',
    servesThisSite: true,
    tagline: 'Publish a private web service, protected from the first minute',
    hero: 'Your app, reachable only through Tor.',
    summary:
      'Put a web service online so that only people you share the address with can reach it — '
      + 'with the encryption, certificates and abuse protection already switched on. No server '
      + 'to rent, no ports to open, no security stack to assemble yourself.',
    metaDescription:
      'Put a web service online so only people you share the address with can reach it — '
      + 'encryption, certificates and abuse protection already switched on.',
    problem:
      'Publishing a private service is normally an assembly job: a privacy service, certificates, '
      + 'a proxy in front, rate limiting, and a long list of ways to get it quietly wrong. The '
      + 'parts that protect you are the ones easiest to forget. Onyums ships assembled and '
      + 'hardened — you turn protections off when you have a reason to, instead of finding out '
      + 'later which ones you never turned on.',
    kind: 'Rust library',
    status: 'stable',
    accent: 'cyan',
    order: 3,
    features: [
      {
        title: 'Protected the moment it starts',
        body: 'Encryption, certificates and abuse defense are on before you write a line of configuration. The safe setup is the default one.',
      },
      {
        title: 'No server to rent',
        body: 'It runs from a machine you already have. No hosting bill, no public address, no provider holding your service.',
      },
      {
        title: 'Nothing to open on your network',
        body: 'Connections go out, never in. No port forwarding, no static IP, no firewall exception, no conversation with IT.',
      },
      {
        title: 'Bad traffic stopped at the door',
        body: 'Abuse protection runs before a request ever reaches your code, so a flood costs you nothing but the refusal.',
      },
      {
        title: 'Keep the app you already wrote',
        body: 'Hand it your existing web service and it publishes that. Nothing to port, nothing to rewrite.',
      },
      {
        title: 'The address stays the same',
        body: 'Restart the machine, move it to another one — the address you gave people keeps working.',
      },
    ],
    install: { label: 'add it to your project', lang: 'shellscript', code: 'cargo add onyums tokio --features tokio/full' },
    example: {
      label: 'a complete, private web service',
      lang: 'rust',
      code: `use onyums::{OnionService, routing::get, Router};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let app = Router::new().route("/", get(|| async { "Hello from Tor!" }));

    let handle = OnionService::builder()
        .router(app)
        .nickname("my_onion")
        .serve()
        .await?;

    // Share this address with whoever should reach the service.
    println!("serving on https://{}", handle.onion_address());

    handle.ready().await;
    tokio::signal::ctrl_c().await?;
    handle.shutdown().await;
    Ok(())
}`,
    },
    crate: 'onyums',
  },
  {
    slug: 'splimes',
    repo: 'splimes',
    name: 'splimes',
    logo: '/projects/splimes.svg',
    tagline: 'Readings that arrived whenever, resampled onto a regular grid',
    hero: 'Irregular in. Regular out.',
    summary:
      'Take readings that arrived at uneven moments and get a value at every tick — '
      + 'every second, minute or day you ask for. Each point comes back marked as one you '
      + 'measured, one filled in between two of them, or one projected past the end. It runs '
      + 'on one core, all of them, or the GPU.',
    metaDescription:
      'Resample irregularly sampled time series onto a regular grid, with every point '
      + 'marked as measured, interpolated or extrapolated.',
    problem:
      'Readings arrive when they arrive — a sensor drops out, a market trades in bursts, a '
      + 'device uploads a day late. Nearly everything you want to do next assumes a value at '
      + 'every tick, so the gap-filling gets written again, a little differently, in every '
      + 'project that needs it. And once the gaps are filled, nothing records which of the '
      + 'numbers were ever real.',
    kind: 'Rust library',
    status: 'stable',
    // Red, like WeftDB: this is the engine inside it, and the pairing is the
    // point. The palette has seven accents and eight projects, so one is shared
    // either way — better it be the two that belong together.
    accent: 'red',
    order: 4,
    features: [
      {
        title: 'Four ways to draw the curve',
        body: 'Linear, quadratic, cubic, or a polynomial up to degree eight. Each is defined precisely, inside your readings and beyond them, and every backend computes the same thing.',
      },
      {
        title: 'Every point says what it is',
        body: 'Each value comes back marked as one you measured, one filled between two of yours, or one projected past the end. Drop the invented ones, or count them — but you are never guessing which is which.',
      },
      {
        title: 'One core, all of them, or the GPU',
        body: 'Choose the backend, or let it choose by the size of the job. If the GPU is missing or fails, the work simply reruns on the processor and the result tells you why.',
      },
      {
        title: 'An accuracy you can hold it to',
        body: 'The error bound is written down, tested against a sixty-digit reference, and covered by the version promise — so an upgrade cannot quietly make your numbers worse. A point that lands on a reading returns that reading, every digit intact.',
      },
      {
        title: 'It tells you what it actually did',
        body: 'Which method ran, and on which backend. Too few readings for a cubic and it steps down to a quadratic and says so — or refuses outright, if you would rather be told than handed an answer.',
      },
      {
        title: 'Fast on the sizes that hurt',
        body: 'Four thousand readings onto a sixteen-million-point grid takes about a tenth of a second across a desktop\'s cores, against two thirds of a second on one. The benchmarks, and how to run them yourself, are in the repository.',
      },
      {
        title: 'Free, and yours to audit',
        body: 'MIT licensed and published on crates.io, with the numerical contract stated in the documentation rather than implied. Read it before you trust it.',
      },
    ],
    install: { label: 'add it to your project', lang: 'shellscript', code: 'cargo add splimes' },
    example: {
      label: 'four readings, a value every second',
      lang: 'rust',
      code: `use splimes::{PointKind, Resolution, Spline};

// Four readings, unevenly spaced, and a value every second across them —
// carried a little past the last one.
let series = splimes::interpolate(&readings, start, end, Resolution::Seconds, Spline::Cubic)?;

// The seventh second is a reading you took; the thirty-third is past the end.
assert_eq!(series.kinds()[7], PointKind::Raw);
assert_eq!(series.kinds()[32], PointKind::Extrapolated);`,
    },
    crate: 'splimes',
    // External only. Every link in this row is rendered `target="_blank"` with
    // an outbound `rel`, because until now every one of them left the site — so
    // an internal href here would open one of our own pages in a new tab. The
    // tie to WeftDB is stated in the README, which the page renders below.
    links: [
      { label: 'Benchmarks', href: 'https://github.com/basic-automation/splimes/blob/main/BENCHMARKS.md' },
    ],
  },
  {
    slug: 'weftdb',
    repo: 'weftdb',
    name: 'WeftDB',
    logo: '/projects/weftdb.svg',
    tagline: 'A time-series database for data that never arrived on schedule',
    hero: 'Gaps, filled. And labelled.',
    summary:
      'A database for readings that come in irregularly — sensors that drop out, '
      + 'markets that trade in bursts, devices that batch-upload after hours offline. '
      + 'Ask for any resolution and it returns a continuous series, with every point '
      + 'marked as observed or reconstructed.',
    metaDescription:
      'A database for readings that come in irregularly: ask for any resolution and get a '
      + 'continuous series, every point marked observed or reconstructed.',
    problem:
      'Most time-series databases assume the readings arrive on a clean, regular beat. '
      + 'Real ones do not. Ask for a value between two samples and you get a gap, a null '
      + 'or a zero — and the job of rebuilding the signal lands back in your own code, '
      + 'written slightly differently in every place that needs it. WeftDB does that '
      + 'reconstruction where the data already is, and tells you which numbers it made up.',
    kind: 'Database',
    status: 'alpha',
    docs: true,
    repoDocs: [
      {
        path: 'HONESTY.md',
        slug: 'honesty',
        title: 'Honesty pages',
        summary: 'When WeftDB is not the right tool, how its benchmarks and accuracy figures are produced, and what exact does and does not mean.',
        order: 8,
        group: 'Benchmarks',
      },
      {
        path: 'bench/reports/evi-15/README.md',
        slug: 'cross-engine-report',
        title: 'First cross-engine report: WeftDB vs DuckDB',
        summary: 'Where the first report against DuckDB ran, how it was checked, and which of its verdicts held across two runs.',
        order: 7,
        group: 'Benchmarks',
      },
      {
        path: 'bench/reports/evi-15/report.md',
        slug: 'cross-engine-report-results',
        title: 'First cross-engine report: full results',
        summary: 'Every figure from the first report against DuckDB, with the generated honesty section: wins, losses, noise and what was not tested.',
        order: 7.5,
        group: 'Benchmarks',
      },
    ],
    accent: 'red',
    order: 5,
    features: [
      {
        title: 'Ask for any resolution',
        body: 'Want it per second when the readings came every few minutes? Ask. You get a continuous series back, not a list of holes to patch yourself.',
      },
      {
        title: 'Made-up numbers say so',
        body: 'Every point is marked observed, interpolated or extrapolated. You can filter or refuse reconstructed values deliberately, rather than discovering one in a report later.',
      },
      {
        title: 'Precision you declare, not hope for',
        body: 'You state the accuracy each measurement needs. A value that cannot be stored within it is rejected outright instead of quietly rounded — the difference between books you can audit and books you cannot.',
      },
      {
        title: 'The work happens next to the data',
        body: 'Resampling and gap-filling run inside the database rather than in a loop on your machine pulling raw rows across the network. Less waiting, less code to maintain.',
      },
      {
        title: 'Three ways in',
        body: 'An HTTP API for anything that speaks JSON, a Rust library if you want it embedded, and a terminal interface for looking around.',
      },
      {
        title: 'Every claim has a benchmark',
        body: 'Performance numbers come with the benchmark that produced them, and you can run it yourself. Over a thousand tests pass; the storage format is checksummed and versioned.',
      },
    ],
    example: {
      label: 'two readings a minute apart, returned as sixty-one',
      lang: 'shellscript',
      code: `curl -s -X POST http://127.0.0.1:8080/api/v1/interpolate \\
  -H 'content-type: application/json' \\
  -d '{"spline":"linear","resolution":"seconds",
       "points":[{"timestamp":"1970-01-01T00:00:00Z","value":0.0},
                 {"timestamp":"1970-01-01T00:01:00Z","value":60.0}]}'

# The two you gave it come back marked "raw".
# The fifty-nine between them come back marked "interpolated".`,
    },
  },
  {
    slug: 'enlil',
    repo: 'enlil',
    name: 'Enlil',
    logo: '/projects/enlil.svg',
    tagline: 'Several separate computers on one desktop, without touching what you have',
    hero: 'One machine. Several real PCs.',
    summary:
      'Run several independent computers on a single desktop — each with its own processors, '
      + 'memory and hardware, each behaving like a machine of its own. It starts from a USB '
      + 'stick and leaves everything already on your drives exactly as it was.',
    metaDescription:
      'Run several independent computers on one desktop, each with its own processors, '
      + 'memory and hardware — started from a USB stick, your drives untouched.',
    problem:
      'Trying this normally means committing first: repartition the drive, replace how the '
      + 'machine starts, rebuild your setup, and find out afterwards whether it was worth it. '
      + 'Enlil runs from a USB stick. Pull it out, restart, and your computer is precisely as '
      + 'you left it.',
    kind: 'Operating software',
    status: 'alpha',
    accent: 'yellow',
    order: 6,
    features: [
      {
        title: 'Try it, lose nothing',
        body: 'It starts from a USB stick and never writes to your drives. The cost of finding out whether it suits you is one restart.',
      },
      {
        title: 'Each one feels like its own machine',
        body: 'Every computer gets its own processors and memory and sees hardware that looks real to it — including software that normally refuses to run in a virtual machine.',
      },
      {
        title: 'Your hardware where you want it',
        body: 'Send a particular graphics card, drive, or USB device to a particular machine. No fighting over who gets what.',
      },
      {
        title: 'One desk, two workstations',
        body: 'A Windows machine and a Linux machine on the same box at the same time, each with real performance, neither aware of the other.',
      },
      {
        title: 'Built toward shared hardware',
        body: 'The long aim is machines that draw their processors, memory and graphics from a pool of computers rather than one box — so capacity is something you allocate, not something you buy twice.',
      },
      {
        title: 'Early, open, and honest about it',
        body: 'Pre-1.0 research software under an MIT license. Worth watching and worth testing — not yet worth trusting with anything you cannot lose.',
      },
    ],
    links: [{ label: 'Security notes', href: 'https://github.com/basic-automation/enlil/blob/master/SECURITY.md' }],
  },
  {
    slug: 'nisaba',
    repo: 'nisaba',
    name: 'Nisaba',
    logo: '/projects/nisaba.svg',
    tagline: 'One product list that keeps every storefront you sell on in step',
    hero: 'One catalog. Every marketplace.',
    summary:
      'Keep a single product list and let it publish everywhere you sell. Prices, descriptions '
      + 'and stock levels stay in step across eBay, Squarespace, XMR Bazaar and Amazon, so a '
      + 'sale in one place is reflected in all of them.',
    metaDescription:
      'Keep one product list and let it publish everywhere you sell — prices, descriptions '
      + 'and stock in step across eBay, Squarespace, XMR Bazaar and Amazon.',
    applicationCategory: 'BusinessApplication',
    problem:
      'Selling the same products in four places means keeping four product lists, and every sale '
      + 'quietly pulls them apart. You find out at the worst moment — when something sells twice '
      + 'and you only have one. Nisaba keeps one list, on your own computer, and brings the '
      + 'storefronts back to it.',
    kind: 'Desktop app',
    status: 'active',
    accent: 'blue',
    order: 7,
    features: [
      {
        title: 'Sell in four places, maintain one list',
        body: 'Edit a price or a description once. Every storefront that carries the product picks up the change on the next sync.',
      },
      {
        title: 'Stock that stays honest',
        body: 'A sale anywhere counts down everywhere, so you stop selling things you no longer have.',
      },
      {
        title: 'See the sync before it runs',
        body: 'A dry run resolves a whole cycle and reports every change it would make — to your storefronts and to your own records — before anything is written.',
      },
      {
        title: 'Supplier catalogs, imported',
        body: 'Pull product lists, options and dealer pricing straight from your suppliers instead of retyping them.',
      },
      {
        title: 'Your business stays on your machine',
        body: 'The catalog lives on your computer, not someone else\'s server, and your storefront logins sit in the keychain your operating system already protects.',
      },
      {
        title: 'Two locations, one catalog',
        body: 'Run it in more than one place and keep them in step directly — no service in the middle, no subscription to hold your inventory hostage.',
      },
      {
        title: 'Know what actually sells',
        body: 'History and trends per product, so restocking is a decision rather than a guess.',
      },
      {
        title: 'Amazon, in detail',
        body: 'With your own authorization, Nisaba reads your Amazon listings — quantity, price, status and any listing issues — creates listings, and updates quantity and price on them. It uses only the Selling Partner API\'s Listings Items and Sellers APIs, from your own computer. It never reads orders or buyer data, and it requests no restricted roles.',
      },
      {
        title: 'Free and open source',
        body: 'Nisaba is MIT-licensed and free: no fees, no subscription and no paid tier.',
      },
    ],
    // The real worked example for a desktop app is not code you write, it is
    // the one file you fill in before it can reach a storefront. Taken from
    // the repo's own config.example.toml.
    example: {
      label: 'connecting your storefronts',
      lang: 'toml',
      code: `[general]
sync_schedule = "0 */5 * * * *"    # every five minutes
max_retries = 3

[ebay]
enabled = true
client_id = ""
client_secret = ""
environment = "production"

[squarespace]
enabled = true
api_key = ""

[alerts]
default_low_stock_threshold = 5    # overridable per product in the app

# Products are not configured here. They live in the catalog on your machine,
# and you edit them in the app.`,
    },
    links: [
      { label: 'Download (Windows, macOS, Linux)', href: 'https://github.com/basic-automation/nisaba/releases/latest' },
      { label: 'Built with Tauri', href: 'https://v2.tauri.app' },
    ],
    // One edition, and one macOS build for both kinds of Mac. Nothing is
    // code-signed yet, so the first-launch lines are the same walk past
    // SmartScreen and Gatekeeper as Skidbladnir's.
    downloads: {
      editions: [{ name: 'Nisaba', label: 'desktop app' }],
      firstLaunch: [
        {
          os: 'Windows',
          text: 'SmartScreen says "Windows protected your PC": click More info, then Run anyway. '
            + 'It installs for your account only, without administrator rights.',
        },
        {
          os: 'macOS',
          text: 'Drag it to Applications and open it once, close the warning, then click Open '
            + 'Anyway in System Settings > Privacy & Security. If macOS calls the app damaged, run '
            + 'xattr -dr com.apple.quarantine /Applications/Nisaba.app in Terminal.',
        },
        {
          os: 'Linux',
          text: 'Ubuntu 22.04, Debian 12 or newer. Install the .deb with sudo apt install ./ followed '
            + 'by the file\'s name, or make the AppImage executable (chmod +x) and run it.',
        },
      ],
    },
  },
  {
    slug: 'skidbladnir',
    repo: 'Skidbladnir',
    name: 'Skidbladnir',
    logo: '/projects/skidbladnir.svg',
    // The card leads with the longship for the 1.0 campaign; the wordmark still
    // heads the page itself.
    cardImage: '/projects/shots/skidbladnir-hero.webp',
    cardImageAlt: 'A longship with a crescent sail on a dark blue sea, under an orange sky',
    screenshot: '/projects/shots/skidbladnir-screenshot.webp',
    screenshotAlt:
      'The Skidbladnir window with WebP selected: the format rail with WebP, AVIF, JPEG XL '
      + 'and HEIC, and cwebp\'s options as controls, each labelled with the flag it sets: '
      + 'compression, transparency and lossy tuning',
    tagline: 'Smaller images, in every modern format, without touching a command line',
    hero: 'Every modern image format, in one window.',
    summary:
      'Convert images to WebP, AVIF, JPEG XL or HEIC through a window instead of a command '
      + 'line — every option each encoder has for a still image, not just a quality slider. '
      + 'See the result beside the original before anything is written, then convert a batch '
      + 'or a whole folder. Windows and Linux, with an experimental macOS build.',
    metaDescription:
      'Convert images to WebP, AVIF, JPEG XL or HEIC in one window, with every still-image '
      + 'option of each official encoder. Windows and Linux; macOS experimental.',
    applicationCategory: 'MultimediaApplication',
    problem:
      'The reference encoders are excellent and almost unusable: four separate command-line '
      + 'tools, each a wall of options you relearn every time you need them, each one wrong '
      + 'flag away from a ruined batch. Skidbladnir puts a window in front of all four and, '
      + 'for a still image, gets the same files out.',
    kind: 'Desktop app',
    // Stable from 1.0.0, its first release that is not a prerelease. The
    // badge, the social card (re-render it with `npm run og`) and the
    // "Stable since 1.0." feature below all say so; change them together.
    status: 'stable',
    docs: true,
    accent: 'green',
    order: 1,
    features: [
      {
        title: 'Four formats, one window',
        body: 'WebP, AVIF, JPEG XL and HEIC, each with its own controls. Convert between any of them, and each format remembers its own settings while you try another.',
      },
      // The claim is scoped on purpose, the way the README scopes it: still
      // images, the four named tools, and its exceptions one click away. Never
      // widen it to "anything the command line can do", and never type a case
      // count here — the count moves with every release and is the README's to
      // state.
      {
        title: 'The same files as the official tools',
        body: 'For a still image, every option of cwebp, avifenc (with libaom), cjxl and heif-enc (with Kvazaar) is a control here, labelled with the flag it sets, and Skidbladnir writes the same bytes those tools write, checked against the real tools on every change. The exceptions are listed in the readme below.',
      },
      {
        title: 'See it before you write it',
        body: 'Preview the encoded result beside your original, with the size and the saving, before anything touches your disk.',
      },
      {
        title: 'JPEGs about a fifth smaller, losslessly',
        body: 'JPEG XL repacks a JPEG typically about 20% smaller without decoding it (libjxl\'s own figure), and the original can be rebuilt from it exactly. Nothing is thrown away and nothing is guessed.',
      },
      {
        title: 'iPhone photos in, any modern format out',
        body: 'Reads HEIC, AVIF, JPEG XL, WebP, PNG, JPEG, TIFF, GIF, PNM/PAM and PFM — including the CMYK JPEGs Photoshop writes and the official WebP tool refuses — and works out which is which by looking inside the file rather than trusting its name. An animated GIF or WebP comes out as an animated WebP, every frame kept.',
      },
      {
        title: 'A batch, or a whole folder',
        body: 'Queue files or point it at a directory, with subfolders if you want them. Progress per file, and a Cancel that never leaves a half-written image behind.',
      },
      {
        title: 'Expert dials, out of the way',
        body: 'Noise shaping, filter strength, multi-pass, sharp colour conversion, segment count — every option the encoders have for a still image, folded behind a disclosure so the simple path stays simple. Save the settings you settle on as named presets.',
      },
      {
        title: 'Two editions, one app',
        body: 'The standard edition writes HEIC with Kvazaar. The GPL edition uses x265 instead, which adds its lossless mode, 4:4:4 and 4:2:2 chroma, and 10-bit HEIC. Everything else is the same and both are free; if you are not sure, take the standard one.',
      },
      {
        title: 'Honest about where it is',
        body: 'Stable since 1.0. On every change, CI installs the standard edition on Windows and drives it, and launches and drives the Linux app. macOS is experimental: built and launched in CI, not yet tried by a person on a real Mac. Nothing is code-signed yet. It updates itself, checking each release against the project\'s signing key before installing it.',
      },
    ],
    // The argument for a GUI over a CLI is the command line it replaces, so
    // show it. Every flag here is one the app exposes in its own window — and
    // this is only the WebP one; there is a separate tool, with its own flags,
    // behind each of the other three formats. Deliberately still `cwebp`: it is
    // the line this project has always been measured against, and the one whose
    // output the app matches byte for byte.
    example: {
      label: 'one of the four command lines you no longer have to remember',
      lang: 'shellscript',
      code: `cwebp -q 80 -m 6 -sharp_yuv -sns 80 -f 60 -segments 4 \\
      -mt -resize 1600 0 \\
      hero-banner.png -o hero-banner.webp`,
    },
    links: [
      {
        // `/releases/latest` names the newest stable release. Before the first
        // one, GitHub answers it with the full release list, so it is never a
        // dead link.
        label: 'Download (Windows, Linux; macOS experimental)',
        href: 'https://github.com/basic-automation/Skidbladnir/releases/latest',
      },
      { label: 'Built with Tauri', href: 'https://v2.tauri.app' },
    ],
    // The standard edition first: it is the one to recommend, and the one
    // whose HEIC matches heif-enc byte for byte. The first-launch lines are
    // there because nothing is code-signed yet, so Windows and macOS each put
    // a warning between a download and a running app.
    downloads: {
      editions: [
        { name: 'Skidbladnir', label: 'standard edition' },
        { name: 'Skidbladnir-GPL', label: 'GPL edition' },
      ],
      editionNote:
        'Not sure which edition? Take the standard one above. The GPL edition is the same app '
        + 'with x265 writing its HEIC; the licence only matters if you pass the app on.',
      caveats: { macos: 'experimental' },
      firstLaunch: [
        {
          os: 'Windows',
          text: 'SmartScreen says "Windows protected your PC": click More info, then Run anyway. '
            + 'It installs for your account only, without administrator rights.',
        },
        {
          os: 'macOS',
          text: 'Drag it to Applications and open it once, close the warning, then click Open '
            + 'Anyway in System Settings > Privacy & Security. If macOS calls the app damaged, run '
            + 'xattr -dr com.apple.quarantine /Applications/Skidbladnir.app in Terminal.',
        },
        {
          os: 'Linux',
          text: 'Ubuntu 22.04, Debian 12 or newer. Install the .deb with sudo apt install ./ followed '
            + 'by the file\'s name, or make the AppImage executable (chmod +x) and run it.',
        },
      ],
    },
  },
  {
    slug: 'nanna',
    repo: 'Nanna',
    name: 'Nanna',
    logo: '/projects/nanna.svg',
    tagline: 'An assistant that lives on your own hardware and remembers you',
    hero: 'Your assistant, on your machine.',
    summary:
      'A personal assistant that runs on a computer you own instead of someone else\'s. It stays '
      + 'on, it remembers what you told it last week, and it reaches you wherever you already are '
      + '— Telegram, Discord, Slack, Signal or WhatsApp. No account, no subscription.',
    metaDescription:
      'A personal assistant that runs on a computer you own, remembers what you told it, '
      + 'and reaches you on Telegram, Discord, Slack, Signal or WhatsApp.',
    problem:
      'The assistants that know you best are the ones that keep everything they know on a server '
      + 'you do not control, and forget you the moment the tab closes. Nanna runs as a service on '
      + 'your own machine and thinks with an open model on a single consumer GPU, so the private '
      + 'part is not a setting you have to trust — there is nowhere else for it to go.',
    kind: 'Personal AI',
    status: 'active',
    accent: 'orange',
    order: 8,
    features: [
      {
        title: 'It is already running',
        body: 'Nanna sits in the background as a service rather than waiting for you to open something. Ask it at midnight and it is there.',
      },
      {
        title: 'It remembers between conversations',
        body: 'What you told it last week is still true this week, across every channel you talk to it on. You stop re-explaining yourself.',
      },
      {
        title: 'Message it from anywhere',
        body: 'Telegram, Discord, Slack, Signal and WhatsApp. Text it from your phone on the train and the answer comes from the machine at home.',
      },
      {
        title: 'The cloud is optional',
        body: 'A small open model on one consumer GPU is enough to run it entirely on your own hardware. Add an Anthropic, OpenAI or OpenRouter key only if you want one.',
      },
      {
        title: 'It does things, not just talks',
        body: 'Forty-seven tools are wired in out of the box, and it picks up more from any MCP server you point it at — your files, your notes, your own systems.',
      },
      {
        title: 'Nothing leaves without a reason',
        body: 'Credentials live in the keychain your operating system already protects, and every inbound webhook is refused unless it proves who sent it.',
      },
      {
        title: 'It keeps itself current',
        body: 'New versions install in place, so the thing running quietly in the background does not quietly fall behind.',
      },
    ],
    install: {
      label: 'the one prerequisite — then the installer from Releases',
      lang: 'shellscript',
      code: 'ollama pull qwen3.5:9b',
    },
    // Same reasoning as Nisaba: the worked example for something you run rather
    // than import is the one file you fill in. Trimmed from the README's own
    // config.toml.
    example: {
      label: 'config.toml',
      lang: 'toml',
      code: `[llm]
provider = "ollama"       # ollama | anthropic | openai | openrouter
model = "qwen3.5:9b"      # a fully local run needs no key at all

[server]
port = 3000

[[mcp.servers]]           # give it your notes; its tools appear alongside the built-ins
name = "files"
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "/home/me/notes"]

# Channel tokens are not kept here. They go in the operating system keyring,
# and this file only records that the channel is switched on.`,
    },
    links: [
      { label: 'Built with Tauri', href: 'https://v2.tauri.app' },
      { label: 'Needs Ollama', href: 'https://ollama.com' },
      {
        label: 'Download for Windows',
        href: 'https://github.com/basic-automation/Nanna/releases',
      },
    ],
  },
  {
    slug: 'tang',
    repo: 'tang',
    name: 'Tang',
    logo: '/projects/tang.svg',
    docs: true,
    repoDocs: [
      { path: 'docs/guide/README.md', slug: 'guide', title: 'The Tang guide', summary: 'What is in the power-user guide, page by page.', order: 1, group: 'Guide' },
      { path: 'docs/guide/command-bar.md', slug: 'command-bar', title: 'Command bar and search', summary: 'Every > command, T9, how results are ranked, and tuning search in config.toml.', order: 2, group: 'Guide' },
      { path: 'docs/guide/home-and-gestures.md', slug: 'home-and-gestures', title: 'Home, pages and gestures', summary: 'Grid maths, page types, workspaces, and every gesture and drag target.', order: 3, group: 'Guide' },
      { path: 'docs/guide/themes.md', slug: 'themes', title: 'Themes and looks', summary: 'Presets, wallpaper palettes, icon styles and shapes, and importing your own theme folder.', order: 4, group: 'Guide' },
      { path: 'docs/guide/feed.md', slug: 'feed', title: 'Feed', summary: 'Sources, OPML, sort modes, TOML rules and Rhai scripts, the reader, read-aloud and smart topics.', order: 5, group: 'Guide' },
      { path: 'docs/guide/lowdown.md', slug: 'lowdown', title: 'The Lowdown, weather and calendars', summary: 'What the widget shows and when, weather, and ICS calendar links.', order: 6, group: 'Guide' },
      { path: 'docs/guide/recordings.md', slug: 'recordings', title: 'Call recordings', summary: 'Where recordings come from on each phone, filters, cleanup sets and permissions.', order: 7, group: 'Guide' },
      { path: 'docs/guide/settings-and-backup.md', slug: 'settings-and-backup', title: 'Settings, backup and safe mode', summary: 'Every section, what export carries, the import preview, and the crash-loop guard.', order: 8, group: 'Guide' },
      { path: 'docs/guide/install.md', slug: 'install', title: 'Install, permissions and building', summary: 'Requirements, the default-home role, every permission and why, and building from source.', order: 9, group: 'Guide' },
    ],
    tagline: 'A loud, retro home screen for Android',
    hero: 'Slap an app on this thang.',
    summary:
      'A home screen for Android that looks like it means it. Find anything in a couple of letters, '
      + 'let your wallpaper pick the colours, and read your news on a feed that ranks itself on '
      + 'your phone. No ads, no trackers, no account.',
    metaDescription:
      'A loud, retro Android home screen: type-to-find-anything search, wallpaper colours, '
      + 'workspaces and a private news feed. No ads, no trackers.',
    problem:
      'Home screens that respect your privacy tend to look like a settings page, and the ones with '
      + 'personality tend to phone home. Tang has no analytics, crash reporting or ads, and goes '
      + 'online only for things you switch on yourself.',
    kind: 'Android home screen',
    status: 'alpha',
    accent: 'magenta',
    order: 9,
    features: [
      {
        title: 'Type a few letters',
        body: 'The command bar finds apps, shortcuts, call recordings and over a hundred Android settings pages, and shrugs off typos. Prefer a keypad? Dial your way to an app with T9.',
      },
      {
        title: 'Your wallpaper picks the colours',
        body: 'A full colour scheme built from your wallpaper, with every line of text kept easy to read. Or start from five hand-made looks and bring in your own themes.',
      },
      {
        title: 'Workspaces for every part of your day',
        body: 'Separate home setups for work, weekends or anything else, each with its own pages, apps and look, one tap apart.',
      },
      {
        title: 'A news feed that is yours',
        body: 'Follow any site’s RSS feed and read it in a clean reader. Articles are ranked on your phone, and Tang can read them aloud, offline.',
      },
      {
        title: 'The Lowdown',
        body: 'One small widget with the date, your next event, your next alarm, the weather and your battery.',
      },
      {
        title: 'More on GrapheneOS',
        body: 'Tang runs on any Android 12 phone. On GrapheneOS it also organises your call recordings out of the box and searches GrapheneOS’s own settings.',
      },
    ],
    install: {
      label: 'build, sign and install on a connected phone (no Gradle)',
      lang: 'shellscript',
      code: 'scripts/run.sh',
    },
    links: [
      { label: 'Power-user guide', href: '/projects/tang/docs' },
    ],
  },
  {
    slug: 'mummu',
    repo: 'Mummu',
    name: 'Mummu',
    logo: '/projects/mummu.svg',
    tagline: 'Run open AI models on the computer you already own',
    hero: 'Open models. Your hardware.',
    summary:
      'A server and chat page for open AI models that runs on your own computer. It finds your '
      + 'graphics cards and processor, works out how to split a model between them, and tunes '
      + 'itself to the machine. Nothing you type leaves it.',
    metaDescription:
      'Run open AI models on your own computer. Mummu splits a model across your graphics card '
      + 'and processor, tunes itself, and works with Ollama apps.',
    problem:
      'Running a model at home usually starts with homework: which build matches your card, which '
      + 'version of the model fits in its memory, how many layers to move to the processor. Get it '
      + 'wrong and it crashes, or crawls. Mummu looks at the machine and at the model, and makes '
      + 'those choices itself.',
    kind: 'Local AI server',
    status: 'active',
    accent: 'cyan',
    order: 10,
    features: [
      {
        title: 'It uses what you have',
        body: 'Graphics cards and processor work on the same model together. If a model is too big for the card, the rest runs on the processor.',
      },
      {
        title: 'It tunes itself',
        body: 'Mummu times the different ways of doing the work on your machine and keeps the fastest that holds its quality. There are no speed settings to learn.',
      },
      {
        title: 'Your apps already work with it',
        body: 'It speaks the same language as Ollama and OpenAI, so chat apps and scripts built for either can point at it instead. It has a chat page of its own too.',
      },
      {
        title: 'Ask your own documents',
        body: 'Attach files to a chat and the answer draws on them, with the passages it used shown underneath. The reading and searching happen on your machine too.',
      },
      {
        title: 'It gives way to your other programs',
        body: 'Start a game or a heavy job and Mummu moves work off the graphics card, then takes it back once the card is free again.',
      },
      {
        title: 'It says no instead of guessing',
        body: 'A model with a part Mummu does not know is refused, and the part is named. You never get a model that loads and quietly talks nonsense.',
      },
    ],
    install: {
      label: 'build it with Docker, from a copy of the repository',
      lang: 'shellscript',
      code: 'docker build -f crates/mummu-serve/Dockerfile -t mummu-serve:local .',
    },
    example: {
      label: 'start it on an NVIDIA card, download a small model, and talk to it',
      lang: 'shellscript',
      code: `docker run -d --gpus all -e MUMMU_BACKEND=cuda -p 8095:8095 \\
  -v mummu-models:/models mummu-serve:local

curl -N http://localhost:8095/api/pull \\
  -H 'content-type: application/json' \\
  -d '{"model": "qwen3-0.6b"}'

curl -N http://localhost:8095/api/chat \\
  -H 'content-type: application/json' \\
  -d '{"model": "qwen3-0.6b",
       "messages": [{"role": "user", "content": "hi"}]}'

# Or open http://localhost:8095 and use the chat page.`,
    },
  },

]

/** Repos deliberately left off the site (this site's own repo, the old page). */
export const excludedRepos = ['basic-automation.github.io', 'basicautomation.io']

export const bySlug = (slug: string): Project | undefined =>
  projects.find((p) => p.slug === slug)

export const sortedProjects = (): Project[] =>
  [...projects].sort((a, b) => a.order - b.order)
