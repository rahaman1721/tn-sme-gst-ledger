import type { HsnItemSpec } from './types.ts';

export const SME_HSN_CATALOG: readonly HsnItemSpec[] = [
  { hsnCode: '080119', description: 'Dehusked Mature Coconut Grade A', category: 'Agro Produce', defaultGstRate: 0 },
  { hsnCode: '151311', description: 'Cold-Pressed Virgin Coconut Oil (Retail Pack)', category: 'Food & Oil', defaultGstRate: 5 },
  { hsnCode: '520811', description: 'Madurai Sungudi Cotton Fabric Roll', category: 'Textiles', defaultGstRate: 5 },
  { hsnCode: '731815', description: 'Industrial Threaded Fasteners & Bolts', category: 'Hardware', defaultGstRate: 18 },
  { hsnCode: '853710', description: 'LT Control Panel & Switchgear Assembly', category: 'Electrical', defaultGstRate: 18 },
  { hsnCode: '998314', description: 'Custom Web & Mobile Software Maintenance', category: 'IT Services', defaultGstRate: 18 },
];

export function findHsnByCode(code: string): HsnItemSpec | undefined {
  const clean = code.trim();
  return SME_HSN_CATALOG.find((item) => item.hsnCode === clean);
}

export function searchHsnCatalog(query: string): HsnItemSpec[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...SME_HSN_CATALOG];
  return SME_HSN_CATALOG.filter(
    (item) =>
      item.hsnCode.includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q),
  );
}
