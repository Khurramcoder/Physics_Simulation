// ============================================================
// Fuzzy search powered by Fuse.js
// ============================================================

import Fuse, { type FuseResult } from 'fuse.js';
import { resources, modules, type Resource } from '../data/metadata';

export interface SearchResult {
  resource: Resource;
  moduleName: string;
  highlights: { key: string; value: string }[];
}

const fuse = new Fuse(
  resources.map(r => ({
    ...r,
    moduleName: modules.find(m => m.id === r.moduleId)?.name ?? '',
  })),
  {
    keys: [
      { name: 'title', weight: 0.4 },
      { name: 'description', weight: 0.3 },
      { name: 'latex', weight: 0.15 },
      { name: 'moduleName', weight: 0.15 },
    ],
    threshold: 0.35,
    includeMatches: true,
    minMatchCharLength: 2,
  }
);

export function search(query: string): SearchResult[] {
  if (!query.trim()) return [];
  const results: FuseResult<Resource & { moduleName: string }>[] = fuse.search(query, { limit: 20 });
  return results.map(r => ({
    resource: r.item,
    moduleName: r.item.moduleName,
    highlights:
      r.matches?.map(m => ({
        key: m.key ?? '',
        value: m.value ?? '',
      })) ?? [],
  }));
}
