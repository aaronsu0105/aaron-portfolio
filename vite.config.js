import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mediaDropzone from './plugins/media-dropzone'
import imageManifest from './plugins/image-manifest'
import contentEditor from './plugins/content-editor'
import metaTags from './plugins/meta-tags'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    mediaDropzone(),
    imageManifest(),
    contentEditor(),
    metaTags()
  ],
  // Inline (empty) PostCSS config so Vite does not walk up and pick up a
  // stray postcss.config.js outside the project; Tailwind v4 runs via its
  // own Vite plugin above.
  css: { postcss: {} },
})