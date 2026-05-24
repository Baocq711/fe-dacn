import type { Product, Variant } from '@/features/product/types/product.types';

export interface AttributeGroup {
  name: string;
  values: string[];
}

function addAttributeValue(
  groupMap: Record<string, Set<string>>,
  name: string,
  value?: string,
) {
  const trimmedName = name.trim();
  const trimmedValue = value?.trim();
  if (!trimmedName) return;

  if (!groupMap[trimmedName]) groupMap[trimmedName] = new Set();
  if (trimmedValue) groupMap[trimmedName].add(trimmedValue);
}

function addProductAttribute(
  groupMap: Record<string, Set<string>>,
  name: string,
  storedValue: string,
) {
  try {
    const parsed = JSON.parse(storedValue) as unknown;
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (item && typeof item === 'object' && 'key' in item) {
          addAttributeValue(
            groupMap,
            name,
            String((item as { key?: string }).key ?? ''),
          );
        }
      }
      return;
    }
  } catch {
    // Non-JSON product attributes are treated as a single value below.
  }

  addAttributeValue(groupMap, name, storedValue);
}

/** Seed attribute groups from product attributes and existing variant data. */
export function deriveAttributeGroups(
  product: Pick<Product, 'attributes'> | null,
  variants: Variant[],
): AttributeGroup[] {
  const groupMap: Record<string, Set<string>> = {};

  if (product?.attributes) {
    for (const [key, val] of Object.entries(product.attributes)) {
      addProductAttribute(groupMap, key, val);
    }
  }

  for (const v of variants) {
    if (!v.attributes) continue;
    for (const [key, val] of Object.entries(v.attributes)) {
      addAttributeValue(groupMap, key, val);
    }
  }

  return Object.entries(groupMap).map(([name, vals]) => ({
    name,
    values: Array.from(vals),
  }));
}

/** Build attribute groups from a plain product.attributes record (no variants). */
export function deriveGroupsFromAttributes(
  attributes: Record<string, string>,
): AttributeGroup[] {
  return deriveAttributeGroups({ attributes }, []);
}
