import { defineConfig, loadEnv } from 'vite';

// Load .env (all keys, not only VITE_*) into process.env for the live tests.
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return { test: {} };
});
