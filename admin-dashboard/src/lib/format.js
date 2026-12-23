// Small display helpers shared by every page.
export const DAY = 864e5;

export const money = (n) => {
  const r = Math.round(n * 100) / 100;
  return '$' + r.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(r) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

export const fmtDate = (t) =>
  new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const fmtDay = (t) =>
  new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const fmtDateTime = (t) =>
  new Date(t).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });

export const ago = (t) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'yesterday' : `${d} days ago`;
};

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export const plural = (n, word) => {
  if (n === 1) return `1 ${word}`;
  return `${n} ${word.endsWith('y') ? word.slice(0, -1) + 'ies' : word + 's'}`;
};

export const slugify = (s) =>
  String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const initials = (name) =>
  String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

const AVATAR_COLORS = ['#2F4BD6', '#0F766E', '#C2410C', '#7C3AED', '#0369A1', '#B45309', '#BE185D', '#15803D'];
export const avatarColor = (name) => {
  let h = 0;
  for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const sortBy = (rows, { k, d }, get) => {
  const m = d === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = get(a)[k], y = get(b)[k];
    return (typeof x === 'string' ? x.localeCompare(y) : x - y) * m;
  });
};
