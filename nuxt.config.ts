// https://nuxt.com/docs/api/configuration/nuxt-config
import type { OnLoadArgs, PluginBuild } from 'esbuild'
import { readFileSync } from 'node:fs'
import glsl from 'vite-plugin-glsl'

// The demos run on their own hosts, behind Caddy: BASE jump (the basejump container) on airsports.<the site's domain>,
// the shooter (the downpour container) on downpour.<domain>,
// the multiplayer template (the multiplayer container, what `npx @mavonengine/cli create` scaffolds) on demo.<domain>
const siteUrl = new URL(/^https?:\/\//.test(process.env.NUXT_PUBLIC_SITE_URL ?? '') ? process.env.NUXT_PUBLIC_SITE_URL! : `https://${process.env.NUXT_PUBLIC_SITE_URL || 'localhost'}`)
const airsportsUrl = `${siteUrl.protocol}//airsports.${siteUrl.host}`
const downpourUrl = `${siteUrl.protocol}//downpour.${siteUrl.host}`
const demoUrl = `${siteUrl.protocol}//demo.${siteUrl.host}`

const glslEsbuildPlugin = {
  name: 'glsl',
  setup(build: PluginBuild) {
    build.onLoad({ filter: /\.glsl$/ }, (args: OnLoadArgs) => ({
      contents: `export default ${JSON.stringify(readFileSync(args.path, 'utf8'))}`,
      loader: 'js'
    }))
  }
}

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/content',
    'nuxt-og-image',
    'nuxt-llms',
    '@nuxtjs/mcp-toolkit',
    'nuxt-umami',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/fonts'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  colorMode: {
    preference: 'dark'
  },

  content: {
    build: {
      markdown: {
        toc: {
          searchDepth: 1
        }
      }
    }
  },

  runtimeConfig: {
    public: {
      airsportsUrl,
      downpourUrl,
      demoUrl
    }
  },

  build: {
    // Core's dist imports without file extensions, which Node can't resolve: bundle it (the logic graph demos
    // render on the server too)
    transpile: ['@mavonengine/core']
  },

  routeRules: {
    // the demo used to be a page here
    '/demo/BASEJumpGame': { redirect: { to: airsportsUrl, statusCode: 301 } },
    // the multiplayer demo used to be a page here too
    '/demo': { redirect: { to: demoUrl, statusCode: 301 } },
    // The forum lives outside the app at /community; Nuxt UI localizes links to it on German pages
    '/de/community': { redirect: { to: '/community', statusCode: 301 } },
    // Short links, e.g. from the multiplayer template's NPC
    '/logic-graphs': { redirect: { to: '/core-concepts/logic-graphs', statusCode: 301 } },
    '/material-graphs': { redirect: { to: '/core-concepts/material-graphs', statusCode: 301 } }
  },

  sourcemap: {
    server: false,
    client: false
  },

  experimental: {
    asyncContext: true
  },

  compatibilityDate: '2024-07-11',

  nitro: {
    compressPublicAssets: true,
    prerender: {
      routes: [
        '/',
        '/unreal-blueprints-alternative'
      ],
      ignore: [
        '/community',
        // English slugs under /de/ that don't exist (i18n hreflang artifacts)
        /^\/de\/(getting-started|core-concepts|tooling|networking|input|resources|utilities)(\/.*)?$/,
        // German slugs at root without /de/ prefix (i18n hreflang artifacts)
        /^\/(erste-schritte|kernkonzepte|werkzeuge|netzwerk|eingabe|ressourcen|dienstprogramme)(\/.*)?$/,
        // Prefab pages with wrong locale slug
        /^\/de\/prefabs\/(grass|water|creating-a-prefab)(\/.*)?$/,
        /^\/prefabs\/(gras|wasser|prefab-erstellen)(\/.*)?$/,
        '/demo',
        '/demo/paper-train',
        // English-only landing page, linked from the language switcher
        '/de/unreal-blueprints-alternative'
      ],
      crawlLinks: true,
      autoSubfolderIndex: false
    }
  },

  vite: {
    plugins: [glsl()],
    optimizeDeps: {
      esbuildOptions: {
        plugins: [glslEsbuildPlugin]
      }
    },
    resolve: {
      // Rapier isn't deduped: each demo resolves its own, and they stay on 0.18.2, whose character controller doesn't
      // stall the way 0.20+'s does
      dedupe: ['three', 'vue']
    }
  },

  typescript: {
    tsConfig: {
      compilerOptions: {
        noImplicitOverride: false
      }
    }
  },

  hooks: {
    'build:manifest': (manifest) => {
      const css = manifest['node_modules/nuxt/dist/app/entry.js']?.css
      if (css) {
        for (let i = css.length - 1; i >= 0; i--) {
          if (css[i]?.startsWith('entry')) css.splice(i, 1)
        }
      }
    }
  },

  // nuxt-ai-ready (pulled in by @nuxtjs/seo 6) would add database-backed MCP site tools on top of
  // our own docs MCP server (`mcp` below). They need drizzle-orm, and the docs server doesn't use them.
  aiReady: {
    database: false
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  fonts: {
    families: [
      { name: 'Inter', weights: [400, 500, 600, 700], preload: true, display: 'swap' },
      { name: 'Space Grotesk', weights: [500, 600, 700], display: 'swap' },
      { name: 'JetBrains Mono', weights: [400, 500], display: 'swap' }
    ]
  },

  i18n: {
    locales: [
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
      { code: 'de', language: 'de-DE', name: 'Deutsch', file: 'de.json' }
    ],
    defaultLocale: 'en',
    strategy: 'prefix_except_default',
    langDir: 'locales/'
  },

  icon: {
    provider: 'iconify'
  },

  image: {
    // `none` passes the src through untouched, for the /static/ images Caddy serves (see components/content/ProseImg.vue)
    providers: {
      none: { provider: 'none' }
    }
  },

  linkChecker: {
    enabled: false
  },

  llms: {
    domain: 'https://mavonengine.com/',
    title: 'MavonEngine',
    description: 'Full-stack multiplayer 3D game engine for the browser. Built with TypeScript, Three.js, Rapier, and WebRTC.',
    full: {
      title: 'MavonEngine - Full Documentation',
      description: 'Complete documentation for MavonEngine.'
    },
    sections: [
      {
        title: 'Getting Started',
        contentCollection: 'docs',
        contentFilters: [
          { field: 'path', operator: 'LIKE', value: '/getting-started%' }
        ]
      },
      {
        title: 'Essentials',
        contentCollection: 'docs',
        contentFilters: [
          { field: 'path', operator: 'LIKE', value: '/essentials%' }
        ]
      }
    ]
  },

  mcp: {
    name: 'MavonEngine docs'
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls']
  },

  umami: {
    id: 'd065dc99-7c95-43e4-9a1a-a38d087e0a54',
    host: 'https://cloud.umami.is/',
    autoTrack: true,
    enabled: true,
    domains: ['mavonengine.com']
  }
})
