import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Demo build: one self-contained HTML file with fictional data (no Supabase).
export default defineConfig({ base: './', define: { 'import.meta.env.VITE_DEMO': '"1"' }, plugins: [viteSingleFile()], build: { outDir: 'dist-demo', target: 'es2020' } });
