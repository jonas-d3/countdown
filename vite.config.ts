import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1]
const isUserPage = repositoryName?.endsWith('.github.io')
const base =
  process.env.GITHUB_ACTIONS && repositoryName && !isUserPage ? `/${repositoryName}/` : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [svelte()],
})
