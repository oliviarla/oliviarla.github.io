import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { DefaultTheme } from 'vitepress'

export const categories = [
  { key: 'backend', label: 'Backend' },
  { key: 'infra', label: 'Infra' },
  { key: 'architecture', label: 'Architecture' },
  { key: 'language', label: 'Language' },
  { key: 'computer-science', label: 'Computer Science' }
] as const

const docsRoot = fileURLToPath(new URL('..', import.meta.url))
const collator = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' })

function stripMarkdown(value: string) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#]/g, '')
    .trim()
}

function titleFromFile(filePath: string, fallback: string) {
  const source = fs.readFileSync(filePath, 'utf8')
  const frontmatterTitle = source.match(/^---[\s\S]*?^title:\s*["']?(.+?)["']?\s*$[\s\S]*?^---$/m)?.[1]
  const heading = source.match(/^#\s+(.+)$/m)?.[1]
  return stripMarkdown(frontmatterTitle || heading || fallback)
}

function routeFor(relativePath: string) {
  const normalized = relativePath.split(path.sep).join('/')
  if (normalized.endsWith('/index.md')) return `/${normalized.slice(0, -'index.md'.length)}`
  return `/${normalized.replace(/\.md$/, '')}`
}

function directoryTitle(directory: string, fallback: string) {
  const indexPath = path.join(directory, 'index.md')
  return fs.existsSync(indexPath) ? titleFromFile(indexPath, fallback) : fallback
}

function buildDirectory(directory: string, relativeDirectory: string): DefaultTheme.SidebarItem[] {
  if (!fs.existsSync(directory)) return []

  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) =>
      (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'index.md') ||
      (entry.isDirectory() && !entry.name.startsWith('.'))
    )
    .sort((a, b) => collator.compare(a.name, b.name))
    .flatMap((entry): DefaultTheme.SidebarItem[] => {
      if (entry.isFile()) {
        const relativePath = path.posix.join(relativeDirectory, entry.name)
        return [{
          text: titleFromFile(path.join(directory, entry.name), path.basename(entry.name, '.md')),
          link: routeFor(relativePath)
        }]
      }

      const childDirectory = path.join(directory, entry.name)
      const childRelative = path.posix.join(relativeDirectory, entry.name)
      const childIndex = path.join(childDirectory, 'index.md')
      const children = buildDirectory(childDirectory, childRelative)
      const item: DefaultTheme.SidebarItem = {
        text: directoryTitle(childDirectory, entry.name)
      }

      if (fs.existsSync(childIndex)) {
        item.link = routeFor(path.posix.join(childRelative, 'index.md'))
      }

      if (children.length) {
        item.collapsed = true
        item.items = children
      }

      return [item]
    })
}

function buildCategoryPage(
  category: (typeof categories)[number],
  collapsed: boolean
): DefaultTheme.SidebarItem {
  const directory = path.join(docsRoot, category.key)
  const indexPath = path.join(directory, 'index.md')
  const children = buildDirectory(directory, category.key)
  const item: DefaultTheme.SidebarItem = { text: category.label }

  if (fs.existsSync(indexPath)) item.link = `/${category.key}/`

  if (children.length) {
    item.collapsed = collapsed
    item.items = children
  }

  return item
}

export function createSidebars(): DefaultTheme.SidebarItem[] {
  return [
    {
      text: 'Footprint',
      items: [{ text: '문서 홈', link: '/docs/' }]
    },
    ...categories
      .filter((category) => fs.existsSync(path.join(docsRoot, category.key)))
      .map((category) => buildCategoryPage(category, true))
  ]
}
