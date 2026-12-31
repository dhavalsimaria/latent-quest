import type { APIRoute } from 'astro';
import { topics } from '../config/topics';
import { getModules, moduleHref } from '../lib/catalogue';

export const GET: APIRoute = async () => {
  const modules = await getModules();
  const terms = new Map<string, string>();
  for (const m of modules)
    for (const g of m.data.glossary)
      terms.set(g.term, g.term.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  const entries = [
    ...modules.map((m) => ({
      kind: 'module',
      label: `${topics[m.data.topic].short}: ${m.data.title}`,
      href: moduleHref(m),
    })),
    { kind: 'page', label: 'Glossary', href: '/glossary' },
    { kind: 'page', label: 'Profile and seals', href: '/profile' },
    { kind: 'page', label: 'About and privacy', href: '/about' },
    ...[...terms].map(([label, slug]) => ({ kind: 'term', label, href: `/glossary#${slug}` })),
  ];
  return new Response(JSON.stringify(entries), {
    headers: { 'Content-Type': 'application/json' },
  });
};
