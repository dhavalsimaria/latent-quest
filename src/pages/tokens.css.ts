import type { APIRoute } from 'astro';
import { theme } from '../config/site';

const block = (selector: string, tokens: Record<string, string>, scheme: string) =>
  `${selector}{color-scheme:${scheme};${Object.entries(tokens)
    .map(([k, v]) => `--${k}:${v};`)
    .join('')}}`;

export const GET: APIRoute = () =>
  new Response(
    block(':root,[data-theme="light"]', theme.light, 'light') +
      block('[data-theme="dark"]', theme.dark, 'dark'),
    { headers: { 'Content-Type': 'text/css; charset=utf-8' } },
  );
