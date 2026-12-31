import type { AstroIntegration } from 'astro';
import { checkAll } from './content-rules';

/** Fails the build when a module breaks the content contract. */
export const contentRulesIntegration = (): AstroIntegration => ({
  name: 'content-rules',
  hooks: {
    'astro:build:start': () => {
      const { errors } = checkAll();
      if (errors.length) throw new Error(`Content rules failed:\n${errors.join('\n')}`);
    },
  },
});
