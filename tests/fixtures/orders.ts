/** Made-up GoServe orders for tests. Nothing here comes from a real export. */
export const COLUMNS = [
  'Order ID', 'HUB Name', 'POD Name', 'Status', 'Date Placed', 'HERO Name', 'HERO Email',
  'HERO Phone', 'Recipient Name', 'Adults in Household', 'Children in Household',
  'Notes About Recipient', 'Pick Up At', 'Ready for Pickup At', 'Picked Up At', 'Delivered At',
  'Did Pray', 'Did Invite to Church', 'Decision to Follow Jesus', 'Delivery Testimony',
  'Order Notes', 'Total Items Ordered', 'Total Items Fulfilled', 'Item Name', 'Item Category',
  'Item Source', 'Item Location', 'Item Ordered Quantity', 'Item Fulfilled Quantity',
] as const;

export type Row = Record<(typeof COLUMNS)[number], string> & Record<string, string>;

// Status and outcome wording is a guess until the owner confirms what GoServe uses.
const UNDELIVERED = ['Picked Up', 'Cancelled'] as const;
const FAMILIES = ['Alder', 'Birch', 'Cedar', 'Elm', 'Fir', 'Hazel', 'Larch', 'Maple', 'Oak',
  'Pine', 'Rowan', 'Spruce', 'Willow', 'Yew'];
const HEROES = ['Amber', 'Blue', 'Coral', 'Green', 'Indigo', 'Violet'];
const ITEMS = [
  ['Canned Beans', 'Food'], ['Rice Bag', 'Food'], ['Cereal Box', 'Food'], ['Toothpaste', 'Hygiene'],
  ['Soap Bar', 'Hygiene'], ['Blanket', 'Household'], ['Diapers', 'Baby'],
] as const;

/** Small seeded random number generator (mulberry32). */
function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

export function generateOrders({ seed, orders }: { seed: number; orders: number }): Row[] {
  const random = randomFrom(seed);
  const below = (n: number) => Math.floor(random() * n);
  const chance = (p: number) => random() < p;
  const pick = <T>(list: readonly T[]) => list[below(list.length)]!;
  const date = () => `${pad(1 + below(12))}/${pad(1 + below(28))}/${2025 + below(2)}`;
  const dateTime = (day: string) => `${day} ${1 + below(12)}:${pad(below(60))} ${pick(['AM', 'PM'])}`;
  const size = () => String(chance(0.03) ? 10 + below(90) : below(5));

  const rows: Row[] = [];
  for (let index = 0; index < orders; index++) {
    const status = chance(0.8) ? 'Delivered' : pick(UNDELIVERED);
    const delivered = status === 'Delivered';
    // Undelivered orders carry a default "No" that reports must ignore.
    const outcome = () => (!delivered ? 'No' : chance(0.2) ? '' : pick(['Yes', 'No']));
    const family = `Testperson ${pick(FAMILIES)}`;
    const day = date();
    const hero = pick(HEROES);

    const lines = Array.from({ length: 1 + below(4) }, () => {
      const [name, category] = pick(ITEMS);
      const ordered = 1 + below(5);
      const fulfilled = status === 'Cancelled' ? 0 : chance(0.15) ? below(ordered) : ordered;
      return { name, category, ordered, fulfilled };
    });
    const total = (key: 'ordered' | 'fulfilled') => String(lines.reduce((n, l) => n + l[key], 0));

    const facts = {
      'Order ID': String(100000 + index),
      'HUB Name': 'Test Hub',
      'POD Name': pick(['North Test Pod', 'South Test Pod']),
      'Status': status,
      'Date Placed': chance(0.02) ? '13/45/20x5' : chance(0.5) ? dateTime(day) : day,
      'HERO Name': `Testhero ${hero}`,
      'HERO Email': `${hero.toLowerCase()}@example.com`,
      'HERO Phone': `555-01${pad(HEROES.indexOf(hero))}`,
      // Some families are typed differently from one order to the next.
      'Recipient Name': chance(0.15) ? `${family.toLowerCase().replace(' ', ', ')}.` : family,
      'Adults in Household': size(),
      'Children in Household': size(),
      'Notes About Recipient': chance(0.1) ? 'Made-up note, with a "quote"\nand a second line' : '',
      'Pick Up At': dateTime(day),
      'Ready for Pickup At': dateTime(day),
      'Picked Up At': status === 'Cancelled' ? '' : dateTime(day),
      'Delivered At': delivered ? dateTime(day) : '',
      'Did Pray': outcome(),
      'Did Invite to Church': outcome(),
      'Decision to Follow Jesus': outcome(),
      'Delivery Testimony': delivered && chance(0.1) ? 'Made-up testimony for testing.' : '',
      'Order Notes': '',
      'Total Items Ordered': total('ordered'),
      'Total Items Fulfilled': total('fulfilled'),
    };
    for (const line of lines) {
      rows.push({
        ...facts,
        'Item Name': line.name,
        'Item Category': line.category,
        'Item Source': 'Test Source',
        'Item Location': 'Test Shelf',
        'Item Ordered Quantity': String(line.ordered),
        'Item Fulfilled Quantity': String(line.fulfilled),
      });
    }
  }
  return rows;
}

export function toCsv(rows: Row[]): string {
  const field = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);
  const line = (values: readonly string[]) => values.map(field).join(',');
  const body = rows.map((row) => line(COLUMNS.map((column) => row[column])));
  return [line(COLUMNS), ...body].join('\r\n') + '\r\n';
}
