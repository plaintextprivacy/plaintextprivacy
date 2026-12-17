import { defineConfig, mergeConfig } from 'vitest/config'
import { defineConfig as defineViteConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { cloudflare } from '@cloudflare/vite-plugin'
import { fileURLToPath, URL } from 'node:url'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import Sitemap from 'vite-plugin-sitemap'
import { spanishStaticPaths } from './src/lib/spanishRoutes'
import { markdownPosts, blogSitemapPaths } from './vite/markdownPosts'

// dynamic routes from index.json

const __dirname = dirname(fileURLToPath(import.meta.url))

const indexJson = JSON.parse(readFileSync(join(__dirname, 'src/data/index.json'), 'utf-8'))

const publishedSlugs: string[] = indexJson.categories.flatMap(
    (cat: { guides: Array<{ slug: string; status: string }> }) =>
        cat.guides.filter((g) => g.status === 'published').map((g) => g.slug)
)

const guideRoutes: string[] = publishedSlugs.map((slug) => `/guides/${slug}`)

// Spanish guides are in src/data/guides-es. An /es/ guide url with no
// translation shows English content (and is noindex), so it stays out of the sitemap
const esGuidesDir = join(__dirname, 'src/data/guides-es')
const translatedSlugs: string[] = existsSync(esGuidesDir)
    ? readdirSync(esGuidesDir)
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.replace('.json', ''))
    : []

const spanishGuideRoutes: string[] = publishedSlugs
    .filter((slug) => translatedSlugs.includes(slug))
    .map((slug) => `/es/guides/${slug}`)

const allRoutes: string[] = [
  '/',
  '/guides',
  '/resources',
  '/risk-profile',
  '/help',
  '/about',
  '/privacy',
  // /blog and one url per published post (drafts are left out)
  ...blogSitemapPaths(),
  ...guideRoutes,
  // Spanish pages come from SPANISH_ROUTES (src/lib/spanishRoutes.ts) so the
  // sitemap and the app don't drift
  ...spanishStaticPaths(),
  ...spanishGuideRoutes
]

// config

const isBuild = process.argv.includes('build')

const viteConfig = defineViteConfig({
  // the Worker adds security headers only in a build (see src/lib/securityHeaders.ts)
  define: {
    __PTP_PRODUCTION_BUILD__: JSON.stringify(isBuild)
  },
  plugins: [
    react(),
    cloudflare(),
    // turns src/content/blog/*.md into modules, strips drafts, and writes dist/rss.xml
    markdownPosts(),
    isBuild &&
    Sitemap({
      hostname: 'https://plaintextprivacy.org',
      dynamicRoutes: allRoutes,
      generateRobotsTxt: false
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          vendor: ['lucide-react', 'fuse.js']
        }
      }
    }
  }
})

export default mergeConfig(
    viteConfig,
    defineConfig({
      test: {
        environment: 'happy-dom',
        globals: true,
        setupFiles: ['./src/test/setup.ts'],
        include: ['src/**/*.{test,spec}.{ts,tsx}'],
        coverage: {
          provider: 'v8',
          reporter: ['text', 'lcov'],
          include: ['src/**/*.{ts,tsx}'],
          exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.d.ts']
        }
      }
    })
)