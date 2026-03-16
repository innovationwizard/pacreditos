// Currency formatter for GTQ
export const fmtQ = (n) => {
  if (n == null || isNaN(n)) return 'Q0';
  return 'Q' + new Intl.NumberFormat('es-GT', { maximumFractionDigits: 0 }).format(n);
};

// Compact currency (Q1.2M, Q850K)
export const fmtQCompact = (n) => {
  if (n == null || isNaN(n)) return 'Q0';
  if (n >= 1_000_000) return 'Q' + (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return 'Q' + (n / 1_000).toFixed(0) + 'K';
  return 'Q' + n.toFixed(0);
};

// Percentage
export const fmtPct = (n) => {
  if (n == null || isNaN(n)) return '0%';
  return Math.round(n * 100) + '%';
};

// Number with commas
export const fmtNum = (n) => {
  if (n == null || isNaN(n)) return '0';
  return new Intl.NumberFormat('es-GT').format(n);
};
