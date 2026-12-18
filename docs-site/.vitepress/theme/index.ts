import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'

import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@phosphor-icons/web/regular'
import '@phosphor-icons/web/bold'

import './styles/tokens.css'
import './styles/base.css'
import './styles/landing.css'

export default {
  extends: DefaultTheme
} satisfies Theme
