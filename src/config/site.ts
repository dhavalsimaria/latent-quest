// The only place the product's name, domain and colours are written. Renaming is one edit here.
export const site = {
  name: 'Latent Quest',
  slug: 'latent-quest',
  domain: 'latentquest.dev',
  url: 'https://latentquest.dev',
  tagline: 'Applied-AI architecture, learned from the drawings.',
  description:
    'Operate the diagrams, work the formulae and rehearse the interview answers for RAG, multi-agent systems and golden datasets. Free, static, and your progress never leaves your browser.',
} as const;

export const theme = {
  light: {
    paper: '#f6f3ec',
    'paper-raised': '#fdfbf6',
    'paper-sunk': '#ece7db',
    ink: '#1b2430',
    'ink-2': '#434e5e',
    'ink-3': '#586273',
    rule: '#cfc8b8',
    'rule-strong': '#8b8470',
    accent: '#e4572e',
    'accent-ink': '#a93714',
    grid: '#e2dccd',
    data: '#245b86',
    control: '#765608',
    guard: '#1f6a55',
    store: '#85405f',
  },
  dark: {
    paper: '#0e1622',
    'paper-raised': '#152132',
    'paper-sunk': '#0a101a',
    ink: '#e8e4d8',
    'ink-2': '#bcc4d0',
    'ink-3': '#98a3b5',
    rule: '#2a3950',
    'rule-strong': '#5d6e88',
    accent: '#f0673c',
    'accent-ink': '#ff9470',
    grid: '#19263a',
    data: '#86bbe0',
    control: '#dcb862',
    guard: '#72c7ab',
    store: '#dc9dbb',
  },
} as const;

export type Token = keyof typeof theme.light;
