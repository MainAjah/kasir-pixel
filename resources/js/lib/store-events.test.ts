import { describe, expect, it } from 'vite-plus/test';
import { onStoreEvent, relayServerEvent } from './store-events';

describe('relayServerEvent (Tahap 11C)', () => {
    it('meneruskan peristiwa batal susunan server ke pemancar apa adanya', () => {
        const got: unknown[] = [];
        const off = onStoreEvent('sale.voided', (d) => got.push(d));

        const relayed = relayServerEvent({
            name: 'sale.voided',
            detail: { number: 'INV-20261201-0001', total: 3500 },
        });
        off();

        expect(relayed).toBe(true);
        expect(got).toEqual([{ number: 'INV-20261201-0001', total: 3500 }]);
    });

    it('meneruskan peristiwa selesai, mengabaikan jenis lain dan kosong', () => {
        const completed: unknown[] = [];
        const scanned: unknown[] = [];
        const offA = onStoreEvent('sale.completed', (d) => completed.push(d));
        const offB = onStoreEvent('item.scanned', (d) => scanned.push(d));

        expect(
            relayServerEvent({
                name: 'sale.completed',
                detail: { number: 'X', total: 1, items: [] },
            }),
        ).toBe(true);
        expect(
            relayServerEvent({
                name: 'item.scanned',
                detail: { product: 'Mie', unit: 'pcs', qty: 1 },
            }),
        ).toBe(false);
        expect(relayServerEvent(undefined)).toBe(false);
        expect(relayServerEvent(null)).toBe(false);
        offA();
        offB();

        expect(completed).toHaveLength(1);
        expect(scanned).toHaveLength(0);
    });
});
