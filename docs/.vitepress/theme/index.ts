// Without VitePress's bundled Inter: every face comes from the site's font links (Geist, Geist Mono, Wanted Sans).
import DefaultTheme from 'vitepress/theme-without-fonts'
import './tokens.css'
import FootprintLayout from './FootprintLayout.vue'
import DocMeta from './components/DocMeta.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: FootprintLayout,
  enhanceApp({ app }) {
    app.component('DocMeta', DocMeta)
  }
}
