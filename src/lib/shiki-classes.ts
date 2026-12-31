// Shiki writes inline style attributes, which the CSP blocks. This turns each token colour into
// a class (styled in global.css) and drops every style attribute from the highlighted block.
interface El {
  properties: Record<string, unknown>;
}

const retag = (node: El) => {
  const style = typeof node.properties.style === 'string' ? node.properties.style : '';
  const token = /(?:^|;)\s*color:\s*var\(--astro-code-token-([a-z-]+)\)/.exec(style)?.[1];
  delete node.properties.style;
  if (token) node.properties.class = `tk-${token}`;
};

export const classifyTokens = {
  name: 'classify-tokens',
  enforce: 'post' as const,
  span(node: El) {
    retag(node);
  },
  pre(node: El) {
    delete node.properties.style;
  },
};
