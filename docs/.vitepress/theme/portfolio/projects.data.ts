import { createContentLoader } from 'vitepress'
import { toProjects, type ProjectMeta } from './content'

declare const data: ProjectMeta[]
export { data }

// `_` files are list-only: srcExclude gives them no page, but the loader still reads them.
export default createContentLoader('projects/*.md', { transform: toProjects })
