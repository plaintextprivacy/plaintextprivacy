import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { config as fontAwesomeConfig } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css'
import '@fontsource/ubuntu/300.css'
import '@fontsource/ubuntu/400.css'
import '@fontsource/ubuntu/500.css'
import '@fontsource/ubuntu/700.css'
import './index.css'
import { App } from './App'

// FontAwesome normally adds its CSS by injecting a <style> tag at runtime, which
// the Content-Security-Policy blocks. The stylesheet import above bundles the
// same CSS into the site's own CSS file instead
fontAwesomeConfig.autoAddCss = false

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
)
