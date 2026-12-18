import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Mega-Mind Skills',
  titleTemplate: ':title · Mega-Mind',
  description:
    '53 Gold Standard skills, 11 agent personas and 9 workflows for any AI coding agent — with a deterministic router that needs no model call.',
  base: '/mega-mind-skills/',
  appearance: 'dark',
  outDir: '../site',
  sitemap: { hostname: 'https://k1lgor.github.io/mega-mind-skills/' },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/mega-mind-skills/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#07090a' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'Mega-Mind Skills System' }],
    [
      'meta',
      {
        property: 'og:description',
        content:
          '53 Gold Standard skills, 11 personas, 9 workflows and a deterministic, model-free request router for every AI coding agent.'
      }
    ],
    ['meta', { name: 'twitter:card', content: 'summary' }]
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Mega-Mind',
    nav: [
      { text: 'Install', link: '/installation' },
      { text: 'Reference', link: '/reference' },
      { text: 'Changelog', link: '/changelog' }
    ],
    sidebar: [
      {
        text: 'Get started',
        items: [
          { text: 'Overview', link: '/' },
          { text: 'Installation', link: '/installation' }
        ]
      },
      {
        text: 'Reference',
        items: [
          { text: 'Skills, personas & chains', link: '/reference' },
          { text: 'Changelog', link: '/changelog' }
        ]
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/k1lgor/mega-mind-skills', ariaLabel: 'GitHub repository' }
    ],
    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'On this page' },
    docFooter: { prev: 'Previous', next: 'Next' },
    editLink: {
      pattern: 'https://github.com/k1lgor/mega-mind-skills/edit/main/docs-site/:path',
      text: 'Edit this page'
    },
    footer: {
      message: 'Gold Standard SKILL.md v2.0 · 53 skills · 11 personas · 9 workflows',
      copyright: 'MIT Licensed · Mega-Mind Skills System'
    },
    darkModeSwitchLabel: 'Appearance',
    lightModeSwitchTitle: 'Switch to light theme',
    darkModeSwitchTitle: 'Switch to dark theme',
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Back to top',
    langMenuLabel: 'Language'
  }
})
