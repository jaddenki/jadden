// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://www.jaddens.page',
	// Routes with `prerender = false` use ISR.
	adapter: vercel({
		isr: {
			expiration: 60 * 60,
		},
	}),
	integrations: [mdx(), sitemap()],
	redirects: {
		'/gradient': '/gradient/index.html',
		'/now': '/blog/uses',
	},
	prefetch: {
		prefetchAll: true,
		defaultStrategy: 'viewport',
	},
});
