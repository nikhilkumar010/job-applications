export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function formatSalary(min: number | null, max: number | null): string {
  if (!min && !max) return 'Not disclosed';
  const fmt = (n: number) => {
    if (n >= 1000) return `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
    return `$${n}`;
  };
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  if (max) return `Up to ${fmt(max)}`;
  return 'Not disclosed';
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function categoryColor(category: string): string {
  const map: Record<string, string> = {
    Engineering: 'bg-blue-100 text-blue-700',
    Design: 'bg-pink-100 text-pink-700',
    Marketing: 'bg-amber-100 text-amber-700',
    Sales: 'bg-emerald-100 text-emerald-700',
    Finance: 'bg-indigo-100 text-indigo-700',
    Operations: 'bg-teal-100 text-teal-700',
    Product: 'bg-purple-100 text-purple-700',
    'Customer Support': 'bg-rose-100 text-rose-700',
    'Human Resources': 'bg-orange-100 text-orange-700',
    General: 'bg-slate-100 text-slate-700',
  };
  return map[category] || 'bg-slate-100 text-slate-700';
}

export function jobTypeColor(type: string): string {
  const map: Record<string, string> = {
    'full-time': 'bg-brand-100 text-brand-700',
    'part-time': 'bg-accent-100 text-accent-700',
    contract: 'bg-amber-100 text-amber-700',
    internship: 'bg-purple-100 text-purple-700',
    remote: 'bg-teal-100 text-teal-700',
  };
  return map[type] || 'bg-slate-100 text-slate-700';
}

export const JOB_CATEGORIES = [
  'Engineering',
  'Design',
  'Marketing',
  'Sales',
  'Finance',
  'Operations',
  'Product',
  'Customer Support',
  'Human Resources',
  'General',
];

export const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
