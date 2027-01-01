import { describe, expect, it } from 'vitest';
import { COLUMNS, generateOrders, toCsv, type Row } from './orders.ts';

const EXPECTED_COLUMNS = [
  'Order ID', 'HUB Name', 'POD Name', 'Status', 'Date Placed', 'HERO Name', 'HERO Email',
  'HERO Phone', 'Recipient Name', 'Adults in Household', 'Children in Household',
  'Notes About Recipient', 'Pick Up At', 'Ready for Pickup At', 'Picked Up At', 'Delivered At',
  'Did Pray', 'Did Invite to Church', 'Decision to Follow Jesus', 'Delivery Testimony',
  'Order Notes', 'Total Items Ordered', 'Total Items Fulfilled', 'Item Name', 'Item Category',
  'Item Source', 'Item Location', 'Item Ordered Quantity', 'Item Fulfilled Quantity',
];
const OUTCOMES = ['Did Pray', 'Did Invite to Church', 'Decision to Follow Jesus'];
const ITEM_COLUMNS = ['Item Name', 'Item Category', 'Item Source', 'Item Location',
  'Item Ordered Quantity', 'Item Fulfilled Quantity'];

const rows = generateOrders({ seed: 1, orders: 200 });
const byOrder = [...Map.groupBy(rows, (row) => row['Order ID']).values()];
const orders = byOrder.map((lines) => lines[0]);
const delivered = (row: Row) => row['Status'] === 'Delivered';

describe('synthetic orders', () => {
  it('has the 29 GoServe columns in order', () => {
    expect([...COLUMNS]).toEqual(EXPECTED_COLUMNS);
    for (const row of rows) expect(Object.keys(row)).toEqual(EXPECTED_COLUMNS);
  });

  it('makes the number of orders asked for', () => {
    expect(byOrder).toHaveLength(200);
  });

  it('gives the same data for the same seed, and different data otherwise', () => {
    expect(generateOrders({ seed: 1, orders: 200 })).toEqual(rows);
    expect(generateOrders({ seed: 2, orders: 200 })).not.toEqual(rows);
  });

  it('repeats order facts on every item row', () => {
    expect(byOrder.some((lines) => lines.length > 1)).toBe(true);
    const facts = (row: Row) => COLUMNS.filter((c) => !ITEM_COLUMNS.includes(c)).map((c) => row[c]);
    for (const lines of byOrder) {
      for (const line of lines) expect(facts(line)).toEqual(facts(lines[0]));
    }
  });

  it('has order totals that match the item rows', () => {
    const sum = (lines: Row[], column: string) => lines.reduce((n, l) => n + Number(l[column]), 0);
    for (const lines of byOrder) {
      expect(Number(lines[0]['Total Items Ordered'])).toBe(sum(lines, 'Item Ordered Quantity'));
      expect(Number(lines[0]['Total Items Fulfilled'])).toBe(sum(lines, 'Item Fulfilled Quantity'));
    }
  });

  it('gives some undelivered orders a default outcome value that must be ignored', () => {
    expect(orders.some((o) => !delivered(o) && OUTCOMES.every((c) => o[c] === 'No'))).toBe(true);
  });

  it('leaves some outcomes blank on delivered orders', () => {
    expect(orders.some((o) => delivered(o) && OUTCOMES.some((c) => o[c] === ''))).toBe(true);
  });

  it.each(['Adults in Household', 'Children in Household'])('has very large values in %s', (column) => {
    expect(orders.some((o) => Number(o[column]) >= 10)).toBe(true);
  });

  it('has notes with line breaks, commas and quotes', () => {
    expect(orders.some((o) => /\n/.test(o['Notes About Recipient'])
      && o['Notes About Recipient'].includes(',')
      && o['Notes About Recipient'].includes('"'))).toBe(true);
  });

  it('repeats a family with different case and punctuation', () => {
    const names = new Set(orders.map((o) => o['Recipient Name']));
    const normalised = new Set([...names].map((n) => n.toLowerCase().replace(/[^a-z0-9]/g, '')));
    expect(normalised.size).toBeLessThan(names.size);
  });

  it('has dates with a time, without a time, and unreadable', () => {
    const dates = orders.map((o) => o['Date Placed']);
    expect(dates.some((d) => /^\d{2}\/\d{2}\/\d{4}$/.test(d))).toBe(true);
    expect(dates.some((d) => /^\d{2}\/\d{2}\/\d{4} \d{1,2}:\d{2}/.test(d))).toBe(true);
    expect(dates.some((d) => !/^\d{2}\/\d{2}\/\d{4}( .*)?$/.test(d))).toBe(true);
  });

  it('uses only obviously made-up contact details', () => {
    for (const order of orders) {
      expect(order['HERO Email']).toMatch(/@example\.com$/);
      expect(order['HERO Phone']).toMatch(/^555-01\d\d$/);
      expect(order['HERO Name']).toMatch(/^Testhero /);
      expect(order['Recipient Name']).toMatch(/^testperson/i);
    }
  });
});

describe('toCsv', () => {
  it('writes a header and quotes commas, quotes and line breaks', () => {
    const row = Object.fromEntries(COLUMNS.map((c) => [c, ''])) as Row;
    row['Order ID'] = '1';
    row['HUB Name'] = 'a,b';
    row['POD Name'] = 'say "hi"';
    row['Status'] = 'two\nlines';
    const [header, ...body] = toCsv([row]).split('\r\n');
    expect(header).toBe(EXPECTED_COLUMNS.join(','));
    expect(body.join('\r\n')).toBe(`1,"a,b","say ""hi""","two\nlines"${','.repeat(25)}\r\n`);
  });
});
