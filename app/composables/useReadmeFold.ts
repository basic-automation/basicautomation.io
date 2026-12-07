import { hasAnchor } from '~~/shared/markdown/anchor'

/** The key this keeps in `history.state`, beside vue-router's own. */
const KEY = 'readmeOpen'

/**
 * Whether the about page's folded README is open — kept in the history entry.
 *
 * A visitor who unfolds a README, reads down it and moves to the blog tab
 * comes Back to a page rendered afresh, folded. vue-router hands Nuxt the
 * scroll position it saved for that entry, but on the folded page it no
 * longer exists, so the visitor landed at the bottom of a short page,
 * thousands of pixels from where they were reading (13,201 px down onyums'
 * README, restored to 2,700). Recording the fold in `history.state` makes
 * it part of the entry, as the scroll position is: Back and Forward reopen
 * it before the page scrolls, while a fresh visit by link starts folded, as
 * the page is designed to.
 *
 * A fragment that names a README heading opens it too — on a client-side
 * navigation, and on arrival from a link elsewhere, because only Chromium
 * opens a closed `<details>` for a fragment itself. Firefox, and so Tor
 * Browser, which is how the onion service is reached, left a link to
 * `/projects/onyums/about#how-onyums-compares` at the bottom of the folded
 * page with the heading hidden inside it.
 *
 * Never while hydrating: the element must match the markup as it stands, so
 * `open` starts from the document (see below). `onMounted` catches up — that
 * is a reload, where the entry's state survives.
 */
export function useReadmeFold(readmeHtml: Readonly<Ref<string | null>>) {
  const route = useRoute()
  const nuxtApp = useNuxtApp()

  const wanted = (): boolean => {
    if (!import.meta.client) return false
    // What the visitor last did with this entry's fold wins, even over a
    // fragment: one who folded it and came Back meant it.
    const kept: unknown = history.state?.[KEY]
    if (typeof kept === 'boolean') return kept
    return !!route.hash && hasAnchor(readmeHtml.value, route.hash)
  }

  // Hydrating, the fold is whatever the server's markup is now: folded, unless
  // the reader has already opened it (a slow line — Tor, say — leaves time to)
  // or the browser opened it for a fragment. Vue writes the bound value over
  // the element as it hydrates, so starting from `false` shut it under them.
  const open = ref(nuxtApp.isHydrating ? foldInDocument() : wanted())
  // A reload: the browser, and vue-router from `history.state.scroll`, restore the scroll
  // position against the page as the server sent it, folded, so a visitor
  // reading the README lands short of where they were. The fold's own state
  // can't ride along in the entry — Chromium drops a `replaceState` made
  // while the page unloads — so the position goes to session storage, keyed
  // by the history entry. A convenience: if storage is refused, a reload
  // just lands where it did before.
  const entry = () => readmeTopKey(route.path)
  // Taken at `beforeunload` when it fires, and kept: by `pagehide` Chromium
  // has begun tearing the page down and the document can grow under the
  // reader (19 px on artiqwest's README), which scroll anchoring follows, so
  // a position read then lands that far past theirs, and each reload crept on
  // (4019, 4038, 4057). `pagehide` stands in only where `beforeunload` never
  // came, as on a phone that discards a backgrounded tab.
  let taken = false
  const take = () => {
    taken = true
    remember()
  }
  const fallback = () => {
    if (!taken) remember()
    taken = false
  }
  const remember = () => {
    try {
      if (open.value) sessionStorage.setItem(entry(), String(Math.round(window.scrollY)))
      else sessionStorage.removeItem(entry())
    }
    catch {}
  }
  onMounted(async () => {
    window.addEventListener('beforeunload', take)
    window.addEventListener('pagehide', fallback)
    if (open.value) {
      // Opened before hydration: no `toggle` reached `onToggle`, so record it.
      if (history.state?.[KEY] !== true) history.replaceState({ ...history.state, [KEY]: true }, '')
      return
    }
    // While hydrating the README is markup, not a string, so a fragment is
    // looked up in the document. Not when the visitor already chose.
    const heading = typeof history.state?.[KEY] === 'boolean' ? null : readmeHeading(route.hash)
    if (!heading && !wanted()) return
    open.value = true
    let top = Number.NaN
    try {
      // Only for the same entry come back to. vue-router numbers entries from
      // the length of the history when a document loads, so a fresh load can
      // reuse an older entry's number — and its saved position would send a
      // link to `#heading` to wherever that one was left.
      if (returning()) top = Number(sessionStorage.getItem(entry()) ?? Number.NaN)
    }
    catch {}
    await nextTick()
    if (Number.isFinite(top)) window.scrollTo({ top, behavior: 'instant' })
    else heading?.scrollIntoView({ block: 'start', behavior: 'instant' })
  })
  onBeforeUnmount(() => {
    window.removeEventListener('beforeunload', take)
    window.removeEventListener('pagehide', fallback)
  })

  let handedOver: ScrollRestoration | null = null

  /** The `<details>`'s own `toggle`, from a click or from the binding. */
  function onToggle(event: Event) {
    const now = (event.target as HTMLDetailsElement).open
    open.value = now
    // vue-router merges `history.state` into the entry when it next writes
    // it, so the key survives navigating away; a new entry starts without it.
    if (history.state?.[KEY] !== now) history.replaceState({ ...history.state, [KEY]: now }, '')
    // An open fold restores this entry itself, so the entry leaves this
    // document as `manual`; see `plugins/readme-restore.client.ts`. Folded
    // again, the browser gets back what the fold took from it.
    if (now && history.scrollRestoration !== 'manual') {
      handedOver = history.scrollRestoration
      history.scrollRestoration = 'manual'
    }
    else if (!now && handedOver) {
      history.scrollRestoration = handedOver
      handedOver = null
    }
  }

  return { open, onToggle }
}

/** The README element a location hash names, if it names one. */
function readmeHeading(hash: string): HTMLElement | null {
  const raw = hash.replace(/^#/, '')
  if (!raw) return null
  let id = raw
  try {
    id = decodeURIComponent(raw)
  }
  catch {}
  const el = document.getElementById(id)
  return el?.closest('.readme') ? el : null
}

/** Where the fold keeps the reading position of the current history entry at `path`. */
function readmeTopKey(path: string): string {
  return `readme-top:${history.state?.position ?? ''}:${path}`
}

/**
 * Whether this document will be put back by the fold rather than by the
 * browser: a reload, or Back or Forward to it, of an entry whose README was
 * left open. See `plugins/readme-restore.client.ts`.
 */
export function foldWillRestore(): boolean {
  if (!returning() || history.state?.[KEY] !== true) return false
  try {
    return sessionStorage.getItem(readmeTopKey(location.pathname)) !== null
  }
  catch {
    return false
  }
}

/** Whether this document is a reload, or Back or Forward to it, rather than a new visit. */
function returning(): boolean {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  return nav?.type === 'reload' || nav?.type === 'back_forward'
}

/** Whether the README's fold is open in the document as it stands. */
function foldInDocument(): boolean {
  if (!import.meta.client) return false
  return document.querySelector('.readme')?.closest('details')?.open === true
}
