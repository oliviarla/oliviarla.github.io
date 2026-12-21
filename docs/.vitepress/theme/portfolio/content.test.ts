import { expect, it } from 'vitest'
import { filterProjects, normalizeHome, pickProjects, toProjects, cardNumber } from './content'

const raw = (url: string, fm: Record<string, unknown>) => ({ url, frontmatter: fm } as any)
const base = { title: 'T', category: 'Server', period: 'P', role: 'R', stack: ['Java'], summary: 'S', links: [], order: 1 } // no team: dropped 2026-12-18

it('builds a sorted list, skips the index and maps _ files to their link', () => {
  const list = toProjects([
    raw('/projects/', { layout: 'portfolio' }),
    raw('/projects/_side.html', { ...base, category: 'Side', order: 3, link: '/docs/' }),
    raw('/projects/b.html', { ...base, order: 2 }),
    raw('/projects/a.html', { ...base, order: 1 }),
  ])
  expect(list.map((p) => p.slug)).toEqual(['a', 'b', 'side'])
  expect(list[0]).toMatchObject({ href: '/projects/a.html', external: false })
  expect(list[2]).toMatchObject({ href: '/docs/', external: true })
})
it('names the file and field when a required field is missing', () => {
  const { title, ...noTitle } = base
  expect(() => toProjects([raw('/projects/x.html', noTitle)])).toThrow(/projects\/x\.html.*title/)
})
it('rejects unknown categories and lists the allowed ones', () => {
  expect(() => toProjects([raw('/projects/x.html', { ...base, category: 'Backend' })])).toThrow(/Backend.*Server, Web Service, Infra, Side/)
})
it('accepts the Web Service category the user chose for the SaaS project', () => {
  expect(toProjects([raw('/projects/x.html', { ...base, category: 'Web Service' })])[0].category).toBe('Web Service')
})
it('requires link on _ files and forbids it elsewhere', () => {
  expect(() => toProjects([raw('/projects/_x.html', base)])).toThrow(/link/)
  expect(() => toProjects([raw('/projects/x.html', { ...base, link: '/docs/' })])).toThrow(/link/)
})
const sample = () => toProjects([
  raw('/projects/a.html', { ...base, order: 1 }),
  raw('/projects/b.html', { ...base, category: 'Infra', order: 2 }),
  raw('/projects/_c.html', { ...base, category: 'Side', order: 3, link: '/docs/' }),
])
it('filters by category', () => {
  expect(filterProjects(sample(), 'All').map((p) => p.slug)).toEqual(['a', 'b', 'c'])
  expect(filterProjects(sample(), 'Infra').map((p) => p.slug)).toEqual(['b'])
})
it('picks projects by slug in the given order and rejects unknown slugs', () => {
  expect(pickProjects(sample(), ['b', 'a']).map((p) => p.slug)).toEqual(['b', 'a'])
  expect(() => pickProjects(sample(), ['zzz'])).toThrow(/zzz/)
})
it('normalizeHome names the missing key', () => {
  expect(() => normalizeHome({ hero: {} })).toThrow(/hero\.eyebrow/)
})
it('cardNumber', () => expect([1, 2, 10].map(cardNumber)).toEqual(['01', '02', '10']))
it('lets a career row leave out the stack (a school row has none)', () => {
  const fm = {
    hero: { eyebrow: 'e', kicker: 'k', title: 't', lead: 'l' },
    manifesto: { label: 'l', text: 't' },
    about: { label: 'l', title: 't', paragraphs: ['p'], facts: [{ label: 'l', value: 'v' }], links: [{ label: 'l', href: '/' }] },
    interests: { label: 'l', title: 't', intro: 'i', items: [{ name: 'n', desc: 'd', shape: 'sphere' }] },
    career: { label: 'l', title: 't', rows: [{ period: 'p', org: 'o', role: 'r', desc: 'd' }] },
    work: { label: 'l', title: 't', slugs: [] },
  }
  expect(() => normalizeHome(fm)).not.toThrow()
  expect(() => normalizeHome({ ...fm, career: { ...fm.career, rows: [{ period: 'p', org: 'o', role: 'r' }] } })).toThrow(/career\.rows\.0\.desc/)
})
it('passes an optional card cover through and rejects one that is not a site path', () => {
  const [withCover, without] = toProjects([
    raw('/projects/a.html', { ...base, cover: '/images/projects/a/cover.jpg' }),
    raw('/projects/b.html', { ...base, order: 2 }),
  ])
  expect(withCover.cover).toBe('/images/projects/a/cover.jpg')
  expect(without.cover).toBeUndefined()
  expect(() => toProjects([raw('/projects/x.html', { ...base, cover: 'images/x.jpg' })])).toThrow(/projects\/x\.html.*cover/)
})
it('passes an optional light cover through and rejects one that is not a site path', () => {
  const [withLight, without] = toProjects([
    raw('/projects/a.html', { ...base, cover: '/images/projects/a/cover.jpg', coverLight: '/images/projects/a/cover-light.jpg' }),
    raw('/projects/b.html', { ...base, order: 2 }),
  ])
  expect(withLight.coverLight).toBe('/images/projects/a/cover-light.jpg')
  expect(without.coverLight).toBeUndefined()
  expect(() => toProjects([raw('/projects/x.html', { ...base, coverLight: 'images/x.jpg' })])).toThrow(/projects\/x\.html.*coverLight/)
})
it('needs a cover for a light cover, which would otherwise never show (2026-12-22)', () => {
  expect(() => toProjects([raw('/projects/x.html', { ...base, coverLight: '/images/projects/x/cover-light.jpg' })])).toThrow(/projects\/x\.html.*"coverLight" needs "cover"/)
})
it('passes an optional case-study diagram (src, light twin, alt) through and rejects an incomplete one (2026-12-22)', () => {
  const diagram = { src: '/images/projects/a/diagram.jpg', srcLight: '/images/projects/a/diagram-light.jpg', alt: 'A의 구성도' }
  expect(toProjects([raw('/projects/a.html', { ...base, diagram })])[0].diagram).toEqual(diagram)
  expect(toProjects([raw('/projects/a.html', { ...base })])[0].diagram).toBeUndefined()
  for (const bad of [{ src: '/d.jpg' }, { src: 'd.jpg', alt: 'a' }, { src: '/d.jpg', alt: ' ' }, { src: '/d.jpg', alt: 'a', srcLight: 'd.jpg' }])
    expect(() => toProjects([raw('/projects/x.html', { ...base, diagram: bad })]), JSON.stringify(bad)).toThrow(/projects\/x\.html.*diagram/)
  const shot = { src: '/images/projects/a/dashboard.png', alt: 'A 대시보드' }
  expect(() => toProjects([raw('/projects/x.html', { ...base, diagram, screenshot: shot })])).toThrow(/projects\/x\.html.*one picture/)
})
it('passes an optional screenshot (src and alt) through and rejects an incomplete one', () => {
  const shot = { src: '/images/projects/a/dashboard.png', alt: 'A 대시보드' }
  expect(toProjects([raw('/projects/a.html', { ...base, screenshot: shot })])[0].screenshot).toEqual(shot)
  expect(() => toProjects([raw('/projects/x.html', { ...base, screenshot: { src: '/a.png' } })])).toThrow(/projects\/x\.html.*screenshot/)
  expect(() => toProjects([raw('/projects/x.html', { ...base, screenshot: { src: 'a.png', alt: 'a' } })])).toThrow(/projects\/x\.html.*screenshot/)
})
it('needs no photo for About (the photo area was dropped on 2026-12-20)', () => {
  const fm = {
    hero: { eyebrow: 'e', kicker: 'k', title: 't', lead: 'l' },
    manifesto: { label: 'l', text: 't' },
    about: { label: 'l', title: 't', paragraphs: ['p'], facts: [{ label: 'l', value: 'v' }], links: [{ label: 'l', href: '/' }] },
    interests: { label: 'l', title: 't', intro: 'i', items: [{ name: 'n', desc: 'd', shape: 'sphere' }] },
    career: { label: 'l', title: 't', rows: [{ period: 'p', org: 'o', role: 'r', desc: 'd' }] },
    work: { label: 'l', title: 't', slugs: [] },
  }
  expect(normalizeHome(fm).about).not.toHaveProperty('portraitAlt')
})
it('lets a career row hold several paragraphs and links', () => {
  const fm = {
    hero: { eyebrow: 'e', kicker: 'k', title: 't', lead: 'l' },
    manifesto: { label: 'l', text: 't' },
    about: { label: 'l', title: 't', paragraphs: ['p'], facts: [{ label: 'l', value: 'v' }], links: [{ label: 'l', href: '/' }] },
    interests: { label: 'l', title: 't', intro: 'i', items: [{ name: 'n', desc: 'd', shape: 'sphere' }] },
    career: { label: 'l', title: 't', rows: [{ period: 'p', org: 'o', role: 'r', desc: ['d1', 'd2'], links: [{ label: 'GitHub', href: 'https://x' }] }] },
    work: { label: 'l', title: 't', slugs: [] },
  }
  expect(() => normalizeHome(fm)).not.toThrow()
  const bad = (row: object) => ({ ...fm, career: { ...fm.career, rows: [{ period: 'p', org: 'o', role: 'r', ...row }] } })
  expect(() => normalizeHome(bad({ desc: [] }))).toThrow(/career\.rows\.0\.desc/)
  expect(() => normalizeHome(bad({ desc: 'd', links: [{ label: 'GitHub' }] }))).toThrow(/career\.rows\.0\.links\.0\.href/)
})
