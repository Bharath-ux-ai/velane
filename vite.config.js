import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

const hasBlazerSequence = fs.existsSync(
  path.resolve(import.meta.dirname, 'public/images/products/signature-blazer/frame-001.webp')
)

export default defineConfig({
  plugins: [react(), tailwind()],
  define: {
    __HAS_JACKET_SEQUENCE__: JSON.stringify(hasBlazerSequence),
  },
})
