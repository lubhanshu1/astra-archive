'use client';

import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
    window.addEventListener('online', onChange);
    window.addEventListener('offline', onChange);
    return () => {
        window.removeEventListener('online', onChange);
        window.removeEventListener('offline', onChange);
    };
}

function getSnapshot() {
    return !navigator.onLine;
}

function getServerSnapshot() {
    return false;
}

export default function OfflineBanner() {
    const isOffline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    if (!isOffline) return null;

    return (
        <div className="fixed top-0 left-0 w-full bg-red-950 text-red-400 text-xs font-mono tracking-[0.2em] font-bold py-2 text-center z-[100] border-b border-red-900 shadow-[0_0_15px_rgba(220,38,38,0.3)]">
            ⚠️ LIVE DATA UNAVAILABLE — OFFLINE
        </div>
    );
}
