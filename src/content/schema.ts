import { z } from 'zod';
import { TOPIC_IDS } from '../lib/progress/types';

const text = z.string().min(1);

export const moduleSchema = z
  .strictObject({
    topic: z.enum(TOPIC_IDS),
    order: z.number().int().positive(),
    title: text,
    summary: text.max(200),
    estMinutes: z.number().int().min(5).max(45),
    keyTopics: z.array(text).min(3),
    glossary: z
      .array(z.strictObject({ term: text, fullForm: text.optional(), definition: text }))
      .min(3),
    diagrams: z.array(text).min(1),
    hasFormulae: z.boolean(),
    formulae: z
      .array(
        z.strictObject({
          id: text,
          latex: text,
          /** What is typeset: Unicode, monospace. */
          display: text,
          spoken: text,
          plainWords: text,
          worked: text,
          variables: z
            .array(z.strictObject({ symbol: text, spoken: text, meaning: text, example: text }))
            .min(1),
          widget: text.optional(),
        }),
      )
      .default([]),
    interviewQA: z
      .array(
        z.strictObject({ q: text, a: text, level: z.enum(['basic', 'intermediate', 'architect']) }),
      )
      .min(5)
      .max(8),
    quiz: z
      .array(
        z.strictObject({
          id: z.string().regex(/^q[1-9]$/),
          prompt: text,
          options: z.array(text).min(3).max(5),
          correctIndex: z.number().int().min(0),
          explanation: text,
        }),
      )
      .length(5),
    volatileFacts: z
      .array(z.strictObject({ fact: text, asOf: z.string().regex(/^\d{4}-\d{2}$/) }))
      .default([]),
  })
  .superRefine((m, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
    if (m.topic === 'golden-dataset' && !m.hasFormulae) fail('golden-dataset needs hasFormulae');
    if (m.hasFormulae !== m.formulae.length > 0) fail('hasFormulae and formulae disagree');
    for (const q of m.quiz)
      if (q.correctIndex >= q.options.length) fail(`${q.id}: correctIndex out of range`);
    if (new Set(m.quiz.map((q) => q.id)).size !== m.quiz.length) fail('quiz ids must be unique');
  });

export type ModuleData = z.infer<typeof moduleSchema>;
