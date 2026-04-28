import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
    plugins: [
        react(),
        viteStaticCopy({
            targets: [
                { src: resolve(import.meta.dirname, 'src/manifest.json'),         dest: '.' },
                { src: resolve(import.meta.dirname, 'icons/valtabhalla-128.png'), dest: '.', rename: '../icon.png'},
            ],
        }),
    ],

    root: resolve(import.meta.dirname, 'src'),

    build: {
        outDir: resolve(import.meta.dirname, 'dist'),

        rolldownOptions: {
            input: {
                options:    resolve(import.meta.dirname, 'src/options.html'),
                background: resolve(import.meta.dirname, 'src/background.ts'),
            },
            output: {
                entryFileNames: '[name].js',
                assetFileNames: '[name].[ext]',
                chunkFileNames: '[name].js',
            },
        },
    },
})
