import type { ContentData } from 'vitepress'

export type ProjectCategory = 'Server' | 'Web Service' | 'Infra' | 'Side'
export const CATEGORIES: readonly ProjectCategory[] = ['Server', 'Web Service', 'Infra', 'Side']
export type ShapeKind = 'sphere' | 'torus' | 'wave' | 'lattice' | 'cylinder' | 'network' | 'hexagon'
const SHAPES: readonly ShapeKind[] = ['sphere', 'torus', 'wave', 'lattice', 'cylinder', 'network', 'hexagon']

export interface Link { label: string; href: string }
export interface ProjectMeta {
  slug: string; title: string; category: ProjectCategory; period: string
  role: string; stack: string[]; summary: string; links: Link[]
  order: number
  cover?: string     // card photo under docs/public, e.g. /images/projects/<slug>/cover.jpg
  coverLight?: string // its light-mode twin, e.g. /images/projects/<slug>/cover-light.jpg
  screenshot?: { src: string; alt: string } // product screen: framed on the cards, shown large on the case study
  diagram?: { src: string; srcLight?: string; alt: string } // drawn diagram shown under the case-study title (no screenshot), 2400×1200
  href: string      // case-study URL from the loader, or frontmatter `link` for `_` files
  external: boolean // true for `_`-prefixed list-only files
}
export interface HomeContent {
  hero: { eyebrow: string; kicker: string; title: string; lead: string }
  manifesto: { label: string; text: string }
  about: { label: string; title: string; paragraphs: string[]; facts: { label: string; value: string }[]; links: Link[] }
  interests: { label: string; title: string; intro: string; items: { name: string; desc: string; shape: ShapeKind }[] }
  career: { label: string; title: string; rows: { period: string; org: string; role: string; desc: string | string[]; stack?: string; links?: Link[] }[]; resumeUrl?: string }
  work: { label: string; title: string; slugs: string[] }
}

const PROJECT_FIELDS = ['title', 'category', 'period', 'role', 'stack', 'summary', 'links', 'order'] as const

/** Project files → sorted card list. Throws with the file and field so a bad file fails the build. */
export function toProjects(raw: ContentData[]): ProjectMeta[] {
  const list: ProjectMeta[] = []
  for (const { url, frontmatter: fm } of raw) {
    if (url.endsWith('/projects/')) continue
    const name = url.split('/').pop()!.replace(/\.html$/, '')
    const external = name.startsWith('_')
    for (const f of PROJECT_FIELDS) {
      if (fm[f] === undefined || fm[f] === null || fm[f] === '') throw new Error(`${url}: missing frontmatter field "${f}"`)
    }
    if (!CATEGORIES.includes(fm.category)) {
      throw new Error(`${url}: unknown category "${fm.category}" (use one of: ${CATEGORIES.join(', ')})`)
    }
    if (!Array.isArray(fm.stack)) throw new Error(`${url}: "stack" must be a list`)
    if (!Array.isArray(fm.links)) throw new Error(`${url}: "links" must be a list`)
    if (external && typeof fm.link !== 'string') throw new Error(`${url}: list-only (_) project files need a "link"`)
    if (!external && fm.link !== undefined) throw new Error(`${url}: "link" is only for list-only (_) project files`)
    if (fm.cover !== undefined && !(typeof fm.cover === 'string' && fm.cover.startsWith('/'))) {
      throw new Error(`${url}: "cover" must be a site path such as /images/projects/<slug>/cover.jpg`)
    }
    if (fm.coverLight !== undefined && !(typeof fm.coverLight === 'string' && fm.coverLight.startsWith('/'))) {
      throw new Error(`${url}: "coverLight" must be a site path such as /images/projects/<slug>/cover-light.jpg`)
    }
    if (fm.coverLight !== undefined && fm.cover === undefined) {
      throw new Error(`${url}: "coverLight" needs "cover" (it is the cover's light-mode twin)`)
    }
    const shot = fm.screenshot
    if (shot !== undefined && !(typeof shot?.src === 'string' && shot.src.startsWith('/') && typeof shot.alt === 'string' && shot.alt.trim() !== '')) {
      throw new Error(`${url}: "screenshot" needs src (a site path such as /images/projects/<slug>/dashboard.png) and alt`)
    }
    const sitePath = (v: unknown) => typeof v === 'string' && v.startsWith('/')
    const dg = fm.diagram
    if (dg !== undefined && !(sitePath(dg?.src) && typeof dg.alt === 'string' && dg.alt.trim() !== '' && (dg.srcLight === undefined || sitePath(dg.srcLight)))) {
      throw new Error(`${url}: "diagram" needs src (a site path such as /images/projects/<slug>/diagram.jpg) and alt; srcLight is optional`)
    }
    if (dg !== undefined && shot !== undefined) throw new Error(`${url}: a case study shows one picture: "screenshot" or "diagram", not both`)
    list.push({
      slug: name.replace(/^_/, ''),
      title: fm.title, category: fm.category, period: String(fm.period),
      role: fm.role, stack: fm.stack, summary: fm.summary, links: fm.links,
      order: Number(fm.order),
      ...(fm.cover ? { cover: fm.cover } : {}),
      ...(fm.coverLight ? { coverLight: fm.coverLight } : {}),
      ...(dg ? { diagram: { src: dg.src, ...(dg.srcLight ? { srcLight: dg.srcLight } : {}), alt: dg.alt } } : {}),
      ...(shot ? { screenshot: { src: shot.src, alt: shot.alt } } : {}),
      href: external ? fm.link : url,
      external,
    })
  }
  return list.sort((a, b) => a.order - b.order)
}

/** Home frontmatter → HomeContent. Throws naming the dotted path of the first missing key. */
export function normalizeHome(fm: Record<string, unknown>): HomeContent {
  const at = (path: string): unknown => path.split('.').reduce<any>((o, k) => (o == null ? undefined : o[k]), fm)
  const need = (path: string, kind: 'string' | 'list' = 'string') => {
    const v = at(path)
    const ok = kind === 'list' ? Array.isArray(v) : typeof v === 'string' ? v.trim() !== '' : v !== undefined && v !== null
    if (!ok) throw new Error(`docs/index.md: missing frontmatter "${path}"${kind === 'list' ? ' (a list)' : ''}`)
  }
  const each = (path: string, keys: string[]) => {
    need(path, 'list')
    ;(at(path) as unknown[]).forEach((_, i) => keys.forEach((k) => need(`${path}.${i}.${k}`)))
  }
  for (const p of ['hero.eyebrow', 'hero.kicker', 'hero.title', 'hero.lead', 'manifesto.label', 'manifesto.text',
    'about.label', 'about.title', 'interests.label', 'interests.title', 'interests.intro',
    'career.label', 'career.title', 'work.label', 'work.title']) need(p)
  need('about.paragraphs', 'list')
  each('about.facts', ['label', 'value'])
  each('about.links', ['label', 'href'])
  each('interests.items', ['name', 'desc', 'shape'])
  ;(at('interests.items') as { shape: string }[]).forEach((it, i) => {
    if (!SHAPES.includes(it.shape as ShapeKind)) throw new Error(`docs/index.md: interests.items.${i}.shape must be one of ${SHAPES.join(', ')}`)
  })
  each('career.rows', ['period', 'org', 'role']) // stack and links are optional: a school row has no stack
  ;(at('career.rows') as { desc?: unknown; links?: unknown }[]).forEach((r, i) => {
    const d = r.desc
    const ok = typeof d === 'string' ? d.trim() !== '' : Array.isArray(d) && d.length > 0 && d.every((x) => typeof x === 'string' && x.trim() !== '')
    if (!ok) throw new Error(`docs/index.md: missing frontmatter "career.rows.${i}.desc" (a sentence, or a list of paragraphs)`)
    if (r.links !== undefined) each(`career.rows.${i}.links`, ['label', 'href'])
  })
  need('work.slugs', 'list')
  return fm as unknown as HomeContent
}

export function filterProjects(list: ProjectMeta[], f: ProjectCategory | 'All'): ProjectMeta[] {
  return f === 'All' ? list : list.filter((p) => p.category === f)
}

/** Projects for the given slugs, in that order. Unknown slugs throw so a typo fails the build. */
export function pickProjects(list: ProjectMeta[], slugs: string[]): ProjectMeta[] {
  return slugs.map((s) => {
    const p = list.find((x) => x.slug === s)
    if (!p) throw new Error(`docs/index.md: work.slugs has unknown project "${s}" (known: ${list.map((x) => x.slug).join(', ')})`)
    return p
  })
}

/** A card's number when it has no picture: 1 → "01", as polar.sh numbers its cards. */
export function cardNumber(n: number): string {
  return String(n).padStart(2, '0')
}
