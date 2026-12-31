// Every E2E test fails on a cross-origin request, a CSP violation or a page error.
import { test as base, expect } from '@playwright/test';

export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ context, baseURL }, use) => {
      const problems: string[] = [];
      const origin = new URL(baseURL!).origin;
      context.on('request', (r) => {
        const url = new URL(r.url());
        if (!['data:', 'blob:'].includes(url.protocol) && url.origin !== origin)
          problems.push(`cross-origin request: ${r.url()}`);
      });
      await context.exposeFunction('__report', (m: string) => problems.push(m));
      await context.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (e) => {
          void (window as unknown as { __report: (m: string) => void }).__report(
            `CSP ${e.violatedDirective} ${e.blockedURI} on ${location.pathname}`,
          );
        });
      });
      context.on('page', (p) => {
        p.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
        p.on('console', (m) => {
          // The browser logs the status of the deliberately missing page itself.
          const expected404 = p.url().endsWith('/no-such-sheet') && m.text().includes('404');
          if (m.type() === 'error' && !expected404) problems.push(`console: ${m.text()}`);
        });
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
