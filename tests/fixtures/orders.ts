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
// 'delivered' and 'On Hold' stand for statuses a report does not recognise.
const OTHER_STATUSES = ['Picked Up', 'Picked Up', 'Picked Up', 'Picked Up',
  'Cancelled', 'Cancelled', 'Cancelled', 'Cancelled', 'delivered', 'On Hold'] as const;
const BAD_DATES = ['', '02/30/2025', '13/45/20x5', '1/5/2026', '01/05/26'] as const;
const FAMILIES = ['Alder', 'Birch', 'Cedar', 'Elm', 'Fir', 'Hazel', 'Larch', 'Maple', 'Oak',
  'Pine', 'Rowan', 'Spruce', 'Willow', 'Yew', 'Piñon', 'Érable'];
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
const MINUTE = 60_000;

function day(time: number): string {
  const date = new Date(time);
  return `${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${date.getUTCFullYear()}`;
}

function dateTime(time: number): string {
  const date = new Date(time);
  const hour = date.getUTCHours();
  return `${day(time)} ${hour % 12 || 12}:${pad(date.getUTCMinutes())} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function generateOrders({ seed, orders }: { seed: number; orders: number }): Row[] {
  const random = randomFrom(seed);
  const below = (n: number) => Math.floor(random() * n);
  const chance = (p: number) => random() < p;
  const pick = <T>(list: readonly T[]) => list[below(list.length)]!;
  const size = () => {
    if (chance(0.02)) return '';
    if (chance(0.06)) return pick(['9', '10', '11', '25', '99']);
    return String(chance(0.05) ? 5 + below(4) : below(5));
  };
  // About half as many families as orders, so most are served more than once.
  const familyCount = Math.max(20, Math.ceil(orders / 2));
  const familyName = () => {
    const index = below(familyCount);
    const round = Math.floor(index / FAMILIES.length);
    return `Testperson ${FAMILIES[index % FAMILIES.length]!}${round ? ` ${round}` : ''}`;
  };

  const rows: Row[] = [];
  for (let index = 0; index < orders; index++) {
    const status: string = chance(0.75) ? 'Delivered' : pick(OTHER_STATUSES);
    const delivered = status === 'Delivered';
    // Undelivered orders carry a default "No" that reports must ignore.
    const outcome = () => (!delivered ? 'No' : chance(0.2) ? '' : pick(['Yes', 'No']));
    const family = familyName();
    // Each step happens after the one before, sometimes days later.
    const placed = Date.UTC(2025, 0, 1) + below(720 * 24 * 60) * MINUTE;
    const ready = placed + (1 + below(2 * 24 * 60)) * MINUTE;
    const pickedUp = ready + (1 + below(2 * 24 * 60)) * MINUTE;
    const deliveredAt = pickedUp + (1 + below(2 * 24 * 60)) * MINUTE;
    const placedText = chance(0.5) ? dateTime(placed) : day(placed);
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
      'Date Placed': chance(0.1) ? pick(BAD_DATES) : placedText,
      'HERO Name': `Testhero ${hero}`,
      'HERO Email': `${hero.toLowerCase()}@example.com`,
      'HERO Phone': `555-01${pad(HEROES.indexOf(hero))}`,
      // Some families are typed differently from one order to the next.
      'Recipient Name': chance(0.15) ? `${family.toLowerCase().replace(' ', ', ')}.` : family,
      'Adults in Household': size(),
      'Children in Household': size(),
      'Notes About Recipient': chance(0.1) ? 'Made-up note, with a "quote"\nand a second line' : '',
      'Pick Up At': dateTime(ready),
      'Ready for Pickup At': dateTime(ready),
      'Picked Up At': status === 'Cancelled' ? '' : dateTime(pickedUp),
      'Delivered At': !delivered ? '' : chance(0.02) ? '13/45/20x5' : dateTime(deliveredAt),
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
