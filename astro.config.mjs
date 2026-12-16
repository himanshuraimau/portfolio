// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

// Opt out on machines where native Sharp processing is unavailable.
const { SKIP_IMAGE_OPTIMIZATION } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), 'SKIP_IMAGE_');

// https://astro.build/config
export default defineConfig({
	site: 'https://enghimanshu.online',
	devToolbar: { enabled: false },
	image: SKIP_IMAGE_OPTIMIZATION === 'true' ? { service: passthroughImageService() } : undefined,
	// One canonical URL per page: /blog/ not /blog.
	trailingSlash: 'always',
	integrations: [sitemap()],
});
