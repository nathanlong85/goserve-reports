// Usage: npm run fixtures -- --megabytes 8
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { generateOrders, toCsv } from './orders.ts';

const { values } = parseArgs({ options: { megabytes: { type: 'string', default: '1' } } });
const megabytes = Number(values.megabytes);
if (!(megabytes > 0)) throw new Error('--megabytes must be a number above 0');

let orders = 500;
let csv = toCsv(generateOrders({ seed: 1, orders }));
while (Buffer.byteLength(csv) < megabytes * 1024 * 1024) {
  orders = Math.ceil((orders * megabytes * 1024 * 1024 * 1.05) / Buffer.byteLength(csv));
  csv = toCsv(generateOrders({ seed: 1, orders }));
}

const folder = new URL('./synthetic/', import.meta.url);
mkdirSync(folder, { recursive: true });
writeFileSync(new URL(`orders-${megabytes}mb.csv`, folder), csv);
console.log(`Wrote ${orders} made-up orders to tests/fixtures/synthetic/orders-${megabytes}mb.csv`);
