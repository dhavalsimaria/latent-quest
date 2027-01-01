import { describe, expect, it } from 'vitest';
import { forLoopbackHtml, forLoopbackPolicy } from '../../scripts/local-policy.mjs';

const POLICY = "default-src 'self'; style-src 'self'; upgrade-insecure-requests";

describe('local preview policy (plain http on 127.0.0.1)', () => {
  it('drops only upgrade-insecure-requests', () => {
    expect(forLoopbackPolicy(POLICY)).toBe("default-src 'self'; style-src 'self'");
    expect(forLoopbackPolicy("a 'self';upgrade-insecure-requests; b 'self';")).toBe(
      "a 'self'; b 'self';",
    );
  });
  it('rewrites the policy meta tag and leaves page text alone', () => {
    const page = (policy: string) =>
      `<meta http-equiv="content-security-policy" content="${policy}"><p>upgrade-insecure-requests</p>`;
    expect(forLoopbackHtml(page(POLICY))).toBe(page("default-src 'self'; style-src 'self'"));
  });
});
