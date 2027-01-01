import type { Chemical, ReactivityTag } from '../types/safety';

export function distinct<T>(values: T[]): T[] {
  return [...new Set(values)];
}

export function uniqueInventory(chemicals: Chemical[]): Chemical[] {
  return [...new Map(chemicals.map((chemical) => [chemical.id, chemical])).values()];
}

export function hasTag(chemical: Chemical, tag: ReactivityTag): boolean {
  return chemical.incompatibilityTags.includes(tag);
}

export function groupInventory<K>(chemicals: Chemical[], key: (chemical: Chemical) => K): Map<K, Chemical[]> {
  const groups = new Map<K, Chemical[]>();
  for (const chemical of uniqueInventory(chemicals)) {
    const group = key(chemical);
    const members = groups.get(group);
    if (members) members.push(chemical);
    else groups.set(group, [chemical]);
  }
  return groups;
}
