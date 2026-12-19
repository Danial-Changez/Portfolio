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
    learning: ['AWS', 'RAG', 'Splunk'],
    homelab: ['Proxmox', '19 containers in Docker Compose', 'Monitored with Nexus'],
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
  const entries = Object.entries(json).map(([key, value]) => {
    const rendered = Array.isArray(value)
      ? `[\n${value.map((item) => `    ${renderValue(item)}`).join(',\n')}\n  ]`
      : renderValue(value)
    return `  <span class="key">"${key}"</span>: ${rendered}`
  })
  return `{\n${entries.join(',\n')}\n}`
    .split('\n')
    .map((line) => {
      const indent = line.length - line.trimStart().length
      return `<span class="ln" style="--indent: ${indent}">${line}</span>`
    })
    .join('')
}

const consoleBody = document.querySelector<HTMLElement>('#console-body')
const consoleTabs = [...document.querySelectorAll<HTMLButtonElement>('.console [role="tab"]')]
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let typing = 0

function showEndpoint(tab: HTMLButtonElement, animate: boolean) {
  if (!consoleBody) return
  for (const other of consoleTabs) {
    other.setAttribute('aria-selected', String(other === tab))
    other.tabIndex = other === tab ? 0 : -1
  }
  consoleBody.setAttribute('aria-labelledby', tab.id)
  const html = renderJson(ENDPOINTS[tab.dataset.endpoint ?? 'me'])
  window.clearInterval(typing)
  consoleBody.style.minHeight = ''
  consoleBody.innerHTML = html
  if (!animate || reduceMotion.matches) return
  consoleBody.style.minHeight = `${consoleBody.getBoundingClientRect().height}px`
  consoleBody.innerHTML = '<span class="caret"></span>'
  const tokens = html.match(/<[^>]+>|&#?\w+;|[\s\S]/g) ?? []
  const step = Math.ceil(tokens.length / 18)
  let shown = 0
  typing = window.setInterval(() => {
    shown = Math.min(tokens.length, shown + step)
    const done = shown === tokens.length
    consoleBody.innerHTML =
      tokens.slice(0, shown).join('') + (done ? '' : '<span class="caret"></span>')
    if (done) {
      window.clearInterval(typing)
      consoleBody.style.minHeight = ''
    }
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
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    showEndpoint(target, false)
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

const root = document.documentElement
const themeToggle = document.querySelector<HTMLButtonElement>('#theme-toggle')
const themeColors = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
const systemDark = matchMedia('(prefers-color-scheme: dark)')
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches)

function syncTheme() {
  themeToggle?.setAttribute('aria-pressed', String(isDark()))
  const page = getComputedStyle(document.body).backgroundColor
  themeColors.forEach((meta) => {
    meta.content = page
  })
}

syncTheme()
systemDark.addEventListener('change', syncTheme)
themeToggle?.addEventListener('click', () => {
  const theme = isDark() ? 'light' : 'dark'
  root.dataset.theme = theme
  syncTheme()
  localStorage.setItem('theme', theme)
})
