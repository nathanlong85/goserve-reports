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
const family = (row: Row) => row['Recipient Name'].toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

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

  it('places, collects and delivers in that order, often on a later day', () => {
    const time = (value: string) => Date.parse(value);
    const done = orders.filter((o) => delivered(o) && /^\d\d\/\d\d\/\d{4}/.test(o['Date Placed'])
      && !Number.isNaN(time(o['Delivered At'])) && !Number.isNaN(time(o['Picked Up At'])));
    const placedDay = (o: Row) => o['Date Placed'].slice(0, 10);
    expect(done.some((o) => placedDay(o) !== o['Delivered At'].slice(0, 10))).toBe(true);
    for (const o of done) {
      expect(time(o['Picked Up At'])).toBeLessThanOrEqual(time(o['Delivered At']));
      if (!Number.isNaN(time(placedDay(o)))) expect(time(placedDay(o))).toBeLessThanOrEqual(time(o['Picked Up At']));
    }
  });

  it('has a delivery time on delivered orders only', () => {
    for (const o of orders) expect(o['Delivered At'] !== '').toBe(delivered(o));
  });

  it('has every status, including unknown and differently typed ones', () => {
    const statuses = new Set(orders.map((o) => o['Status']));
    for (const status of ['Delivered', 'Picked Up', 'Cancelled', 'delivered', 'On Hold']) {
      expect(statuses).toContain(status);
    }
  });

  it('records yes on some delivered orders', () => {
    for (const column of OUTCOMES) {
      expect(orders.some((o) => delivered(o) && o[column] === 'Yes')).toBe(true);
    }
  });

  it('fills no more than was ordered, sometimes less, and some on undelivered orders', () => {
    const number = (row: Row, column: string) => Number(row[column]);
    for (const row of rows) {
      expect(number(row, 'Item Fulfilled Quantity')).toBeLessThanOrEqual(number(row, 'Item Ordered Quantity'));
    }
    expect(rows.some((r) => delivered(r) && number(r, 'Item Fulfilled Quantity') < number(r, 'Item Ordered Quantity'))).toBe(true);
    expect(rows.some((r) => r['Status'] === 'Picked Up' && number(r, 'Item Fulfilled Quantity') > 0)).toBe(true);
  });

  it('has testimonies on delivered orders only', () => {
    expect(orders.some((o) => o['Delivery Testimony'] !== '')).toBe(true);
    for (const o of orders) if (o['Delivery Testimony']) expect(delivered(o)).toBe(true);
  });

  it('has household sizes around the limit of 10, and blanks', () => {
    const sizes = new Set(orders.flatMap((o) => [o['Adults in Household'], o['Children in Household']]));
    for (const size of ['', '9', '10', '11']) expect(sizes).toContain(size);
  });

  it('has a family whose most recent delivery reports a very large household', () => {
    const latest = new Map<string, Row>();
    const dated = orders.filter((o) => delivered(o) && !Number.isNaN(Date.parse(o['Delivered At'])))
      .sort((a, b) => Date.parse(a['Delivered At']) - Date.parse(b['Delivered At']));
    for (const o of dated) latest.set(family(o), o);
    expect([...latest.values()].some((o) =>
      Number(o['Adults in Household']) >= 10 || Number(o['Children in Household']) >= 10)).toBe(true);
  });

  it('has families with no delivery, and more families as the data grows', () => {
    const all = new Set(orders.map(family));
    expect(new Set(orders.filter(delivered).map(family)).size).toBeLessThan(all.size);
    const large = generateOrders({ seed: 1, orders: 2000 });
    expect(new Set(large.map(family)).size).toBeGreaterThan(all.size * 5);
  });

  it('has accented names', () => {
    expect(orders.some((o) => /[éñ]/i.test(o['Recipient Name']))).toBe(true);
  });

  it('types some family names with different punctuation', () => {
    expect(orders.some((o) => /[,.]/.test(o['Recipient Name']))).toBe(true);
  });

  it.each(['', '02/30/2025', '13/45/20x5', '1/5/2026', '01/05/26'])('has the awkward date "%s"', (value) => {
    expect(orders.map((o) => o['Date Placed'])).toContain(value);
  });

  it('has an unreadable delivery date', () => {
    expect(orders.some((o) => delivered(o) && Number.isNaN(Date.parse(o['Delivered At'])))).toBe(true);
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
  it('quotes a lone carriage return', () => {
    const row = Object.fromEntries(COLUMNS.map((c) => [c, ''])) as Row;
    row['Order ID'] = 'a\rb';
    expect(toCsv([row])).toContain('"a\rb",');
  });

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
