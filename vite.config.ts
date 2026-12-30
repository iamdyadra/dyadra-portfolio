import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base './' supaya hasilnya jalan di alamat mana pun, termasuk subfolder.
export default defineConfig({ base: './', plugins: [react()], build: { assetsInlineLimit: 0 } });
