import { getCollection, type CollectionEntry } from 'astro:content';
import type { Catalogue, CatalogueModule, SectionKey } from './progress/types';
import { SECTION_KEYS, TOPIC_IDS } from './progress/types';

export const moduleSlug = (e: CollectionEntry<'modules'>) =>
  e.id.split('/').pop()!.replace(/^\d+-/, '');

export const moduleKey = (topic: CatalogueModule['topic'], order: number) =>
  `${topic === 'rag' ? 'rag' : topic === 'multi-agent' ? 'ma' : 'gd'}-${String(order).padStart(2, '0')}`;

export const moduleHref = (e: CollectionEntry<'modules'>) =>
  `/topics/${e.data.topic}/${moduleSlug(e)}`;

export async function getModules() {
  const all = await getCollection('modules');
  return all.sort(
    (a, b) =>
      TOPIC_IDS.indexOf(a.data.topic) - TOPIC_IDS.indexOf(b.data.topic) ||
      a.data.order - b.data.order,
  );
}

export const sectionsFor = (e: CollectionEntry<'modules'>): SectionKey[] =>
  SECTION_KEYS.filter((s) => s !== 'formulae' || e.data.hasFormulae);

export async function getCatalogue(): Promise<Catalogue> {
  return {
    modules: (await getModules()).map((e) => ({
      key: moduleKey(e.data.topic, e.data.order),
      topic: e.data.topic,
      order: e.data.order,
      title: e.data.title,
      href: moduleHref(e),
      sections: sectionsFor(e),
      diagrams: e.data.diagrams,
      quiz: e.data.quiz.map((q) => q.id),
    })),
  };
}
