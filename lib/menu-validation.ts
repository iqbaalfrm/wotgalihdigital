import type { NegNavItem } from '@/components/neg/nav-data';

function isValidItem(item: any, depth = 0): boolean {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.label !== 'string' || !item.label.trim()) return false;
  if (item.href !== undefined && typeof item.href !== 'string') return false;
  if (item.children !== undefined) {
    if (!Array.isArray(item.children)) return false;
    if (depth >= 3) return false;
    return item.children.every((child: any) => isValidItem(child, depth + 1));
  }
  return true;
}

export function isValidMenu(items: any): items is NegNavItem[] {
  return Array.isArray(items) && items.length > 0 && items.every((item) => isValidItem(item));
}

export function sanitizeMenu(items: NegNavItem[]): NegNavItem[] {
  return items.map((item) => {
    const next: NegNavItem = { label: item.label.trim() };
    if (item.href !== undefined && item.href !== '') next.href = item.href.trim();
    if (item.children && item.children.length > 0) {
      next.children = sanitizeMenu(item.children);
    }
    return next;
  });
}
