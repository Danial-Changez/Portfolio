import './style.css'

const SCRAPER_SAFE_EMAIL_PARTS = ['dchangez', 'uoguelph.ca']

const address = SCRAPER_SAFE_EMAIL_PARTS.join('@')

// ── Hero console: three endpoints, each saying something the rest of the page doesn't ──
type Json = Record<string, string | string[]>

const ENDPOINTS: Record<string, Json> = {
  me: {
    school: 'University of Guelph',
    program: 'Computer Engineering (Co-op)',
    graduating: 'May 2028',
    based_in: 'Toronto, ON',
  },
  now: {
    learning: ['RAG pipelines', 'Embeddings and vector databases'],
    homelab: ['Proxmox', '19 containers in Docker Compose', 'Prometheus and Grafana'],
  },
  contact: {
    email: `mailto:${address}`,
    github: 'https://github.com/Danial-Changez',
    linkedin: 'https://linkedin.com/in/danial-changez',
  },
}

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

function renderValue(text: string): string {
  const label = escapeHtml(text.replace(/^(https:\/\/|mailto:)/, ''))
  const inner = /^(https:\/\/|mailto:)/.test(text)
    ? `<a href="${escapeHtml(text)}">${label}</a>`
    : label
  return `<span class="str">"${inner}"</span>`
}

function renderJson(json: Json): string {
  const lines = Object.entries(json).map(([key, value]) => {
    const rendered = Array.isArray(value)
      ? `[\n${value.map((item) => `    ${renderValue(item)}`).join(',\n')}\n  ]`
      : renderValue(value)
    return `  <span class="key">"${key}"</span>: ${rendered}`
  })
  return `{\n${lines.join(',\n')}\n}`
}

const consoleBody = document.querySelector<HTMLElement>('#console-body')
const consoleTabs = [...document.querySelectorAll<HTMLButtonElement>('.console [role="tab"]')]
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let typing = 0

// Typing answers a click; the first render on load is instant
function showEndpoint(tab: HTMLButtonElement, animate: boolean) {
  if (!consoleBody) return
  for (const other of consoleTabs) {
    other.setAttribute('aria-selected', String(other === tab))
    other.tabIndex = other === tab ? 0 : -1
  }
  consoleBody.setAttribute('aria-labelledby', tab.id)
  const html = renderJson(ENDPOINTS[tab.dataset.endpoint ?? 'me'])
  window.clearInterval(typing)
  if (!animate || reduceMotion.matches) {
    consoleBody.innerHTML = html
    return
  }
  // A few characters per frame, never splitting a tag or an entity
  const tokens = html.match(/<[^>]+>|&#?\w+;|[\s\S]/g) ?? []
  let shown = 0
  typing = window.setInterval(() => {
    shown = Math.min(tokens.length, shown + 4)
    const done = shown === tokens.length
    consoleBody.innerHTML =
      tokens.slice(0, shown).join('') + (done ? '' : '<span class="caret"></span>')
    if (done) window.clearInterval(typing)
  }, 16)
}

const KEY_STEPS: Record<string, (index: number) => number> = {
  ArrowRight: (index) => index + 1,
  ArrowLeft: (index) => index - 1,
  Home: () => 0,
  End: () => consoleTabs.length - 1,
}

consoleTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showEndpoint(tab, true))
  tab.addEventListener('keydown', (event) => {
    const step = KEY_STEPS[event.key]
    if (!step) return
    event.preventDefault()
    const target = consoleTabs[(step(index) + consoleTabs.length) % consoleTabs.length]
    target.focus()
    showEndpoint(target, true)
  })
})
if (consoleTabs[0]) showEndpoint(consoleTabs[0], false)

// The footer link opens /contact in the console instead of repeating it
document.querySelectorAll<HTMLAnchorElement>('[data-open-endpoint]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const tab = consoleTabs.find(
      (candidate) => candidate.dataset.endpoint === link.dataset.openEndpoint,
    )
    if (!tab) return
    // Scroll ourselves so the fragment jump can't take focus back off the tab
    event.preventDefault()
    document
      .querySelector('#home')
      ?.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' })
    tab.focus({ preventScroll: true })
    showEndpoint(tab, true)
  })
})

document.querySelector('#theme-toggle')?.addEventListener('click', () => {
  const root = document.documentElement
  const dark = root.dataset.theme
    ? root.dataset.theme === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches
  root.dataset.theme = dark ? 'light' : 'dark'
})

const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]')
filters.forEach((button) => {
  button.addEventListener('click', () => {
    const kind = button.dataset.filter ?? 'all'
    filters.forEach((other) => other.setAttribute('aria-pressed', String(other === button)))
    document.querySelectorAll<HTMLElement>('[data-kind]').forEach((project) => {
      project.hidden = kind !== 'all' && !(project.dataset.kind ?? '').split(' ').includes(kind)
    })
  })
})
