/**
 * Formatting helpers using Indian numbering conventions and clear analytical precision.
 */

export function formatIN(num) {
  if (num === null || num === undefined || Number.isNaN(num)) return '—';
  return new Intl.NumberFormat('en-IN').format(Math.round(num));
}

export function formatDecimal(num, digits = 2) {
  if (num === null || num === undefined || Number.isNaN(num)) return '—';
  return Number(num).toFixed(digits);
}

export function formatCompactIN(num) {
  if (num === null || num === undefined || Number.isNaN(num)) return '—';
  const abs = Math.abs(num);
  if (abs >= 1e7) return `${(num / 1e7).toFixed(2)} Cr`;
  if (abs >= 1e5) return `${(num / 1e5).toFixed(2)} L`;
  if (abs >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return formatIN(num);
}

export function formatRupeesCr(amount) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  return `₹${(amount / 1e7).toFixed(2)} Cr`;
}

export function formatMonthLabel(ym) {
  if (!ym) return '';
  const [y, m] = ym.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[Number(m) - 1]} '${y.slice(2)}`;
}
