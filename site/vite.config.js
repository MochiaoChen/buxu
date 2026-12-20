import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'course-bank', test: /bank\.json/ },
            { name: 'explanations', test: /site\/lessons\// },
            { name: 'code-editor', test: /node_modules\/(?:@codemirror|codemirror|@lezer)\// },
          ],
        },
      },
    },
  },
})
