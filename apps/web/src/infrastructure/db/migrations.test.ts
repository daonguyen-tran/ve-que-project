import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { describe, expect, it } from 'vitest';
import { VeQueDatabase } from './database';

/*
 * Migrations de la base locale : on écrit d'abord des données à l'ancien format avec une base
 * Dexie minimale, puis on ouvre la base actuelle, qui applique ses `upgrade`.
 * - v3 : plus de créneaux (ADR 0010) ;
 * - v4 : le nom vietnamien d'une étape devient son nom (ADR 0011).
 */
describe('VeQueDatabase : migrations', () => {
  it('retire le créneau des éléments et garde l’ordre de la journée', async () => {
    const name = `test-${crypto.randomUUID()}`;
    const legacy = new Dexie(name);
    legacy.version(2).stores({
      plannedItems: 'id, tripId, [tripId+date], ideaId, updatedAt',
    });
    const base = { tripId: 't', date: '2027-07-04', createdAt: 'x', time: null };
    await legacy.table('plannedItems').bulkAdd([
      { ...base, id: 'soir', slot: 'evening', position: 0 },
      { ...base, id: 'matin', slot: 'morning', position: 0 },
      { ...base, id: 'aprem', slot: 'afternoon', position: 0 },
    ]);
    legacy.close();

    const db = new VeQueDatabase(name);
    const items = await db.plannedItems.toArray();
    expect(items.every((item) => !('slot' in item))).toBe(true);
    expect(Object.fromEntries(items.map((item) => [item.id, item.position]))).toEqual({
      matin: 0,
      aprem: 1,
      soir: 2,
    });
    await db.delete();
  });

  it('v4 : le nom vietnamien d’une étape devient son nom', async () => {
    const name = `test-${crypto.randomUUID()}`;
    const legacy = new Dexie(name);
    legacy.version(3).stores({ stops: 'id, tripId, [tripId+arrivalDate], updatedAt' });
    const place = { address: '', location: null };
    await legacy.table('stops').bulkAdd([
      { id: 'a', tripId: 't', name: 'Hoi An', place: { ...place, vietnamese: 'Hội An' } },
      { id: 'b', tripId: 't', name: 'Bà Nội', place: { ...place, vietnamese: '' } },
    ]);
    legacy.close();

    const db = new VeQueDatabase(name);
    const stops = await db.stops.toArray();
    expect(stops.map((stop) => [stop.id, stop.name, stop.place.vietnamese])).toEqual([
      ['a', 'Hội An', ''],
      ['b', 'Bà Nội', ''],
    ]);
    await db.delete();
  });
});
