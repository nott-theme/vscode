/**
 * Reads a product feed and keeps the rows that can be priced.
 * @param {string} csv Raw feed text.
 * @param {{ currency?: string }} [options]
 * @returns {Array<{ sku: string, price: number }>}
 */
export function parseFeed(csv, { currency = 'EUR' } = {}) {
  const rows = csv.trim().split(/\r?\n/).slice(1);
  const seen = new Set();

  return rows
    .map((line) => line.split(';'))
    .filter(([sku, price]) => sku && !seen.has(sku) && seen.add(sku))
    .map(([sku, price, unit = currency]) => ({
      sku: sku.toUpperCase(),
      price: Number.parseFloat(price.replace(',', '.')),
      unit,
    }))
    .filter((row) => Number.isFinite(row.price) && row.price > 0);
}

const summary = (rows) => `${rows.length} rows, ${new Date().toISOString()}`;

if (typeof window === 'undefined') {
  console.log(summary(parseFeed('sku;price\nA-1;19,90\nA-2;n/a')));
}
