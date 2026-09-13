import DefaultTheme from 'vitepress/theme'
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
