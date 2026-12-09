import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { relayServerEvent } from '@/lib/store-events';
import type { ServerStoreEvent } from '@/lib/store-events';

/**
 * Meneruskan peristiwa yang dititipkan server lewat flash (selesai atau batal)
 * ke pemancar peristiwa di browser kasir.
 */
export default function StoreEventBridge() {
    useEffect(() => {
        return router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash;

            relayServerEvent(
                flash?.store_event as ServerStoreEvent | undefined,
            );
        });
    }, []);

    return null;
}
