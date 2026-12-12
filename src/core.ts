export type Unit = 'toman' | 'rial';
export type InputError = 'missing-unit' | 'missing-number' | 'invalid-number' | 'too-large';
type Parsed = { error: InputError } | { rial: bigint; normalized: bigint };
export function parseAmount(raw: string, unit: string): Parsed {
  if (unit !== 'rial' && unit !== 'toman') return {error:'missing-unit'};
  const s = raw.trim().replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) - (c >= '۰' ? 1776 : 1632)));
  if (!s) return {error:'missing-number'};
  if (s.length > 40) return {error:'too-large'};
  if (!/^(?:\d+|[0-9]{1,3}(?:,[0-9]{3})+|[0-9]{1,3}(?:٬[0-9]{3})+)$/.test(s)) return {error:'invalid-number'};
  const digits = s.replace(/[,٬]/g,'');
  if (digits.length > 30) return {error:'too-large'};
  const normalized = BigInt(digits);
  return {normalized, rial: unit === 'toman' ? normalized * 10n : normalized};
}
export function compareRial(ui: bigint, payload: bigint) {
  const delta = payload - ui;
  const kind = ui === payload ? 'match' :
    ui > 0n && payload === ui * 10n ? 'ten-times' :
    payload > 0n && ui === payload * 10n ? 'one-tenth' : 'mismatch';
  return {kind, delta} as const;
}
